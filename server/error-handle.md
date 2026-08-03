# Error Handling — Server

Tài liệu mô tả cách cấu hình và sử dụng hệ thống lỗi tập trung của server (Express 5 + Zod 4 + Mongoose + JWT).

## Mục tiêu

- Mọi lỗi API trả về **cùng một shape JSON**
- Phân loại rõ: validation, authn, authz, not found, conflict, DB, lỗi nội bộ
- Route/service chỉ cần `throw` — `errorHandler` lo phần còn lại

---

## Cấu trúc file

```
server/src/
  errors/
    errorCodes.ts      # Enum mã lỗi (ErrorCode)
    AppError.ts        # Base class + các lỗi HTTP cụ thể
    index.ts           # Re-export
  middlewares/
    errorHandler.ts    # Global error middleware (normalize + response)
    notFound.ts        # 404 cho route không khớp
    validate.ts        # Validate body/query/params bằng Zod
    auth.ts            # authenticate / authorize
    asyncHandler.ts    # Bọc async handler (tùy chọn)
    index.ts
```

Thứ tự đăng ký trong `app.ts` (quan trọng):

1. Middleware hệ thống (cors, helmet, json, …)
2. Feature routers
3. `notFoundHandler`
4. `errorHandler` (luôn đặt **cuối cùng**)

```ts
// app.ts
app.use(/* routers */);
app.use(notFoundHandler);
app.use(errorHandler);
```

---

## Response format

Mọi lỗi đều trả về:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid input: expected string, received number",
        "code": "invalid_type"
      }
    ]
  }
}
```

| Field | Ý nghĩa |
|--------|---------|
| `success` | Luôn `false` khi lỗi |
| `error.code` | Mã máy đọc được (`ErrorCode`) — FE nên map theo field này |
| `error.message` | Thông báo ngắn cho người dùng / log |
| `error.details` | Chi tiết theo field (Zod, mongoose validation, duplicate key, …) |
| `error.stack` | Chỉ có khi `NODE_ENV !== "production"` |

Lỗi không operational (bug / lỗi hệ thống): client chỉ nhận `INTERNAL_SERVER_ERROR` + message chung; chi tiết được `console.error` phía server.

---

## Error codes

Định nghĩa tại `src/errors/errorCodes.ts`.

### HTTP chung

| Code | HTTP | Khi nào dùng |
|------|------|----------------|
| `BAD_REQUEST` | 400 | Request sai (JSON invalid, tham số không hợp lệ) |
| `VALIDATION_ERROR` | 400 | Zod / mongoose schema validation fail |
| `UNAUTHORIZED` | 401 | Chưa xác thực |
| `FORBIDDEN` | 403 | Đã đăng nhập nhưng không đủ quyền |
| `NOT_FOUND` | 404 | Route hoặc resource không tồn tại |
| `CONFLICT` | 409 | Trùng dữ liệu (vd. email đã tồn tại) |
| `TOO_MANY_REQUESTS` | 429 | Rate limit |
| `INTERNAL_SERVER_ERROR` | 500 | Lỗi không mong đợi |

### Auth cụ thể

| Code | HTTP | Khi nào |
|------|------|---------|
| `INVALID_CREDENTIALS` | 401 | Sai email/password (throw thủ công trong login) |
| `TOKEN_MISSING` | 401 | Không có Bearer token / cookie |
| `TOKEN_INVALID` | 401 | JWT sai / bị sửa / chưa active |
| `TOKEN_EXPIRED` | 401 | JWT hết hạn |

### Database

| Code | HTTP | Khi nào |
|------|------|---------|
| `CAST_ERROR` | 400 | ObjectId / kiểu dữ liệu mongoose không hợp lệ |
| `DUPLICATE_KEY` | — | Xuất hiện trong `details[].code` khi Mongo `E11000` (HTTP vẫn là `CONFLICT`) |
| `DATABASE_ERROR` | — | Dự phòng cho lỗi DB tùy chỉnh |

---

## AppError hierarchy

File: `src/errors/AppError.ts`

| Class | Status | Code mặc định |
|-------|--------|----------------|
| `BadRequestError` | 400 | `BAD_REQUEST` |
| `ValidationError` | 400 | `VALIDATION_ERROR` |
| `UnauthorizedError` | 401 | `UNAUTHORIZED` (có thể truyền code khác: `TOKEN_*`, `INVALID_CREDENTIALS`) |
| `ForbiddenError` | 403 | `FORBIDDEN` |
| `NotFoundError` | 404 | `NOT_FOUND` |
| `ConflictError` | 409 | `CONFLICT` |
| `TooManyRequestsError` | 429 | `TOO_MANY_REQUESTS` |
| `InternalServerError` | 500 | `INTERNAL_SERVER_ERROR` (`isOperational: false`) |

Base `AppError` có thể dùng trực tiếp khi cần status/code đặc biệt:

```ts
throw new AppError({
  statusCode: 400,
  code: ErrorCode.CAST_ERROR,
  message: "Invalid id",
  details: { field: "_id" },
});
```

---

## Cách errorHandler map lỗi

File: `src/middlewares/errorHandler.ts` — hàm `normalizeError()` chuyển mọi lỗi về `AppError`:

| Nguồn lỗi | Kết quả |
|-----------|---------|
| `AppError` (và subclass) | Giữ nguyên |
| `ZodError` | `ValidationError` + `details[]` theo field |
| `SyntaxError` (body JSON) | `BadRequestError` — Invalid JSON payload |
| `TokenExpiredError` (JWT) | `UnauthorizedError` + `TOKEN_EXPIRED` |
| `JsonWebTokenError` / `NotBeforeError` | `UnauthorizedError` + `TOKEN_INVALID` |
| `mongoose.Error.CastError` | `AppError` 400 + `CAST_ERROR` |
| `mongoose.Error.ValidationError` | `ValidationError` + field details |
| Mongo duplicate key `11000` | `ConflictError` + details (`DUPLICATE_KEY`) |
| `DocumentNotFoundError` | `NotFoundError` |
| Còn lại | `INTERNAL_SERVER_ERROR` (không leak message gốc ra client) |

---

## Middleware liên quan

### `validate` — Zod

```ts
import { z } from "zod";
import { validate } from "../middlewares/index.js";

const createUserSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

router.post("/users", validate({ body: createUserSchema }), handler);
```

Hỗ trợ `body`, `query`, `params`. Fail → `ZodError` → `VALIDATION_ERROR`.

### `authenticate` / `authorize`

```ts
import { authenticate, authorize } from "../middlewares/index.js";

router.get("/me", authenticate, handler);
router.delete("/admin/users/:id", authenticate, authorize("admin"), handler);
```

- Token từ `Authorization: Bearer <token>` hoặc cookie `accessToken`
- Thiếu token → `TOKEN_MISSING`
- JWT lỗi → map tự động trong `errorHandler`
- Sai role → `FORBIDDEN`

### `notFoundHandler`

Bắt mọi request không khớp route → `NOT_FOUND`  
(`Cannot GET /unknown-path`)

### `asyncHandler`

Bọc async route để `reject`/`throw` đi vào error middleware. Express 5 đã bắt promise reject sẵn; wrapper vẫn hữu ích khi muốn đồng bộ style.

```ts
router.get(
  "/projects/:id",
  asyncHandler(async (req, res) => {
    const project = await findProject(req.params.id);
    if (!project) throw new NotFoundError("Project not found");
    res.json({ success: true, data: project });
  })
);
```

---

## Cách dùng trong service / controller

```ts
import {
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  ErrorCode,
} from "../errors/index.js";

// 404
throw new NotFoundError("Project not found");

// Login sai
throw new UnauthorizedError("Invalid email or password", ErrorCode.INVALID_CREDENTIALS);

// Không đủ quyền nghiệp vụ
throw new ForbiddenError("Only the owner can publish this site");

// Trùng dữ liệu (nếu check trước khi save)
throw new ConflictError("Email already registered");
```

**Không** `res.status(...).json(...)` thủ công cho lỗi — luôn `throw` / `next(err)` để một chỗ xử lý.

---

## Ví dụ response theo loại lỗi

### Validation (Zod)

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "password", "message": "Too small: expected string to have >=8 characters", "code": "too_small" }
    ]
  }
}
```

### Unauthorized (thiếu token)

```json
{
  "success": false,
  "error": {
    "code": "TOKEN_MISSING",
    "message": "Access token is missing"
  }
}
```

### Forbidden

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Insufficient permissions"
  }
}
```

### Not found

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Cannot GET /api/unknown"
  }
}
```

### Duplicate key

```json
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "Duplicate value for: email",
    "details": [
      { "field": "email", "message": "email already exists", "code": "DUPLICATE_KEY" }
    ]
  }
}
```

### Internal (production)

```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "Internal server error"
  }
}
```

---

## Checklist khi thêm feature mới

1. Throw subclass `AppError` phù hợp — đừng tự format response lỗi
2. Input từ client → dùng `validate({ body | query | params })`
3. Route cần đăng nhập → `authenticate`; cần role → `authorize(...)`
4. Đăng ký router **trước** `notFoundHandler` / `errorHandler`
5. FE map UI theo `error.code`, không parse cứng theo `message`
6. Cần mã lỗi mới → thêm vào `errorCodes.ts`, dùng qua `AppError` / subclass
