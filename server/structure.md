# Server Code Structure

Cấu trúc codebase server tại thời điểm hiện tại (Express 5 + TypeScript + Zod + Mongoose + JWT).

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
    ├── app.ts                # Express app only (middleware + routers)
    ├── config/
    │   ├── env.ts            # Load dotenv + object env tập trung
    │   └── database.ts       # connectDB / disconnectDB
    ├── types/
    │   ├── auth-user.ts      # AuthUser type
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
    ├── repositories/         # Shared DB access (không gắn 1 module)
    │   └── user.repository.ts
    ├── modules/
    │   └── auth/
    │       ├── auth.validation.ts  # Zod input
    │       ├── auth.type.ts        # PublicUser, AuthTokens, LoginResult
    │       ├── auth.dto.ts         # Map/transform (không đụng DB)
    │       ├── auth.cookies.ts     # Cookie names + options
    │       ├── auth.service.ts     # Business logic
    │       ├── auth.controller.ts  # HTTP + set cookies
    │       ├── auth.route.ts
    │       └── index.ts            # export authRouter
    └── utils/
        ├── get-env.ts        # getEnv + durationToMs (không load dotenv)
        ├── bcrypt.ts
        └── jwt.ts
```

## Vai trò từng lớp

| Path | Vai trò |
|------|---------|
| `server.ts` | Entry: DB ready rồi mới listen; SIGINT/SIGTERM shutdown |
| `app.ts` | CORS, helmet, morgan, routers, 404, error handler |
| `config/` | Env + database |
| `types/` | Type toàn cục (Express Request) |
| `errors/` | AppError + ErrorCode |
| `middlewares/` | Cross-cutting HTTP |
| `models/` | Mongoose schemas |
| `repositories/` | Truy vấn DB dùng chung |
| `modules/*` | Feature: route → controller → service → (dto + repository) |
| `utils/` | Helper thuần |

### Auth module — phân tầng

```
route → validate → controller → service → repository → model
                       ↓              ↓
                    cookies         dto (map response)
```

| File | Việc làm |
|------|----------|
| `validation` | Zod schemas |
| `type` | Type DTO |
| `dto` | `normalizeEmail`, `toPublicUser`, `toLoginResult`, … |
| `repository` | `findByEmailWithPassword`, `create`, … |
| `service` | Rule nghiệp vụ (login/register) |
| `controller` | Set httpOnly cookie + JSON `{ user }` |
| `cookies` | Options (access `/`, refresh `/api/auth/refresh`) |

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
  ├─ /api/auth → authRouter
  ├─ notFoundHandler
  └─ errorHandler
```

## API hiện có

| Method | Path | Mô tả |
|--------|------|--------|
| `GET` | `/health` | Health check |
| `POST` | `/api/auth/register` | Tạo user + set cookies + trả `{ user }` |
| `POST` | `/api/auth/login` | Đăng nhập + set cookies + trả `{ user }` |

Tokens nằm trong **httpOnly cookies** (không trả JWT trong JSON body).

## Đã có / chưa có

### Đã có

- Bootstrap production-oriented (await DB, graceful shutdown)
- Env tập trung + `.env.example`
- Error handling + Zod validate
- User model + `userRepository`
- Auth: **register**, **login** (cookies)
- Docs: `error-handle.md`, `structure.md`

### Chưa có (tiếp theo)

- `POST /api/auth/refresh`, logout, me
- Rate limit auth
- Role trên User (middleware `authorize` đã sẵn)
- Feature modules khác (project, website, …)
- Tests / ESLint config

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
| `cors` / `helmet` / `morgan` / `cookie-parser` | HTTP middleware |
| `dotenv` | Load `.env` (trong `config/env.ts`) |

## Env (`.env` / `.env.example`)

| Biến | Mục đích |
|------|----------|
| `NODE_ENV` | `development` / `production` |
| `PORT` | Listen port |
| `FRONTEND_DEV_ORIGINS` | CORS (dev, comma-separated) |
| `FRONTEND_PROD_ORIGINS` | CORS (prod, bắt buộc khi `isProd`) |
| `MONGODB_URI` | Mongo connection |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Access token |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRES_IN` | Refresh token |

Đọc qua `env` — feature code không gọi `process.env` trực tiếp.
