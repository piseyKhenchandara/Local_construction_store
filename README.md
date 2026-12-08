# Local Construction Store

An online storefront and admin panel for a local construction-materials shop, built as a set of
independently deployable services. The project doubles as the deliverable for a DevOps course
assignment: the point is not just the app, but how it is split, containerised, built and (next)
observed.

- **Frontend:** Next.js storefront + admin UI
- **Backend:** four NestJS services behind a single gateway
- **Data:** one PostgreSQL database per service, no shared tables
- **Delivery:** Docker Compose locally, GitHub Actions for lint/test/build, images published to GHCR

---

## Architecture

```
                        browser
                           │
                    http://localhost:3000  (web, Next.js)
                           │
                           ▼
               ┌───────────────────────┐
               │  gateway  :4000       │  single public API entry point
               │  path-based routing   │
               └───┬────────┬──────┬───┘
                   │        │      │
      /api/product │        │      │ /api/auth
      /api/category│        │      │
      /api/upload  │        │      │
                   ▼        │      ▼
          ┌────────────┐    │   ┌────────────┐
          │ catalog    │    │   │ auth       │
          │   :4001    │    │   │   :4003    │
          └─────┬──────┘    │   └─────┬──────┘
                │           │         │
         ┌──────▼──────┐    │   ┌─────▼──────┐
         │ db: catalog │    │   │ db: auth   │
         └─────────────┘    │   └────────────┘
                            │ /api/order
                            ▼
                     ┌────────────┐
                     │ order      │
                     │   :4002    │
                     └─────┬──────┘
                           │  POST /api/internal/product-codes/prices
                           │  header: x-internal-token
                           └──────────────► catalog  (cost prices)
                           │
                     ┌─────▼──────┐
                     │ db: orders │
                     └────────────┘
```

### Services

| Service | Responsibility | Port | Own database |
| --- | --- | --- | --- |
| `gateway` | Single public entry point, path routing, health aggregation, request logging | 4000 | — |
| `catalog` | Products, categories, product codes (sell + cost price), image upload to Cloudflare R2 | 4001 | `catalog` |
| `order` | Customer orders and order lines | 4002 | `orders` |
| `auth` | Admin account, password login, JWT issuing | 4003 | `auth` |
| `web` | Next.js storefront and admin UI | 3000 | — |

### Service-to-service communication

`order` needs the **cost price** (`buyPrice`) of each product code to record margin. Cost prices
must never travel through the public API, and the order service must never trust a price sent by a
client. So `order` calls a private endpoint:

```
POST /api/internal/product-codes/prices
x-internal-token: <shared secret>
{ "items": [{ "productId": "...", "code": "1.5m" }] }
```

- The route lives in `services/catalog/src/internal/product-codes.controller.ts` and is guarded by
  `InternalTokenGuard`.
- The token is compared with `crypto.timingSafeEqual` so a caller cannot learn it by timing.
- Both sides read `INTERNAL_API_TOKEN` from their own environment. If the values differ, catalog
  answers `401`.
- The client (`services/order/src/catalog/catalog.client.ts`) adds a 3 s timeout, 3 retry attempts,
  and translates failures into a `503` for the caller.

Request paths are bounded (max 100 items per call) so a caller cannot trigger an unbounded query.

---

## Shared code

`packages/shared-auth` is an npm workspace package used by all services:

- JWT strategy and `AdminGuard`
- `InternalTokenGuard` and constant-time token comparison
- Role helpers
- `requireEnv` — fails fast at startup when a required variable is missing

Each service generates its **own** Prisma client into `src/generated` (gitignored), so services never
overwrite each other's models.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js 22 |
| Backend framework | NestJS 12 |
| ORM | Prisma 6 |
| Database | PostgreSQL 16 |
| Frontend | Next.js (App Router), React |
| Auth | JWT + scrypt password hashing |
| Object storage | Cloudflare R2 (presigned uploads) |
| Gateway | Zero-dependency Node `http` reverse proxy |
| Containers | Docker, Docker Compose |
| CI | GitHub Actions, GHCR |

---

## Running locally

### Option A — Docker Compose (recommended)

```bash
cp .env.example .env        # fill in JWT_SECRET, INTERNAL_API_TOKEN, admin, R2 keys
docker compose build
docker compose up -d
docker compose ps           # every service should report healthy
```

Then:

```bash
curl http://localhost:4000/health          # aggregated health of all services
curl http://localhost:4000/api/product     # storefront catalogue
```

Compose creates three databases on first boot
(`docker/postgres-init.sql`), and each service applies its own Prisma migrations on start.

Open the UI at <http://localhost:3000>.

### Option B — services on the host

```bash
npm ci

# Prisma clients are generated code and are not committed
for s in catalog order auth; do
  npx prisma generate --schema services/$s/prisma/schema.prisma
done

# Apply migrations (each service needs DATABASE_URL in services/<name>/.env)
for s in catalog order auth; do
  npx prisma migrate deploy --schema services/$s/prisma/schema.prisma
done

# Start each service with its env loaded
cd services/catalog && set -a && . ./.env && set +a && npm run start:dev
```

Services load configuration from the process environment; use each service's `.env.example` as a
template. Required variables:

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | all | one database per service |
| `JWT_SECRET` | all | must be identical across services |
| `INTERNAL_API_TOKEN` | catalog, order | must be identical on both sides |
| `PORT` | all | 4001 / 4002 / 4003 |
| `CATALOG_SERVICE_URL` | order | `http://catalog:4001` in Docker, `http://localhost:4001` on host |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | auth | bootstrap admin, upserted on every start |
| `R2_*` | catalog | Cloudflare R2 credentials |

---

## API

All routes are reached through the gateway on port 4000 under `/api`.

| Method | Path | Auth | Service |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | public | auth |
| `GET` | `/api/product` | public | catalog |
| `GET` | `/api/product/:id` | public | catalog |
| `GET` | `/api/product/:id/admin` | admin | catalog |
| `POST` `PATCH` `DELETE` | `/api/product...` | admin | catalog |
| `GET` | `/api/category` | public | catalog |
| `GET` | `/api/category/:id/admin` | admin | catalog |
| `POST` `PATCH` `DELETE` | `/api/category...` | admin | catalog |
| `POST` | `/api/upload/presign` | public* | catalog |
| `POST` | `/api/order` | public | order |
| `GET` | `/api/order` | public | order |
| `GET` | `/api/order/admin` | admin | order |
| `GET` | `/api/health` | internal | all services |
| `POST` | `/api/internal/product-codes/prices` | internal token | catalog |

\* Pre-existing behaviour carried over from the original app; adding an admin guard is a known
follow-up.

Cost prices are never returned to the storefront: public order and product responses omit
`buyPrice`; only admin-guarded responses include it.

---

## Tests, lint, build

```bash
npm test     # jest across all workspaces
npm run lint # oxlint across all workspaces
npm run build
```

Current state: 20 tests passing, lint and build clean.

---

## CI/CD

`.github/workflows/ci.yml` has two stages:

1. **verify** — on every push and pull request: install, generate Prisma clients, lint, test, build.
2. **images** — only on push to `main`, after `verify` passes: build four Docker images
   (catalog, order, auth, gateway) and push them to GitHub Container Registry, tagged with the
   commit SHA and `latest`.

The Prisma generate step must run before the build, because the generated client is gitignored and
every service imports it.

---

## Project status

| Requirement | Status |
| --- | --- |
| 2–3 independent microservices with clear responsibility | Done |
| REST APIs and service-to-service communication | Done |
| Each service owns its own database | Done |
| Dockerfile per service + Docker Compose | Done |
| CI pipeline (tests + image build) | Done |
| Publish images to a registry | Done (GHCR) |
| Deploy to a cloud/hosting platform | Not started |
| Centralized logging (Loki/ELK) | Not started |
| Metrics monitoring (Prometheus/Grafana) | Not started |

Known follow-ups:

- `/api/upload/presign` has no admin guard.
- No automated tests yet for the catalog internal endpoint or the catalog client's retry/timeout
  behaviour.
- The auth service seeds its admin through an upsert on startup rather than a seed migration.

Detailed planning lives in [`docs/`](docs/): the assignment brief (`PROJECT.md`), requirement
tracking (`PROGRESS.md`) and environment notes (`devops.md`).

---

## Repository layout

```
packages/
  shared-auth/          shared JWT strategy, guards, env validation
services/
  gateway/              public entry point, path routing
  catalog/              products, categories, uploads  (+ private price endpoint)
  order/                orders and order lines        (+ catalog client)
  auth/                 admin login, JWT issuing
web/                    Next.js storefront and admin UI
docker/
  postgres-init.sql     creates the three service databases
docs/                   project brief, progress, environment notes
docker-compose.yml      full local stack
```
