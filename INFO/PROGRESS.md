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

1. ~~No DB migrations committed.~~ **RESOLVED** — `prisma/migrations/` exists for all three services and applies with `prisma migrate deploy`.
2. ~~Compose is stale.~~ **RESOLVED** — `docker-compose.yml` runs postgres, catalog, order, auth, gateway and web with healthchecks; the legacy `api` service is gone.
3. ~~Web is not wired to the microservices.~~ **RESOLVED** — `web` still calls `http://localhost:4000/api`; that port is now the gateway, so no frontend change was needed.
4. **Catalog has zero tests.** Shared-auth, auth and order have unit tests; catalog does not.
5. ~~Legacy `api/` service still in the repo.~~ **RESOLVED** — `api/` removed; the split stack is the only backend.
6. ~~End-to-end flow not demonstrated.~~ **RESOLVED** — an order created through the gateway stored the catalog `buyPrice` and exposed no cost to the client.

## Next steps (priority order)

1. ~~Add Prisma migrations per service~~ **DONE**
2. ~~Update `docker-compose.yml` with auth, catalog, order, gateway~~ **DONE**
3. ~~Wire the web to the gateway and run the end-to-end demo~~ **DONE**
4. GitHub Actions CI: install → lint → test → build → push images to GHCR on main.
5. Deploy: hosting platform + managed Postgres per service (or one cluster, separate DBs); link live URL in README/report.
6. Observability: Prometheus metrics endpoint + Grafana dashboards; Loki + Promtail for centralized logs.
7. Add catalog unit/integration tests.