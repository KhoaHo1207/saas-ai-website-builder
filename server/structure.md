# Server Code Structure

Cấu trúc codebase server tại thời điểm hiện tại (Express 5 + TypeScript + Zod + Mongoose + JWT).

**Đánh giá:** Tổ chức theo **modular monolith** đã đạt chuẩn production cho giai đoạn hiện tại (tách lớp rõ, bootstrap/env/error/mail đúng hướng). Phần còn lại chủ yếu là feature chưa làm (refresh token endpoint, rate limit, tests) — không phải sai kiến trúc.

## Cây thư mục

```
server/
├── .env                      # Secrets local (không commit)
├── .env.example              # Mẫu biến môi trường
├── .gitignore
├── error-handle.md           # Tài liệu hệ thống lỗi
├── structure.md              # File này — cấu trúc code
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── src/
    ├── server.ts             # Bootstrap: connectDB → listen → graceful shutdown
    ├── app.ts                # Express only: middleware + mount routers
    ├── config/
    │   ├── env.ts            # dotenv + object env tập trung
    │   └── database.ts       # connectDB / disconnectDB
    ├── types/
    │   ├── auth-user.ts      # AuthUser
    │   └── express.d.ts      # Augment Request.user
    ├── errors/
    │   ├── errorCodes.ts
    │   ├── AppError.ts
    │   └── index.ts
    ├── middlewares/
    │   ├── asyncHandler.ts
    │   ├── auth.ts           # authenticate / authorize
    │   ├── errorHandler.ts
    │   ├── notFound.ts
    │   ├── validate.ts
    │   └── index.ts
    ├── models/
    │   └── user.model.ts
    ├── repositories/         # Shared DB access
    │   └── user.repository.ts
    ├── lib/
    │   └── mailer.ts         # Nodemailer low-level (sendEmail)
    ├── templates/
    │   └── email/
    │       ├── layout.ts     # Layout brand + logo + footer
    │       ├── verification.ts
    │       ├── utils.ts      # escapeHtml
    │       └── index.ts
    ├── modules/
    │   └── auth/
    │       ├── auth.validation.ts
    │       ├── auth.type.ts
    │       ├── auth.dto.ts         # Map/transform (không đụng DB)
    │       ├── auth.cookies.ts
    │       ├── auth.mail.ts        # Gửi mail verify (dùng templates)
    │       ├── auth.service.ts
    │       ├── auth.controller.ts
    │       ├── auth.route.ts
    │       └── index.ts
    └── utils/
        ├── get-env.ts        # getEnv + durationToMs
        ├── bcrypt.ts
        ├── jwt.ts
        └── otp.ts
```

## Vai trò từng lớp

| Path | Vai trò |
|------|---------|
| `server.ts` | Entry: await DB → listen; SIGINT/SIGTERM shutdown |
| `app.ts` | CORS, helmet, morgan, routers, 404, error handler |
| `config/` | Env + database |
| `types/` | Type toàn cục (Express Request) |
| `errors/` | AppError + ErrorCode |
| `middlewares/` | Cross-cutting HTTP |
| `models/` | Mongoose schemas |
| `repositories/` | Truy vấn DB dùng chung (`User` không gắn riêng auth) |
| `lib/` | Integration hạ tầng (SMTP mailer) |
| `templates/email/` | HTML/text email (layout + từng loại mail) |
| `modules/*` | Feature: route → controller → service |
| `utils/` | Helper thuần (env, hash, jwt, otp) |

### Auth module — phân tầng

```
route → validate → controller → service → repository → model
                       ↓              ↓
                    cookies         dto
                                      ↓
                               auth.mail → templates/email → lib/mailer
```

| File | Việc làm |
|------|----------|
| `validation` | Zod: login / register / verify-email |
| `type` | `PublicUser`, `AuthTokens`, `LoginResult` |
| `dto` | `normalizeEmail`, `toPublicUser`, `toCreateUserData`, … |
| `cookies` | httpOnly cookies; refresh path `/api/v1/auth/refresh` |
| `mail` | `sendVerificationEmail` |
| `service` | login / register (+ OTP mail) / verifyEmail |
| `controller` | HTTP + set/clear cookies |
| `route` | Mount endpoints |
| `repository` | `findByEmail*`, `create`, `updateById`, `deleteById` |

## Luồng khởi động

```
config/env.ts          → dotenv.config() + validate env
server.ts
  ├─ await connectDB()
  ├─ app.listen(PORT)
  └─ SIGINT/SIGTERM → close HTTP → disconnectDB

app.ts
  ├─ trust proxy (prod)
  ├─ cors(FRONTEND_ORIGINS) / helmet / morgan / cookie / json
  ├─ GET /health
  ├─ /api/v1/auth → authRouter
  ├─ notFoundHandler
  └─ errorHandler
```

## API hiện có

Prefix auth: **`/api/v1/auth`**

| Method | Path | Mô tả |
|--------|------|--------|
| `GET` | `/health` | Health check |
| `POST` | `/api/v1/auth/register` | Tạo user + gửi OTP email (chưa login) |
| `POST` | `/api/v1/auth/verify-email` | Xác thực OTP |
| `POST` | `/api/v1/auth/login` | Login (yêu cầu verified) + set cookies + `{ user }` |
| `POST` | `/api/v1/auth/logout` | Clear auth cookies |

Tokens nằm trong **httpOnly cookies** (không trả JWT trong JSON body).

### Luồng register → verify → login

```
POST /register
  → hash password + generate OTP
  → userRepository.create
  → sendVerificationEmail (template)
  → nếu mail fail: delete user + throw

POST /verify-email
  → check OTP / expiry / attempts
  → verified = true

POST /login
  → check credentials + verified
  → set access/refresh cookies
```

## Đã có / chưa có

### Đã có (kiến trúc + auth core)

- Bootstrap production-oriented (await DB, graceful shutdown)
- Env tập trung + `.env.example` (SMTP, APP_*)
- Error handling + Zod validate
- User model + `userRepository`
- Auth: register, verify-email, login, logout
- Email: `lib/mailer` + `templates/email` + `auth.mail`
- Docs: `error-handle.md`, `structure.md`

### Chưa có (feature / hardening — không chặn kiến trúc)

- `POST /api/v1/auth/refresh`, `GET /me`
- Resend verification OTP
- Forgot / reset password (field model đã dự phòng)
- Rate limit auth
- Role trên User (`authorize` middleware đã sẵn)
- Hash OTP at rest (hiện so sánh plain + TTL ngắn)
- Feature modules khác (project, website, …)
- Tests / ESLint config thực tế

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

Import dùng `@/` + đuôi `.js` (ESM / `nodenext`). Build rewrite bằng `tsc-alias`.

## Stack

| Package | Dùng cho |
|---------|----------|
| `express` | HTTP |
| `zod` | Validate |
| `mongoose` | MongoDB |
| `jsonwebtoken` | JWT |
| `bcryptjs` | Password hash |
| `nodemailer` | SMTP |
| `cors` / `helmet` / `morgan` / `cookie-parser` | HTTP middleware |
| `dotenv` | Load `.env` (trong `config/env.ts`) |

## Env (`.env` / `.env.example`)

| Biến | Mục đích |
|------|----------|
| `NODE_ENV` | `development` / `production` |
| `PORT` | Listen port |
| `FRONTEND_DEV_ORIGINS` / `FRONTEND_PROD_ORIGINS` | CORS |
| `MONGODB_URI` | Mongo connection |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Access token |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRES_IN` | Refresh token |
| `SMTP_*` | Brevo / SMTP relay |
| `APP_NAME` / `APP_LOGO_URL` / `APP_SUPPORT_EMAIL` | Brand trong email template |

Đọc qua `env` — feature code không gọi `process.env` trực tiếp.
