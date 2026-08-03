# Server Code Structure

Cấu trúc codebase server tại thời điểm hiện tại (Express 5 + TypeScript + Zod + Mongoose + JWT).

## Cây thư mục

```
server/
├── .env                      # Biến môi trường (không commit)
├── .gitignore
├── error-handle.md           # Tài liệu hệ thống lỗi
├── structure.md              # File này — cấu trúc code
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── src/
    ├── server.ts             # Entry point: load env, listen PORT
    ├── app.ts                # Express app: middleware hệ thống + mount handlers
    ├── errors/               # Lớp lỗi tập trung
    │   ├── errorCodes.ts     # ErrorCode constants
    │   ├── AppError.ts       # AppError + subclass HTTP
    │   └── index.ts          # Re-export
    └── middlewares/          # Middleware dùng chung toàn app
        ├── asyncHandler.ts   # Bọc async route handler
        ├── auth.ts           # authenticate / authorize (JWT)
        ├── errorHandler.ts   # Global error middleware
        ├── notFound.ts       # 404 catch-all
        ├── validate.ts       # Validate body/query/params (Zod)
        └── index.ts          # Re-export
```

## Vai trò từng phần

| Path | Vai trò |
|------|---------|
| `src/server.ts` | Bootstrap: `dotenv`, `app.listen(PORT)` |
| `src/app.ts` | Tạo Express app, gắn cors/helmet/morgan/cookie/json, route health, `notFound` + `errorHandler` |
| `src/errors/` | Định nghĩa mã lỗi + class lỗi operational |
| `src/middlewares/` | Middleware dùng lại: auth, validate, error, 404 |

## Luồng khởi động

```
server.ts
  └─ dotenv.config()
  └─ import app from app.ts
  └─ app.listen(PORT)

app.ts
  ├─ cors / helmet / morgan / cookieParser
  ├─ express.json / urlencoded
  ├─ GET /  → health check
  ├─ (feature routers — chưa có)
  ├─ notFoundHandler
  └─ errorHandler
```

## Request lifecycle (hiện tại)

```
Request
  → cors, helmet, morgan, cookieParser, body parsers
  → route khớp? 
       ├─ có  → handler (có thể dùng validate / authenticate / authorize)
       │         └─ throw / next(err) → errorHandler → JSON lỗi
       └─ không → notFoundHandler → NotFoundError → errorHandler → JSON 404
```

## Module đã có / chưa có

### Đã có

- Bootstrap Express (`server.ts`, `app.ts`)
- Hệ thống lỗi (`errors/`)
- Middleware chung (`middlewares/`)
- Tài liệu lỗi (`error-handle.md`)

### Chưa có (dự kiến khi phát triển tiếp)

```
src/
  config/           # Kết nối DB, env schema, constants
  models/           # Mongoose models
  modules/          # Feature theo domain (auth, project, ...)
    auth/
      auth.routes.ts
      auth.controller.ts
      auth.service.ts
      auth.schema.ts
  utils/            # Helper (jwt, hash, ...)
  types/            # Type toàn cục (nếu tách khỏi middleware)
```

## Scripts (`package.json`)

| Script | Mục đích |
|--------|----------|
| `pnpm dev` | Chạy dev với `tsx watch` |
| `pnpm build` | `tsc` + `tsc-alias` → `dist/` |
| `pnpm start` | Chạy `dist/server.js` |
| `pnpm typecheck` | Kiểm tra TypeScript không emit |

## Path alias

Trong `tsconfig.json`:

```json
"paths": {
  "@/*": ["./src/*"]
}
```

Hiện các import trong `src/` đang dùng relative path kèm đuôi `.js` (ESM / `nodenext`).

## Stack chính

| Package | Dùng cho |
|---------|----------|
| `express` | HTTP server |
| `zod` | Validate input |
| `mongoose` | MongoDB ODM (chưa wire connect) |
| `jsonwebtoken` | Auth JWT |
| `bcryptjs` | Hash password (chưa dùng) |
| `cors` / `helmet` / `morgan` / `cookie-parser` | Middleware HTTP |
| `dotenv` | Load `.env` |

## Env liên quan (`.env`)

| Biến | Mục đích |
|------|----------|
| `NODE_ENV` | `development` / `production` (ảnh hưởng CORS + stack trong error response) |
| `PORT` | Port listen |
| `FRONTEND_DEV_ORIGINS` / `FRONTEND_PROD_ORIGINS` | CORS origins |
| `DATABASE_URL` | Mongo connection string (chưa kết nối trong code) |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Access token |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRES_IN` | Refresh token |
