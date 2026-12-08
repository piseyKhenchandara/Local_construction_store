DevOps Project: Microservices Application
1. Project Overview
Design, develop, and deploy a small application using a microservices architecture. Students may
choose a domain such as e-commerce, social media, task management, or online booking. The project
should demonstrate how independent services work together and how DevOps practices are used to build,
deploy, and monitor the application. Example Service Ideas are:
• E-commerce: User Service (accounts and profiles), Product Service (product catalogue), Order
Service (orders), Payment Service (payment records).
• Task Management: User Service (users and teams), Task Service (create and assign tasks),
Notification Service (task reminders and updates).
• Online Booking: Customer Service (customer profiles), Booking Service (appointments or
reservations), Availability Service (available dates and time slots).
• Social Media: User Service (profiles), Post Service (posts and comments), Feed Service
(timeline), Notification Service (likes and replies).
• Food Delivery: Customer Service (customer details), Restaurant Service (menus and availability),
Order Service (food orders), Delivery Service (delivery status).
These are examples only. Teams may choose another application domain and define their own
services. Each service should have a clear responsibility and communicate with at least one other service.
2. Application Requirements
• Implement at least 2–3 independent microservices, each with a clearly defined responsibility.
• Expose REST APIs and demonstrate communication between services.
• Each service must own and manage its own data and database.
• Create a Dockerfile for each service and use Docker Compose to run the application locally.
• Set up a CI/CD pipeline to run tests and build container images.
• Publish container images to Docker Hub or another container registry.
• Deploy the application to a cloud or hosting platform.
• Implement observability with centralized logging and metrics monitoring (e.g., ELK/Loki and
Prometheus/Grafana) to track application behavior and performance.
• Centralized logging: collect logs from the microservices in one place and demonstrate how
they can be used to investigate an error.
• Metrics monitoring: collect and display relevant service or infrastructure metrics, such as
availability, request rate, response time, and CPU or memory usage.
3. Project Submission
Submit a concise project report (approximately 4–5 pages) and deliver a 10-minute presentation
covering the project overview, architecture diagram, service responsibilities, technology stack,
implementation, deployment, and observability.
Note: All relevant links, including source code repositories, container images, and deployed applications,
must be clearly listed in the project report.
4. Presentation and Demonstration
Students should be able to clearly explain and demonstrate:
• Project overview: What problem does the application solve, and who are its intended users?
• Services: What does each microservice do, and why is the application divided into these services?
• Architecture diagram: Explain the services, databases, APIs, and how requests or data flow
between them.
• Implementation: Explain the technologies used and how the services, APIs, databases, and
service-to-service communication were implemented.
• DevOps workflow: Demonstrate Docker/Docker Compose, the CI/CD pipeline, container image
publishing, and deployment.
• Observability: Show centralized logs and the metrics dashboard, and explain what they reveal
about the application.
The demonstration may use Postman, curl, automated tests, or an optional frontend. Every team
member should understand the overall architecture and be able to explain their contribution.
5. Learning Outcomes
By completing the project, students should be able to design and explain a microservices
architecture; build REST APIs and service-to-service communication; manage service-owned databases;
containerize and deploy applications; implement a basic CI/CD workflow; and use centralized logs and
metrics to monitor and troubleshoot an application.

---

# Project Status

Last updated: 2026-11-29

## Architecture as built

| Service | Responsibility | Port | Own database |
| --- | --- | --- | --- |
| `gateway` | Single public entry point, path-based routing, health aggregate | 4000 | none |
| `catalog` | Products, categories, image upload (R2) | 4001 | `catalog` |
| `order` | Orders and order lines | 4002 | `orders` |
| `auth` | Admin account, password login, JWT issuing | 4003 | `auth` |
| `web` | Next.js storefront and admin UI | 3000 | none (stateless) |

The browser only talks to the gateway: `/api/product`, `/api/category`, `/api/upload` → catalog,
`/api/order` → order, `/api/auth` → auth. A path belongs to exactly one service, so the frontend
never learns about ports and a service can be swapped without touching web code.

Service-to-service communication: `order` calls `catalog` over HTTP
(`POST /api/internal/product-codes/prices`) to resolve cost prices, authenticated with a shared
internal token. Cost prices never travel through the public API and are never trusted from the client.

Shared code lives in one place, `packages/shared-auth` (JWT strategy, admin guard, internal-token
guard, environment validation), consumed by all services as an npm workspace package.

## Done

### Code split
- [x] Root npm workspace (`packages/*`, `services/*`)
- [x] `packages/shared-auth` — single source for guard, strategy, internal token, `requireEnv`
- [x] `services/catalog` — product, category, upload modules moved and rewired
- [x] `services/order` — order module moved and rewired
- [x] `services/auth` — auth module rebuilt on its own user table with scrypt password hashing
- [x] Per-service Prisma schema, generated client output and migration folder
- [x] Per-service `main.ts` with fail-fast env validation, health endpoint (`/api/health`)
- [x] Per-service `Dockerfile`, `.dockerignore`, `.env.example`
- [x] Duplicate guard/strategy copies removed from services

Builds: `@lc/shared-auth`, `@lc/catalog`, `@lc/order`, `@lc/auth` all compile.
Tests: shared-auth 7 passed, order 4 passed, auth 5 passed, 0 failed.

### Local infrastructure
- [x] `services/gateway` — zero-dependency Node reverse proxy, env-driven upstreams, request timeout, 502 JSON, structured logs, aggregated `/health`
- [x] `docker-compose.yml` running the split stack: `postgres`, `catalog`, `order`, `auth`, `gateway`, `web`
- [x] `docker/postgres-init.sql` creating the three service databases on first boot
- [x] Secrets removed from compose; `${VAR}` interpolation from a gitignored root `.env`
- [x] Root `.gitignore` and `.env.example`
- [x] Monolith removed from compose; `web` reaches everything through the gateway
- [x] Local cut-over verified: all public/admin routes, login, upload presign and the order → catalog price chain answered through `:4000`

## Remaining

### Required by this brief
- [x] Docker Compose for the split stack: 3 services + Postgres + gateway + web
- [x] Gateway routing `/api` to the right service
- [ ] CI/CD pipeline (GitHub Actions): run tests, build images
- [ ] Push container images to a registry (Docker Hub)
- [ ] Deploy the application to a cloud or hosting platform
- [ ] Centralized logging (Loki + Promtail + Grafana)
- [ ] Metrics monitoring (Prometheus + Grafana dashboards)
- [ ] Project report (4-5 pages)
- [ ] Presentation deck (10 minutes)

### Known gaps in the current code
- [x] Order → Catalog call proven at runtime: an order created through the gateway stored the cost
      price fetched from catalog (`buyPrice` 3000) and exposed no cost to the client
- [x] Migrations exist for all three service databases and apply with `prisma migrate deploy`
- [x] `web` needs no change: it already calls `:4000/api`, which is now the gateway
- [ ] Old `api/` folder still present as the rollback baseline; remove once the split is verified in Compose
- [ ] `services/auth` has no seed migration; the admin row is created by the upsert on startup
- [ ] No tests for the catalog internal endpoint or the catalog client HTTP behaviour
- [ ] `/api/upload/presign` has no admin guard (pre-existing behaviour, carried over unchanged)