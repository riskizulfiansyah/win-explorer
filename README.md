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
├── package.json      # Root workspace config
├── bun.lock          # Single lockfile for all packages
├── docker-compose.yml
├── be/               # @win-explorer/backend (Elysia API)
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
└── fe/               # @win-explorer/frontend (Vue 3)
    └── src/
        ├── components/layout/  # UI components
        ├── domain/             # Domain models
        ├── data/               # API repositories
        └── presentation/       # View-level logic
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

All endpoints are versioned under `/api/v1`. Responses are paginated with cursor-based pagination.

| Method | Endpoint                          | Description                                          | Used by FE |
|--------|-----------------------------------|------------------------------------------------------|------------|
| GET    | `/api/v1/folders`                 | Root-level folders (parentId === null)               | Yes        |
| GET    | `/api/v1/folders/:id`             | Folder contents — sub-folders + files                | Yes        |
| GET    | `/api/v1/folders/:parentId/children` | Direct sub-folder children only                   | No         |
| GET    | `/health`                         | Server health check                                  | —          |
| GET    | `/health/s3`                      | S3 / MinIO connectivity check                        | —          |

### Response shapes

**`GET /api/v1/folders`** and **`GET /api/v1/folders/:parentId/children`**

```json
{
  "data": [
    { "id": "...", "name": "...", "parentId": null | "...", "hasChildren": true | false, "createdAt": "...", "updatedAt": "..." }
  ],
  "meta": { "nextCursor": null | "...", "hasMore": false }
}
```

**`GET /api/v1/folders/:id`**

```json
{
  "folder": { "id": "...", "name": "...", ... },
  "data": [
    { "id": "...", "name": "...", "parentId": "...", "type": "folder", "hasChildren": true | false, ... },
    { "id": "...", "name": "...", "folderId": "...", "type": "file", "ext": "...", "mimeType": "...", "size": 123, "url": "...", ... }
  ],
  "meta": { "nextCursor": null | "...", "hasMore": false }
}
```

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

## Getting Started (Local Development)

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.x
- Docker & Docker Compose

### 1. Configure environment

```bash
cp .env.example .env
```

### 2. Start infra services

```bash
docker compose up -d db minio
```

### 3. Install dependencies

```bash
bun install
```

### 4. Run migrations & seed

```bash
bun run --cwd be db:migrate
bun run --cwd be db:seed-folders
bun run --cwd be db:seed-files
```

### 5. Start dev servers

```bash
bun run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Docker (Production)

### 1. Configure environment

```bash
cp .env.example .env
```

### 2. Start all services

```bash
docker compose up -d
```

App opens at [http://localhost](http://localhost) (port 80, frontend).

### 3. Seed sample data (first time only)

```bash
docker compose exec be bun run db:seed-folders
docker compose exec be bun run db:seed-files
```

### Rebuild after code changes

```bash
docker compose build
docker compose up -d
```

### Stop

```bash
docker compose down
```

---

## Running Tests

```bash
# All tests (backend + frontend unit)
bun run test

# Or individually:
bun run --cwd be test               # backend
bun run --cwd fe test:unit          # frontend unit
bun run --cwd fe test:e2e           # frontend E2E (requires dev server)
```

---

## Database Management

```bash
bun run --cwd be db:generate   # generate migration files
bun run --cwd be db:migrate    # apply pending migrations
bun run --cwd be db:studio     # open Drizzle Studio GUI
bun run --cwd be db:seed       # seed initial data
```
