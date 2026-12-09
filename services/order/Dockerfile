# Build context is the repository root so the shared workspace package is visible.
# Stage 1
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared-auth/package.json ./packages/shared-auth/
COPY services/catalog/package.json ./services/catalog/
COPY services/order/package.json ./services/order/
COPY services/auth/package.json ./services/auth/
COPY services/gateway/package.json ./services/gateway/

RUN npm ci

COPY packages ./packages
COPY services/order ./services/order

# The Prisma client must exist before compiling: prisma.service.ts imports it.
RUN npx prisma generate --schema services/order/prisma/schema.prisma \
 && npm run build --workspace @lc/shared-auth \
 && npm run build --workspace @lc/order

# Stage 2
FROM node:22-alpine AS production

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/shared-auth/package.json ./packages/shared-auth/
COPY services/catalog/package.json ./services/catalog/
COPY services/order/package.json ./services/order/
COPY services/auth/package.json ./services/auth/
COPY services/gateway/package.json ./services/gateway/

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/packages/shared-auth/dist ./packages/shared-auth/dist
COPY --from=builder /app/services/order/dist ./services/order/dist
COPY services/order/prisma ./services/order/prisma

WORKDIR /app/services/order

EXPOSE 4002

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
