# Todo App Frontend

React single-page application for managing todos with real-time updates, collaboration, categories, and notifications. State is managed with Redux Toolkit and Redux Saga; forms use React Hook Form with Zod validation.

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
    auth[auth]
    todos[todos]
    categories[categories]
    collaboration[collaboration]
    notifications[notifications]
    ui[ui]
  end

  subgraph sagas [Redux Sagas]
    authSagas[authSagas]
    todoSagas[todoSagas]
    categorySagas[categorySagas]
    collaborationSagas[collaborationSagas]
    notificationSagas[notificationSagas]
  end

  auth --> authSagas
  todos --> todoSagas
  categories --> categorySagas
  collaboration --> collaborationSagas
  notifications --> notificationSagas

  authSagas --> API[Axios API Client]
  todoSagas --> API
  categorySagas --> API
  collaborationSagas --> API
  notificationSagas --> API

  AppLayout --> useSocket[useSocket hook]
  useSocket --> WS[Socket.IO]
```

| Slice | Responsibility |
|-------|----------------|
| `auth` | User session, tokens, login/signup/verify/reset flows |
| `todos` | Todo list, filters, pagination, detail panel, optimistic toggle |
| `categories` | User categories for filtering and assignment |
| `collaboration` | Collaborators and pending invites |
| `notifications` | In-app notifications and unread count |
| `ui` | Toasts, sidebar state, create-todo modal, global modal close |

## Key design decisions

- **Redux Saga for side effects** — API calls, token refresh, and session restore live in sagas; slices hold pure state transitions.
- **Persisted session** — Access and refresh tokens in `localStorage`; `restoreSessionRequest` on app load refreshes before rendering routes.
- **Axios interceptors** — 401 triggers refresh; failed refresh clears session and redirects to login.
- **Optimistic todo toggle** — Checkbox updates immediately; saga reconciles with server response.
- **WebSocket sync** — `useSocket` connects when authenticated; todo and notification events update the store and show toasts; disconnects on logout.
- **Zod + React Hook Form** — All auth and todo forms share schema-driven validation.
- **Error boundary** — Catches render errors at the root with a reload fallback.
- **Keyboard shortcuts** — `n` opens new todo (outside inputs); `Escape` closes modals and the detail panel.
- **Full-screen loading** — Session restore shows `LoadingPage` before any route renders.

## Keyboard shortcuts (authenticated)

| Key | Action |
|-----|--------|
| `n` | Open create todo modal (on `/todos` routes, when not typing in a field) |
| `Escape` | Close open modals and todo detail panel |
