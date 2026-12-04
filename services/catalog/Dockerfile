# Build context is the repository root so the shared workspace package is visible.
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared-auth/package.json ./packages/shared-auth/
COPY services/catalog/package.json ./services/catalog/
COPY services/order/package.json ./services/order/
COPY services/auth/package.json ./services/auth/

RUN npm ci

COPY packages ./packages
COPY services/catalog ./services/catalog

RUN npm run build --workspace @lc/shared-auth \
 && npm run build --workspace @lc/catalog \
 && npx prisma generate --schema services/catalog/prisma/schema.prisma

FROM node:22-alpine AS production

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/shared-auth/package.json ./packages/shared-auth/
COPY services/catalog/package.json ./services/catalog/
COPY services/order/package.json ./services/order/
COPY services/auth/package.json ./services/auth/

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/packages/shared-auth/dist ./packages/shared-auth/dist
COPY --from=builder /app/services/catalog/dist ./services/catalog/dist
COPY services/catalog/prisma ./services/catalog/prisma

WORKDIR /app/services/catalog

EXPOSE 4001

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
