# Progress — Microservices DevOps Project

Last updated: 2026-12-05
Reference: `INFO/PROJECT.md`

## Status summary

| # | PROJECT.md requirement | Status | Evidence / notes |
|---|---|---|---|
| 1 | 2–3 independent microservices, clear responsibility | **DONE** | `services/auth` (:4003), `services/catalog` (:4001), `services/order` (:4002), each a separate NestJS app |
| 2 | REST APIs + service-to-service communication | **DONE (code)** | Order → Catalog: `POST /api/internal/product-codes/prices`, guarded by `InternalTokenGuard`, 3s timeout, 3 retry attempts (`services/order/src/catalog/catalog.client.ts`) |
| 3 | Each service owns its data/database | **DONE** | One Prisma schema + one `DATABASE_URL` per service (`auth`, `catalog`, `orders`) |
| 4 | Dockerfile per service + Docker Compose runs the app locally | **PARTIAL** | Dockerfiles exist for all 3 services; `docker-compose.yml` still only defines `postgres`, legacy `api`, and `web` — the 3 new services are **not** in compose |
| 5 | CI/CD pipeline (tests + image build) | **NOT DONE** | No `.github/workflows` or other CI config in repo |
| 6 | Publish container images to a registry | **NOT DONE** | No registry config, no images pushed |
| 7 | Deploy to cloud or hosting platform | **NOT DONE** | No deploy config or live URL in repo |
| 8 | Observability — centralized logging | **NOT DONE** | No Loki/ELK setup |
| 9 | Observability — metrics monitoring | **NOT DONE** | No Prometheus/Grafana setup |

## Extra work completed (beyond minimum)

- `packages/shared-auth`: shared JWT strategy, admin guard, internal-token guard, role helpers + env validation, reused by all 3 services.
- Per-service Prisma client generation into `src/generated` (excluded from git; Dockerfile regenerates).
- Health endpoints on every service.
- Order service resolves buy prices through the internal catalog call, so clients can never supply cost prices.
- Repo split into feature branches and pushed to GitHub:
  - `feature/monorepo-infra` (`215f8ac`) — workspaces, lockfile, compose, docs
  - `feature/auth-service` (`3203ed8`) — shared-auth + auth
  - `feature/catalog-service` (`fd71905`) — catalog
  - `feature/order-service` (`c83fa1f`) — order

## Verification (run 2026-12-05)

```
npm test        → 20 passed, 0 failed
                  (shared-auth 11, auth 5, order 4, catalog: no tests)
npm run build   → exit 0 (all workspaces)
npm run lint    → exit 0 (all workspaces)
```

Repository: `https://github.com/piseyKhenchandara/Local_construction_store`

## Known gaps / risks

1. **No DB migrations committed.** Each service has only `schema.prisma`; `prisma/migrations/` does not exist, yet Dockerfiles run `prisma migrate deploy`. Services would start against an empty database (no tables).
2. **Compose is stale.** It builds the legacy `api/` service (:4000) and `web/`; it does not start auth/catalog/order or pass their env vars.
3. **Web is not wired to the microservices.** `web/.env.local` still points at `http://localhost:4000/api` (legacy API).
4. **Catalog has zero tests.** Shared-auth, auth, order have unit tests.
5. **Legacy `api/` service still in the repo** — decide whether to keep as reference or retire after the web is migrated.
6. End-to-end flow (web/create order → catalog price lookup) has **not** been demonstrated running yet.

## Next steps (priority order)

1. Add Prisma migrations per service (`prisma migrate dev` → commit `prisma/migrations`).
2. Update `docker-compose.yml`: add `auth`, `catalog`, `order` with env, ports, `depends_on` healthchecks, and a shared `INTERNAL_API_TOKEN`.
3. Point the web at a gateway or the new services and run the end-to-end demo (create order through UI/Postman).
4. GitHub Actions CI: install → lint → test → build → push images to Docker Hub/GHCR on main.
5. Deploy: hosting platform + managed Postgres per service (or one cluster, separate DBs); link live URL in README/report.
6. Observability: Prometheus metrics endpoint + Grafana dashboards; Loki + Promtail for centralized logs.
7. Add catalog unit/integration tests.