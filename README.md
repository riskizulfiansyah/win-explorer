# Windows Explorer

A web-based Windows Explorer clone that lets you browse a folder and file hierarchy through a familiar two-panel interface — built as a monorepo with a **Bun + Elysia** backend and a **Vue 3** frontend.

---

## Tech Stack

| Layer     | Technology                                    |
|-----------|-----------------------------------------------|
| Runtime   | [Bun](https://bun.sh)                         |
| Backend   | [Elysia](https://elysiajs.com) (TypeScript)   |
| Frontend  | Vue 3 (Composition API) + Tailwind CSS v4     |
| Database  | PostgreSQL 17                                 |
| ORM       | [Drizzle ORM](https://orm.drizzle.team)       |
| Testing   | Vitest (unit), Playwright (E2E)               |

---

## Project Structure

```
win-explorer/
├── be/               # Backend (Elysia API)
│   └── src/
│       ├── db/       # Drizzle schema, migrations, seed
│       ├── modules/
│       │   └── folder/
│       │       ├── folder.handler.ts    # Request handlers
│       │       ├── folder.service.ts    # Business logic
│       │       ├── folder.repository.ts # Data access
│       │       ├── folder.route.ts      # Route definitions
│       │       └── folder.type.ts       # Types & schemas
│       └── index.ts  # App entry point
├── fe/               # Frontend (Vue 3)
│   └── src/
│       ├── components/layout/  # UI components
│       ├── domain/             # Domain models
│       ├── data/               # API repositories
│       └── presentation/       # View-level logic
└── docker-compose.yml
```

---

## Architecture

The backend follows **Hexagonal (Clean) Architecture** with distinct layers:

- **Handler** — Parses HTTP requests and delegates to the service layer
- **Service** — Encapsulates business logic
- **Repository** — Abstracts all database access via Drizzle ORM

The frontend follows a similar separation:

- **Domain** — Framework-agnostic models and interfaces
- **Data** — API calls and repository implementations
- **Presentation** — Vue composables and view-level state
- **Components** — Reusable UI components (built from scratch, no third-party tree libraries)

---

## API

All endpoints are versioned under `/api/v1`.

| Method | Endpoint                    | Description                                |
|--------|-----------------------------|--------------------------------------------|
| GET    | `/api/v1/folders`           | Returns all root folders (no parent)       |
| GET    | `/api/v1/folders/:id/children` | Returns direct children of a folder    |
| GET    | `/health`                   | Health check                               |

---

## Why Not Load All Folders on Initial Load?

Loading the **entire folder tree upfront** is intentionally avoided for several reasons:

1. **Scalability** — The database can contain millions of folders. Fetching all of them at once would produce an enormous payload, crush the database with a deep recursive query, and make the app unusable at scale.

2. **Performance** — The browser would need to render thousands of DOM nodes before the user sees anything, increasing Time to Interactive (TTI) significantly.

3. **Relevance** — Users only ever look at one branch of the tree at a time. Fetching siblings or cousins they never expand wastes bandwidth for both client and server.

**Instead**, the app uses **lazy, on-demand fetching**:

- On load → only **root folders** are fetched (`GET /api/v1/folders`)
- On expand → only the **direct children** of that node are fetched (`GET /api/v1/folders/:id/children`)

This keeps every API call O(n) for the immediate children of one node — fast, predictable, and horizontally scalable regardless of tree depth or total record count.

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.x
- A running PostgreSQL instance

### 1. Configure environment

**Backend** — copy and edit `be/.env`:

```bash
cp be/.env.example be/.env
```

| Variable       | Description                                      | Default                                              |
|----------------|--------------------------------------------------|------------------------------------------------------|
| `DATABASE_URL` | Full PostgreSQL connection string                | `postgresql://postgres:postgres@localhost:5432/explorer_db` |
| `DATABASE_SSL` | Enable SSL for the database connection           | `false`                                              |
| `APP_PORT`     | Port the Elysia API server listens on            | `3000`                                               |

**Frontend** — copy and edit `fe/.env`:

```bash
cp fe/.env.example fe/.env
```

| Variable                | Description                                                  | Default                        |
|-------------------------|--------------------------------------------------------------|--------------------------------|
| `VITE_API_PROXY_TARGET` | URL the Vite dev server proxies `/api` requests to (backend) | `http://localhost:3000`        |

### 2. Run the backend

```bash
cd be
bun install
bun run db:migrate   # apply migrations
bun run db:seed      # seed sample data
bun run dev          # start dev server on :3000
```

### 3. Run the frontend

```bash
cd fe
bun install
bun run dev          # start Vite dev server on :5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Running Tests

```bash
# Backend
cd be
bun test

# Frontend — unit tests
cd fe
bun run test:unit

# Frontend — E2E tests (requires dev server running)
cd fe
bun run test:e2e
```

---

## Database Management

```bash
cd be
bun run db:generate   # generate migration files from schema changes
bun run db:migrate    # apply pending migrations
bun run db:studio     # open Drizzle Studio GUI
bun run db:seed       # seed initial data
```
