# Todo App Backend

NestJS REST API and WebSocket server for a collaborative todo application with email verification, password reset, real-time updates, deadline notifications, and team collaboration.

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm
- Docker (optional, for local PostgreSQL via `docker compose`)

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Start PostgreSQL (Docker):

```bash
npm run db:up
```

3. Copy environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your database URL, JWT secrets (min 32 characters), and SMTP settings.

4. Run migrations and seed data:

```bash
npm run db:migrate
npm run db:seed
```

5. Start the API:

```bash
npm run start:dev
```

The server runs at `http://localhost:3000` by default.

### Seed accounts

| Email | Password |
|-------|----------|
| `alice@test.com` | `Password123!` |
| `bob@test.com` | `Password123!` |

Each user has 5 sample todos, default categories (Work, Personal, Shopping), and Alice shares one todo with Bob as an accepted collaborator.

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Access token signing secret (min 32 chars) |
| `JWT_EXPIRES_IN` | No | Access token TTL (default `15m`) |
| `JWT_REFRESH_SECRET` | Yes | Refresh token signing secret (min 32 chars) |
| `JWT_REFRESH_EXPIRES_IN` | No | Refresh token TTL (default `7d`) |
| `SMTP_HOST` | Yes | SMTP server host |
| `SMTP_PORT` | Yes | SMTP port (`465` SSL, `587` STARTTLS) |
| `SMTP_USER` | Yes | SMTP username |
| `SMTP_PASS` or `SMTP_PASSWORD` | Yes | SMTP password |
| `MAIL_FROM` or `SMTP_FROM` | Yes | Sender email address |
| `FRONTEND_URL` | Yes | Frontend base URL for email links |
| `CORS_ORIGINS` | No | Comma-separated allowed origins |
| `REDIS_URL` | No | Redis URL for WebSocket scaling (optional) |
| `PORT` | No | HTTP port (default `3000`) |
| `NODE_ENV` | No | `development`, `production`, or `test` |
| `THROTTLE_TTL` | No | Rate limit window in seconds |
| `THROTTLE_LIMIT` | No | Max requests per window |

## Scripts

| Script | Description |
|--------|-------------|
| `npm run start:dev` | Start with hot reload |
| `npm run build` | Compile for production |
| `npm run db:migrate` | Run Prisma migrations (dev) |
| `npm run db:seed` | Seed test users and data |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:reset` | Reset database and re-run migrations + seed |
| `npm run db:up` / `db:down` | Start/stop Docker PostgreSQL |

## API overview

All successful responses use the envelope:

```json
{
  "success": true,
  "data": {},
  "timestamp": "2026-05-20T12:00:00.000Z"
}
```

Errors return `success: false` with `statusCode`, `message`, `timestamp`, and `path`.

### Auth (`/api/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/signup` | Public | Register; sends verification email |
| POST | `/login` | Public | Login (403 if email unverified) |
| POST | `/verify-email` | Public | Verify email and receive tokens |
| POST | `/resend-verification` | Public | Resend verification email |
| POST | `/forgot-password` | Public | Request password reset email |
| POST | `/reset-password` | Public | Reset password with token |
| POST | `/refresh` | Public | Refresh access/refresh tokens |
| POST | `/logout` | Public | Revoke refresh token |
| GET | `/me` | Bearer | Current user profile |

### Todos (`/api/todos`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List todos (filters, pagination) |
| GET | `/:id` | Get todo with collaborators |
| POST | `/` | Create todo |
| PUT | `/:id` | Update todo |
| DELETE | `/:id` | Delete todo (owner only) |
| PATCH | `/:id/toggle` | Toggle completion |

### Categories (`/api/categories`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List categories |
| POST | `/` | Create category |
| PUT | `/:id` | Update category |
| DELETE | `/:id` | Delete category |

### Collaboration

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/collaboration/pending` | Pending invites |
| GET | `/api/todos/:todoId/collaborators` | List collaborators |
| POST | `/api/todos/:todoId/collaborators/invite` | Invite user (sends email) |
| POST | `/api/todos/:todoId/collaborators/accept` | Accept invite |
| DELETE | `/api/todos/:todoId/collaborators/:userId` | Remove collaborator |

### Notifications (`/api/notifications`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Paginated notifications |
| GET | `/unread-count` | Unread count |
| PATCH | `/read-all` | Mark all read |
| PATCH | `/:id/read` | Mark one read |
| DELETE | `/:id` | Delete notification |

### Health

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Database health check |

Protected routes require `Authorization: Bearer <accessToken>`.

## Swagger

Interactive API docs: **http://localhost:3000/api/docs**

## Architecture decisions

- **NestJS modules** — Feature-based modules (`auth`, `todos`, `categories`, `collaboration`, `notifications`) with shared `PrismaModule` and global guards/interceptors.
- **JWT + refresh tokens** — Short-lived access tokens; refresh tokens stored hashed in PostgreSQL with rotation on refresh.
- **Global response envelope** — `TransformInterceptor` wraps all success payloads; `GlobalExceptionFilter` standardizes errors.
- **Prisma ORM** — Type-safe PostgreSQL access with migrations and seed script for local development.
- **WebSockets (Socket.IO)** — Real-time todo CRUD and notification events; optional Redis adapter for horizontal scaling.
- **Scheduled deadlines** — `@Cron` job checks upcoming due dates and creates `DEADLINE_24H` / `DEADLINE_1H` notifications.
- **Email (Nodemailer)** — Verification, password reset, and collaboration invite emails via configurable SMTP.
- **Rate limiting** — `@nestjs/throttler` on auth endpoints to reduce abuse.
- **Validation** — `class-validator` DTOs with global validation pipe; Swagger documents all request/response shapes.
