# CLAUDE.md — local-construction

Read this file before working in the project.

---

## Project Structure

```
local-construction/
├── api/   ← NestJS 12, TypeScript strict, Prisma 6, PostgreSQL, JWT, AWS S3 (port 4000)
├── web/   ← Next.js 16, React 19, TypeScript strict, Tailwind CSS 4 (port 3000)
```

---

## Language

**All responses and text displayed to the user must be written in Khmer (ភាសាខ្មែរ).**
Code, file paths, error messages, CLI commands, type names, and API names stay verbatim in English.

---

## Code Standards

### TypeScript (both api and web)
- `strict: true` enforced. Never use `any` without explicit justification.
- Declare explicit types — do not let inference fall back to `any`.

### api (NestJS)
- Module structure: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`, `entities/`.
- Controllers handle HTTP layer only. All business logic lives in services.
- All DB calls (Prisma) belong in service layer — never in controllers.
- All DTOs use `class-validator` decorators on every required field.
- Guard (`admin.guard.ts`) uses JWT strategy — never hardcode auth bypass.
- CORS origin: `http://localhost:3000` only. Never use wildcard `*`.
- Global prefix: `/api`.

### web (Next.js 16)
- Read `node_modules/next/dist/docs/` before writing any Next.js code — do not assume Next.js 13–15 conventions.
- Tailwind CSS 4 syntax — do not assume v3 utilities.
- Server Components by default. Use `"use client"` only when required (events, state, browser API).
- Fetch data in Server Components unless client-side fetch is strictly necessary.

### Prisma
- Schema: `api/prisma/schema.prisma` — models: `Product`, `ProductImage`.
- New migrations: `prisma migrate dev --name <name>` — never edit applied migration files.
- Never delete or alter migrations already shared on a branch.

### Security
- Never log JWT secrets, passwords, or AWS keys.
- Never expose sensitive env vars in responses or error messages.
- Validate input at boundaries only (DTO/controller). Do not re-validate in service layer.
- S3 presigned URLs must expire — never return permanent public URLs by default.

---

## Proof Before Claim

**Never report a task as done without verification.**

| Work type | Required verification |
|---|---|
| api code | `cd api && npm run lint && npm run build && npm test` |
| web code | `cd web && npm run lint && npm run build` |
| schema change | `npx prisma validate && npx prisma migrate dev` |
| auth/guard change | Verify JWT strategy references `jwt.strategy.ts` correctly |
| DTO change | Confirm all required fields have `class-validator` decorators |

If verification fails: fix first, then report.
If environment prevents running: explicitly state "cannot verify because …".

---

## Do Not

- Add features, refactor, or comment on code that was not requested.
- Add a new dependency when standard library or a few lines of code suffice.
- Mock the database in integration tests — use a real connection.
- Create abstractions or utilities used only once.
- Force push to `main`.
- Commit `.env`, secrets, or `node_modules`.
- Create extra README or documentation files unless explicitly asked.
