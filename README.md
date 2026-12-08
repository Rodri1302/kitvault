# KitVault ⚽👕

**KitVault** is a full-stack CRUD web application to manage a **football shirt inventory**.
Each signed-in user keeps their own list of shirts for sale (team, season, size, price and status)
and can create, browse, search, edit and delete them. Users can only see and change **their own** shirts.

> Course project: _Full-Stack CRUD Web Application_ (React + Express + Prisma + Auth.js).

---

## Contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Prerequisites](#prerequisites)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [Available scripts](#available-scripts)
7. [API documentation](#api-documentation)
8. [Data model](#data-model)
9. [Project structure](#project-structure)
10. [Security](#security)
11. [Requirements checklist](#requirements-checklist)
12. [Troubleshooting](#troubleshooting)

---

## Features

- **Authentication with Auth.js**: email + password (bcrypt hashes); optional **GitHub** OAuth.
- **Shirt CRUD**: create, list, view details, edit (pre-filled form), delete with a confirmation dialog.
- **List view**: pagination, search (title, description, season, team), filters (status, size, team)
  and sorting (date, price, title). Filters are stored in the URL, so refresh and the back button keep them.
- **Authorization**: every query is scoped to the signed-in user. Other users' shirts return `403`.
- **Second resource (bonus)**: a shared catalogue of **teams** (one team → many shirts), with the
  team colors used to draw the shirt when there is no photo. Users can add new teams from the form.
- **Validation everywhere**: Zod on the server (body and query string) and on the client (instant messages).
- **UX**: loading skeletons, empty states, error states with retry, live form preview, responsive layout.
- **Optimistic UI (bonus)**: quick status change on the detail page with TanStack Query (rolls back on error).
- **Docker Compose (bonus)** for PostgreSQL and a **GitHub Actions** CI workflow (lint + typecheck + build).


## Screenshots

| Shirt list | Shirt detail |
| --- | --- |
| ![Shirt list](docs/screenshots/list.png) | ![Shirt detail](docs/screenshots/detail.png) |

![Create / edit form](docs/screenshots/form.png)

## Tech stack

| Layer          | Technology                                                                  |
| -------------- | --------------------------------------------------------------------------- |
| Frontend       | React 19 + Vite + TypeScript, React Router, TanStack Query, Zod              |
| Backend        | Node.js + Express 4 (TypeScript, ES modules)                                |
| Database       | **PostgreSQL 16** (Docker Compose or Neon)                                  |
| ORM            | Prisma (migrations with `prisma migrate dev`)                               |
| Authentication | Auth.js (`@auth/express`, Credentials + optional GitHub, Prisma adapter)    |
| Code quality   | ESLint (flat config, typescript-eslint) + Prettier                          |

**Chosen database: PostgreSQL**, because it is relational (users → shirts ← teams), it supports
Prisma Migrate and case-insensitive search out of the box.

## Prerequisites

- **Node.js 20 or newer** (`node -v`)
- **npm** (comes with Node.js)
- **One** of these for the database:
  - [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recommended), or
  - a free PostgreSQL database on [Neon](https://neon.tech) (no installation)
- Git

## Getting started

The commands work in PowerShell (Windows), macOS and Linux unless noted.

### 1. Install dependencies

```bash
git clone <your-repo-url> kitvault
cd kitvault
npm run setup        # installs root, server and client dependencies
```

### 2. Configure environment variables

```bash
# Windows (PowerShell)
Copy-Item .env.example server/.env
# macOS / Linux
cp .env.example server/.env
```

Open `server/.env` and set `AUTH_SECRET` to a random string (at least 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

The client works without a `.env` file (it uses `http://localhost:3000` for the API).

### 3. Start PostgreSQL

**Option A - Docker (recommended)**

```bash
npm run db:up        # = docker compose up -d   (PostgreSQL on localhost:5433)
```

**Option B - Neon**: create a project, copy the connection string and paste it as `DATABASE_URL`
in `server/.env` (keep `?sslmode=require` at the end).

### 4. Create the tables and the demo data

```bash
cd server
npx prisma migrate dev --name init   # creates the tables (prisma/migrations)
npm run db:seed                      # demo users, teams and shirts
cd ..
```

### 5. Run the app

```bash
npm run dev          # starts API (port 3000) and React app (port 5173) together
```

Or in two terminals: `cd server && npm run dev` and `cd client && npm run dev`.

Open **http://localhost:5173** and sign in with a demo account:

| Email               | Password      | Notes                                         |
| ------------------- | ------------- | --------------------------------------------- |
| `demo@example.com`  | `password123` | 25 shirts (enough to see pagination)          |
| `rival@example.com` | `password123` | 3 shirts, used to show users are isolated     |

You can also create a new account on the **Create one** page.

## Environment variables

Server (`server/.env`, template in `.env.example`):

| Variable             | Required | Description                                                        |
| -------------------- | -------- | ------------------------------------------------------------------ |
| `DATABASE_URL`       | yes      | PostgreSQL connection string                                       |
| `AUTH_SECRET`        | yes      | Secret used by Auth.js to encrypt the session cookie (≥ 32 chars)  |
| `CLIENT_URL`         | yes      | URL of the React app, used for CORS and redirects                  |
| `PORT`               | no       | API port (default `3000`)                                          |
| `AUTH_GITHUB_ID`     | no       | GitHub OAuth client id (enables "Continue with GitHub")            |
| `AUTH_GITHUB_SECRET` | no       | GitHub OAuth client secret                                         |

Client (`client/.env`, template in `client/.env.example`):

| Variable       | Required | Description                                       |
| -------------- | -------- | ------------------------------------------------- |
| `VITE_API_URL` | no       | API URL (default `http://localhost:3000`)         |

The server validates its variables at startup with Zod and stops with a clear message if one is missing.

### Optional: GitHub sign-in

1. Go to <https://github.com/settings/developers> → **New OAuth App**.
2. Homepage URL: `http://localhost:5173` · Callback URL: `http://localhost:3000/auth/callback/github`.
3. Put the client id and secret in `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET` and restart the API.
   The GitHub button appears automatically on the sign-in page.

## Available scripts

| Where     | Command                 | What it does                                       |
| --------- | ----------------------- | -------------------------------------------------- |
| root      | `npm run setup`         | Install all dependencies                           |
| root      | `npm run dev`           | Run API + client together                          |
| root      | `npm run db:up` / `db:down` | Start / stop PostgreSQL in Docker              |
| root      | `npm run lint`          | ESLint in server and client                        |
| root      | `npm run build`         | Production build of server and client              |
| `server/` | `npm run dev`           | API with auto-reload (tsx watch)                   |
| `server/` | `npm run db:migrate`    | `prisma migrate dev` (after changing the schema)   |
| `server/` | `npm run db:seed`       | Insert demo data (safe to run again)               |
| `server/` | `npm run db:reset`      | Drop the database, re-run migrations and the seed  |
| `server/` | `npm run db:studio`     | Open Prisma Studio to browse the data              |
| `client/` | `npm run dev`           | Vite dev server on port 5173                       |
| any       | `npm run format`        | Format code with Prettier                          |

## API documentation

- **Base URL**: `http://localhost:3000`
- **Authentication**: Auth.js session cookie (`authjs.session-token`, http-only). The browser sends it
  automatically because the client uses `fetch(..., { credentials: "include" })`.
- **Content type**: JSON (`Content-Type: application/json`).
- **Error format** (always the same):

```json
{ "error": "Validation failed", "details": { "title": ["Title must be at least 3 characters"] } }
```

`details` only appears for validation errors (field → list of messages).

### Auth.js routes (`/auth/*`)

| Method   | Endpoint                       | Description                                          |
| -------- | ------------------------------ | ---------------------------------------------------- |
| GET      | `/auth/csrf`                   | CSRF token required for sign-in / sign-out           |
| GET      | `/auth/providers`              | Enabled providers (`credentials`, `github`)          |
| GET      | `/auth/session`                | Current session (`null` when signed out)             |
| POST     | `/auth/callback/credentials`   | Sign in with email + password (form-encoded + CSRF)  |
| POST     | `/auth/signin/github`          | Start GitHub OAuth                                   |
| GET      | `/auth/callback/github`        | GitHub OAuth callback                                |
| POST     | `/auth/signout`                | Sign out (clears the cookie)                         |

### REST API (`/api`)

| Method | Endpoint           | Auth | Success                 | Errors                    | Description                        |
| ------ | ------------------ | ---- | ----------------------- | ------------------------- | ---------------------------------- |
| GET    | `/api/health`      | –    | `200`                   |                           | Health check                       |
| POST   | `/api/register`    | –    | `201` user              | `400`, `409`              | Create an account                  |
| GET    | `/api/me`          | Yes  | `200` user              | `401`                     | User of the current session        |
| GET    | `/api/shirts`      | Yes  | `200` paginated list    | `400`, `401`              | List my shirts                     |
| GET    | `/api/shirts/:id`  | Yes  | `200` shirt             | `401`, `403`, `404`       | Get one shirt                      |
| POST   | `/api/shirts`      | Yes  | `201` shirt             | `400`, `401`              | Create a shirt                     |
| PUT    | `/api/shirts/:id`  | Yes  | `200` shirt             | `400`, `401`, `403`, `404`| Replace a shirt (all fields)       |
| PATCH  | `/api/shirts/:id`  | Yes  | `200` shirt             | `400`, `401`, `403`, `404`| Update some fields                 |
| DELETE | `/api/shirts/:id`  | Yes  | `204` (no body)         | `401`, `403`, `404`       | Delete a shirt                     |
| GET    | `/api/teams`       | Yes  | `200` team list         | `401`                     | All teams (A → Z)                  |
| POST   | `/api/teams`       | Yes  | `201` team              | `400`, `401`, `409`       | Add a team                         |

Any unknown route returns `404`; unexpected errors return `500 { "error": "Internal server error" }`.

#### `GET /api/shirts` query parameters

| Param       | Type                                          | Default     |
| ----------- | --------------------------------------------- | ----------- |
| `page`      | integer ≥ 1                                   | `1`         |
| `pageSize`  | integer 1–50                                  | `9`         |
| `search`    | text (title, description, season, team name)  | –           |
| `status`    | `AVAILABLE` \| `RESERVED` \| `SOLD`           | –           |
| `size`      | `XS` \| `S` \| `M` \| `L` \| `XL` \| `XXL`    | –           |
| `teamId`    | team id                                       | –           |
| `sortBy`    | `createdAt` \| `updatedAt` \| `price` \| `title` | `createdAt` |
| `sortOrder` | `asc` \| `desc`                               | `desc`      |

Example: `GET /api/shirts?search=madrid&status=AVAILABLE&sortBy=price&sortOrder=asc&page=1`

```json
{
  "data": [
    {
      "id": "cm4x...",
      "title": "Home shirt 2024/25",
      "description": "Official home shirt, brand new with tags.",
      "status": "AVAILABLE",
      "size": "M",
      "price": 89.99,
      "season": "2024/25",
      "imageUrl": null,
      "teamId": "cm4w...",
      "team": { "id": "cm4w...", "name": "Real Madrid", "country": "Spain", "primaryColor": "#FFFFFF", "secondaryColor": "#FEBE10" },
      "createdAt": "2026-12-01T10:00:00.000Z",
      "updatedAt": "2026-12-01T10:00:00.000Z"
    }
  ],
  "pagination": { "page": 1, "pageSize": 9, "total": 1, "totalPages": 1 }
}
```

#### Shirt body (`POST` and `PUT`)

```json
{
  "title": "Away shirt 2023/24 - Pedri #8",
  "description": "Worn twice",
  "status": "RESERVED",
  "size": "S",
  "price": 74.5,
  "season": "2023/24",
  "imageUrl": "https://example.com/shirt.jpg",
  "teamId": "cm4w..."
}
```

| Field         | Rules                                                          |
| ------------- | -------------------------------------------------------------- |
| `title`       | required, 3–120 characters                                     |
| `size`        | required, `XS` `S` `M` `L` `XL` `XXL`                          |
| `price`       | required, number 0–100000, max 2 decimals                      |
| `status`      | optional, `AVAILABLE` (default), `RESERVED`, `SOLD`            |
| `description` | optional, ≤ 2000 characters (`""` or `null` clears it)         |
| `season`      | optional, ≤ 20 characters                                      |
| `imageUrl`    | optional, `http(s)://` URL                                     |
| `teamId`      | optional, must be an existing team                             |

`PATCH` accepts the same fields, all optional (at least one). Any other field (`id`, `userId`,
`createdAt`...) is ignored, so a user can never change the owner of a shirt.

#### Register body

```json
{ "name": "Alberto", "email": "alberto@example.com", "password": "at-least-8-chars" }
```

## Data model

```
User 1 ──── * Shirt * ──── 0..1 Team
  │
  ├── * Account            (Auth.js, OAuth accounts)
  └── * Session            (Auth.js, unused with JWT sessions)
VerificationToken          (Auth.js)
```

- **Shirt**: `id`, `title`, `description?`, `status` (enum), `size` (enum), `price` (Decimal),
  `season?`, `imageUrl?`, `userId` (owner), `teamId?`, `createdAt`, `updatedAt`.
- **Team**: `id`, `name` (unique), `country?`, `primaryColor`, `secondaryColor`.
- **User**: Auth.js fields + `passwordHash` (null for GitHub-only users).

See [`server/prisma/schema.prisma`](server/prisma/schema.prisma).

## Project structure

```
kitvault/
├── client/                     # React app (Vite + TypeScript)
│   ├── src/
│   │   ├── api/                # fetch wrappers: client.ts, auth.ts, shirts.ts, teams.ts
│   │   ├── components/         # Layout, ShirtCard, ShirtForm, Pagination, ui/ (dialog, states...)
│   │   ├── context/            # AuthProvider (session on the client)
│   │   ├── hooks/              # useAuth, useShirts (TanStack Query), useTeams, useDebouncedValue
│   │   ├── lib/                # constants, validation (Zod), formatting
│   │   ├── pages/              # Login, Register, ShirtList, ShirtDetail, ShirtForm, NotFound
│   │   ├── App.tsx             # routes (React Router)
│   │   └── main.tsx
│   └── package.json
├── server/                     # Express API (TypeScript)
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/             # env validation, Auth.js config
│   │   ├── controllers/        # HTTP layer (req/res)
│   │   ├── lib/                # Prisma client
│   │   ├── middleware/         # requireAuth, validateBody, error handler
│   │   ├── routes/             # Express routers
│   │   ├── schemas/            # Zod schemas
│   │   ├── services/           # business logic + database access
│   │   ├── types/              # Express type augmentation
│   │   ├── utils/
│   │   ├── app.ts              # Express app (middleware order)
│   │   └── index.ts            # starts the server
│   └── package.json
├── .github/workflows/ci.yml
├── docker-compose.yml
├── .env.example
└── README.md
```

Request flow: **route → middleware (auth, validation) → controller → service → Prisma**.
Errors bubble up to one error handler that always answers with `{ "error": ... }`.

## Security

- Passwords hashed with **bcrypt** (`bcryptjs`, 10 rounds); plain passwords are never stored or logged.
- Secrets only in environment variables; `.env` is git-ignored, only `.env.example` is committed.
- Session in an **http-only, encrypted cookie** (Auth.js JWT) – not readable from JavaScript.
- **CSRF** protection for sign-in/sign-out (Auth.js double-submit token).
- **CORS** restricted to `CLIENT_URL` with `credentials: true`.
- **Input validation** with Zod for bodies and query strings; JSON body limited to 100 kB.
- **Mass assignment protection**: Zod strips unknown keys and the services copy allowed fields one by one;
  the owner (`userId`) always comes from the session.
- **Authorization**: all queries filter by the current user; other users' records → `403`, missing → `404`.
- `helmet` security headers, `x-powered-by` disabled, internal errors never sent to the client.

## Requirements checklist

| Requirement                                               | Where                                                       |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| Sign in (credentials, bcrypt) / optional OAuth            | `server/src/config/auth.ts`, `client/src/pages/LoginPage.tsx` |
| Sign out                                                  | `client/src/components/Layout.tsx`, `client/src/api/auth.ts` |
| Session on backend and frontend                           | `middleware/require-auth.ts`, `context/AuthProvider.tsx`    |
| Redirect to sign-in for protected pages                   | `client/src/components/ProtectedRoute.tsx`                  |
| `401` without session, `403`/`404` for others' records    | `require-auth.ts`, `services/shirt.service.ts`              |
| User + Auth.js models + main resource + relation          | `server/prisma/schema.prisma`                               |
| Bonus: second resource (Team)                             | `schema.prisma`, `team.*` files                             |
| Create form with client + server validation               | `ShirtForm.tsx`, `lib/validation.ts`, `schemas/shirt.schema.ts` |
| List + detail views                                       | `ShirtListPage.tsx`, `ShirtDetailPage.tsx`                  |
| Edit with pre-filled form                                 | `ShirtFormPage.tsx`, `lib/shirt-form.ts`                    |
| Delete with confirmation dialog                           | `ShirtDetailPage.tsx`, `components/ui/ConfirmDialog.tsx`    |
| Pagination, search/filter, sorting                        | `services/shirt.service.ts`, `ShirtListPage.tsx`            |
| Loading, empty, error states                              | `components/ui/*`, list/detail/form pages                   |
| Responsive layout, React Router                           | `index.css`, `App.tsx`                                      |
| Status codes 200/201/204/400/401/403/404/500, JSON errors | `middleware/error-handler.ts`, controllers                  |
| CORS + cookies with credentials                           | `server/src/app.ts`, `client/src/api/client.ts`             |
| Routes / controllers / services, ESLint + Prettier        | `server/src/*`, `eslint.config.js`, `.prettierrc.json`      |
| `.env.example`, seed script, README                       | root, `server/prisma/seed.ts`                               |
| Bonus: Docker Compose, optimistic UI, CI                  | `docker-compose.yml`, `hooks/useShirts.ts`, `.github/`      |

## Troubleshooting

- **"Invalid environment variables"** when starting the API → `server/.env` is missing or incomplete
  (see step 2).
- **`Can't reach database server`** → PostgreSQL is not running (`npm run db:up`, and check Docker Desktop
  is open) or `DATABASE_URL` is wrong.
- **Signed in but immediately sent back to the login page / CORS errors** → open the app at
  `http://localhost:5173` (not `127.0.0.1`) and make sure `CLIENT_URL` matches it exactly.
- **Port 5173 or 3000 already in use** → close the other process, or change `PORT` / `CLIENT_URL`
  (and `VITE_API_URL`) consistently.
- **Prisma warns that `package.json#prisma` is deprecated** → only a warning in recent Prisma 6 versions;
  the seed still works.
- **Reset everything**: `cd server && npm run db:reset` (drops the data, re-creates tables and seeds).
