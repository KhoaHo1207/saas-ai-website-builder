# Server Code Structure

Cấu trúc codebase server tại thời điểm hiện tại (Express 5 + TypeScript + Zod + Mongoose + JWT).

**Đánh giá:** Tổ chức **modular monolith đạt chuẩn production** cho giai đoạn hiện tại. Đã dọn dependency ngược (middleware → feature), đưa `PublicUser` về module `user`, thống nhất import barrel middleware/errors.

## Cây thư mục

```
server/
├── .env
├── .env.example
├── .gitignore
├── error-handle.md
├── structure.md                 # File này
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── src/
    ├── server.ts                # Bootstrap: await DB → listen → shutdown
    ├── app.ts                   # Express only + mount routers
    ├── config/
    │   ├── env.ts
    │   └── database.ts
    ├── constants/
    │   └── auth-cookies.ts      # Tên cookie (dùng chung middleware + auth)
    ├── types/
    │   ├── auth-user.ts         # { id, role? }
    │   ├── authenticated-request.ts
    │   └── express.d.ts         # Request.user?
    ├── errors/
    │   ├── errorCodes.ts
    │   ├── AppError.ts
    │   └── index.ts
    ├── middlewares/
    │   ├── asyncHandler.ts
    │   ├── auth.ts              # authenticate / authorize
    │   ├── errorHandler.ts
    │   ├── notFound.ts
    │   ├── validate.ts
    │   └── index.ts
    ├── models/
    │   ├── user.model.ts
    │   └── project.model.ts
    ├── repositories/
    │   ├── user.repository.ts
    │   └── project.repository.ts
    ├── lib/
    │   └── mailer.ts            # Nodemailer low-level
    ├── templates/
    │   └── email/
    │       ├── layout.ts
    │       ├── verification.ts
    │       ├── utils.ts
    │       └── index.ts
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.validation.ts
    │   │   ├── auth.type.ts
    │   │   ├── auth.dto.ts
    │   │   ├── auth.cookies.ts
    │   │   ├── auth.mail.ts
    │   │   ├── auth.service.ts
    │   │   ├── auth.controller.ts
    │   │   ├── auth.route.ts
    │   │   └── index.ts
    │   ├── user/
    │   │   ├── user.type.ts     # PublicUser (domain user)
    │   │   ├── user.dto.ts      # toPublicUser
    │   │   ├── user.service.ts
    │   │   ├── user.controller.ts
    │   │   ├── user.route.ts
    │   │   └── index.ts
    │   └── project/
    │       ├── project.validation.ts
    │       ├── project.type.ts
    │       ├── project.dto.ts
    │       ├── project.service.ts
    │       ├── project.controller.ts
    │       ├── project.route.ts
    │       └── index.ts
    └── utils/
        ├── get-env.ts
        ├── bcrypt.ts
        ├── jwt.ts
        └── otp.ts
```

## Vai trò từng lớp

| Path | Vai trò |
|------|---------|
| `server.ts` | Entry: connect DB → listen; graceful shutdown |
| `app.ts` | CORS, helmet, morgan, routers, 404, error handler |
| `config/` | Env + database |
| `constants/` | Hằng số dùng chung (không phụ thuộc feature) |
| `types/` | Express augmentation + `AuthenticatedRequest` |
| `errors/` | AppError + ErrorCode |
| `middlewares/` | Cross-cutting HTTP |
| `models/` | Mongoose schemas |
| `repositories/` | DB access dùng chung |
| `lib/` | Integration hạ tầng (SMTP) |
| `templates/email/` | HTML/text email |
| `modules/*` | Feature: route → controller → service → dto |
| `utils/` | Helper thuần |

### Quy ước module

```
route → validate → controller → service → repository → model
                       ↓              ↓
                    cookies/HTTP    dto (map)
                                      ↓
                         (auth) mail → templates → lib/mailer
```

- Barrel `index.ts` chỉ export router.
- Protected routes: `authenticate` + handler typed `AuthenticatedRequest` → `req.user.id: string`.
- `PublicUser` thuộc **user** module; auth import từ user (không ngược lại).
- Cookie **names** nằm `constants/`; cookie **options** nằm `auth.cookies.ts`.

## Luồng khởi động

```
config/env.ts → dotenv + validate env
server.ts
  ├─ await connectDB()
  ├─ app.listen(PORT)
  └─ SIGINT/SIGTERM → close → disconnectDB

app.ts
  ├─ trust proxy (prod)
  ├─ cors / helmet / morgan / cookie / json
  ├─ GET /health
  ├─ /api/v1/auth     → authRouter
  ├─ /api/v1/user     → userRouter
  ├─ /api/v1/project  → projectRouter
  ├─ notFoundHandler
  └─ errorHandler
```

## API hiện có

| Method | Path | Auth | Mô tả |
|--------|------|------|--------|
| `GET` | `/health` | — | Health check |
| `POST` | `/api/v1/auth/register` | — | Tạo user + gửi OTP email |
| `POST` | `/api/v1/auth/verify-email` | — | Xác thực OTP |
| `POST` | `/api/v1/auth/login` | — | Login (cần verified) + httpOnly cookies |
| `POST` | `/api/v1/auth/logout` | — | Clear cookies |
| `GET` | `/api/v1/user/me` | ✓ | Profile hiện tại |
| `POST` | `/api/v1/project` | ✓ | Tạo project từ prompt |
| `GET` | `/api/v1/project` | ✓ | List project của user |
| `GET` | `/api/v1/project/:projectId` | ✓ | Detail (+ files flatten) |

Tokens nằm trong **httpOnly cookies** (không trả JWT trong JSON body).

## Đã có / chưa có

### Đã có

- Bootstrap production-oriented
- Env tập trung + `.env.example`
- Errors + Zod validate + AuthenticatedRequest
- Auth: register / verify / login / logout + email templates
- User: `GET /me`
- Project: create / list / detail (AI generation pipeline TODO)
- Docs: `error-handle.md`, `structure.md`

### Chưa có (feature — không chặn kiến trúc)

- `POST /api/v1/auth/refresh` (cookie path đã chuẩn bị)
- Resend OTP, forgot/reset password
- Rate limit auth
- Role trên User + dùng `authorize`
- AI generation trong `project.service.runBackgroundGeneration`
- Tests / ESLint-Prettier config thực tế

## Scripts

| Script | Mục đích |
|--------|----------|
| `pnpm dev` | `tsx watch src/server.ts` |
| `pnpm build` | `tsc` + `tsc-alias` |
| `pnpm start` | `node dist/server.js` |
| `pnpm typecheck` | `tsc --noEmit` |

## Path alias

```json
"paths": { "@/*": ["./src/*"] }
```

Import dùng `@/` + đuôi `.js`. Ưu tiên barrel: `@/middlewares/index.js`, `@/errors/index.js`.

## Stack

| Package | Dùng cho |
|---------|----------|
| `express` | HTTP |
| `zod` | Validate |
| `mongoose` | MongoDB |
| `jsonwebtoken` | JWT |
| `bcryptjs` | Password |
| `nodemailer` | SMTP |
| `cors` / `helmet` / `morgan` / `cookie-parser` | HTTP middleware |
| `dotenv` | Load `.env` (`config/env.ts`) |

## Env

| Biến | Mục đích |
|------|----------|
| `NODE_ENV` / `PORT` | Runtime |
| `FRONTEND_DEV_ORIGINS` / `FRONTEND_PROD_ORIGINS` | CORS |
| `MONGODB_URI` | Mongo |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Access token |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRES_IN` | Refresh token |
| `SMTP_*` | Mail |
| `APP_NAME` / `APP_LOGO_URL` / `APP_SUPPORT_EMAIL` | Brand email |

Đọc qua `env` — feature code không gọi `process.env` trực tiếp.
