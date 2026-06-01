# Todo App Frontend

React single-page application for managing todos with real-time updates, collaboration, categories, and notifications. Server state is managed with RTK Query; client UI state uses Redux Toolkit slices. Forms use React Hook Form with Zod validation.

## Prerequisites

- Node.js 18+
- npm
- Running [Todo App Backend](../todo-app-backend) (API + WebSocket)

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment (optional — defaults target local backend):

```bash
cp .env.example .env
```

3. Start the dev server:

```bash
npm run dev
```

Open **http://localhost:5173**

Use seed credentials from the backend README (`alice@test.com` / `Password123!`) or sign up a new account.

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_URL` | No | `http://localhost:3000/api` | REST API base URL |
| `VITE_SOCKET_URL` | No | `http://localhost:3000/ws` | Socket.IO server URL |

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check and production build |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |

## Pages and routes

| Path | Access | Description |
|------|--------|-------------|
| `/` | Public | Redirects to `/todos` or `/login` |
| `/login` | Public | Sign in |
| `/signup` | Public | Create account |
| `/verify-email` | Public | Email verification (token from link) |
| `/forgot-password` | Public | Request reset email |
| `/reset-password` | Public | Set new password (token from link) |
| `/todos` | Protected | Todo list, filters, create/edit modals |
| `/todos/:id` | Protected | Todo detail view |
| `/collaboration/pending` | Protected | Pending collaboration invites |
| `/notifications` | Protected | Notification inbox |
| `*` | Public | 404 page with link back to todos |

## Redux store structure

```mermaid
flowchart TB
  subgraph store [Redux Store]
    api[RTK Query api slice]
    auth[auth]
    ui[ui]
  end

  subgraph endpoints [RTK Query endpoints]
    authEndpoints[authEndpoints]
    todosEndpoints[todosEndpoints]
    categoriesEndpoints[categoriesEndpoints]
    collaborationEndpoints[collaborationEndpoints]
    notificationsEndpoints[notificationsEndpoints]
  end

  api --> authEndpoints
  api --> todosEndpoints
  api --> categoriesEndpoints
  api --> collaborationEndpoints
  api --> notificationsEndpoints

  authEndpoints --> API[Axios API Client]
  todosEndpoints --> API
  categoriesEndpoints --> API
  collaborationEndpoints --> API
  notificationsEndpoints --> API

  AppLayout --> useSocket[useSocket hook]
  useSocket --> WS[Socket.IO]
  useSocket --> api
```

| Slice / layer | Responsibility |
|---------------|----------------|
| `api` (RTK Query) | Cached server data: todos, categories, collaboration, notifications |
| `auth` | Authenticated user session (tokens live in `localStorage`) |
| `ui` | Toasts, sidebar state, filters, pagination, modals, detail panel |

## Key design decisions

- **RTK Query for server state** — All REST calls go through injected endpoints with tag-based cache invalidation and optimistic toggle updates.
- **Redux slices for client state only** — `auth` holds the current user; `ui` holds filters, modals, and toasts.
- **Persisted session** — Access and refresh tokens in `localStorage`; `useAuthSession` restores the user on app load before routes render.
- **Axios interceptors** — 401 triggers refresh; failed refresh clears session and redirects to login.
- **Optimistic todo toggle** — RTK Query `onQueryStarted` patches cached lists immediately; rolls back on failure.
- **WebSocket sync** — `useSocket` connects when authenticated; events patch RTK Query cache and show toasts; disconnects on logout.
- **Zod + React Hook Form** — All auth and todo forms share schema-driven validation.
- **Error boundary** — Catches render errors at the root with a reload fallback.
- **Keyboard shortcuts** — `n` opens new todo (outside inputs); `Escape` closes modals and the detail panel.
- **Full-screen loading** — Session restore shows `LoadingPage` before any route renders.

## Keyboard shortcuts (authenticated)

| Key | Action |
|-----|--------|
| `n` | Open create todo modal (on `/todos` routes, when not typing in a field) |
| `Escape` | Close open modals and todo detail panel |
