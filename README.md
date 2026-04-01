# AMxStore

Monorepo cho ứng dụng gồm:
- `apps/api`: Backend NestJS + Prisma + JWT auth
- `apps/mobile`: Ứng dụng mobile Expo (React Native)
- `packages/common`: Kiểu dữ liệu dùng chung giữa API và mobile
- `packages/database`: Prisma schema + Prisma Client

## Công nghệ đã cài trong project

### Monorepo & ngôn ngữ

- npm Workspaces
- TypeScript `^5`

### Backend (`apps/api`)

- NestJS `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`
- Auth: `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`
- Config: `@nestjs/config`
- Runtime utilities: `reflect-metadata`, `rxjs`

### Database (`packages/database`)

- Prisma ORM: `prisma`, `@prisma/client`
- PostgreSQL (qua datasource trong Prisma schema)

### Mobile (`apps/mobile`)

- Expo `~55`
- React `19`, React Native `0.83`
- UI styling: `nativewind`, `tailwindcss`
- Animation: `react-native-reanimated`

### Tooling & testing

- Lint/format: `eslint`, `typescript-eslint`, `prettier`
- Test: `jest`, `ts-jest`, `supertest`

## Yêu cầu môi trường

- Node.js `>= 20`
- npm `>= 10`
- PostgreSQL đang chạy

## Cấu trúc thư mục

```text
AMxStore/
├── apps/
│   ├── api/
│   └── mobile/
├── packages/
│   ├── common/
│   └── database/
└── package.json
```

## Cài đặt

```bash
npm install
```

## Biến môi trường

### API (`apps/api`)

Tạo file `apps/api/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/amxstore?schema=public"
JWT_SECRET="your-secret-key"
PORT=3000
```

### Mobile (`apps/mobile`)

Tạo file `apps/mobile/.env`:

```env
EXPO_PUBLIC_API_URL="http://localhost:3000"
```

Nếu chạy trên máy thật/emulator, thay `localhost` bằng IP của máy chạy API.

## Khởi tạo database

Sinh Prisma Client và đồng bộ schema lên DB:

```bash
npm run db:generate
npm run db:push
```

`packages/database/prisma/schema.prisma` hiện có model `User`.

## Chạy dự án

### Chạy API (NestJS)

```bash
npm run api:dev
```

API mặc định chạy ở: `http://localhost:3000`

Endpoints auth chính:
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/profile` (Bearer token)

### Chạy Mobile (Expo)

```bash
npm run mobile:start
```

Sau đó chọn:
- `a`: mở Android
- `i`: mở iOS (macOS)
- `w`: mở web

## Scripts ở root

- `npm run api:dev`: chạy backend ở chế độ watch
- `npm run mobile:start`: chạy Expo dev server
- `npm run db:generate`: generate Prisma Client
- `npm run db:push`: push schema Prisma lên DB
- `npm run build`: build tất cả workspace

## Test và lint

Trong `apps/api` có sẵn scripts:

```bash
npm run test --workspace=api
npm run test:e2e --workspace=api
npm run lint --workspace=api
```

## Luồng chạy nhanh (gợi ý)

Mở 2 terminal:

Terminal 1:

```bash
npm run api:dev
```

Terminal 2:

```bash
npm run mobile:start
```

## Lỗi thường gặp

- Lỗi kết nối DB: kiểm tra `DATABASE_URL` và PostgreSQL đã chạy.
- `401 Unauthorized`: kiểm tra token gửi kèm khi gọi `GET /auth/profile`.
- Mobile không gọi được API: kiểm tra `EXPO_PUBLIC_API_URL` và network giữa thiết bị với máy dev.

---

Nếu cần, có thể mở rộng README thêm phần Docker, CI/CD, hoặc flow release.
