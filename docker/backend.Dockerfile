# ---- Build stage ----
FROM node:20-alpine AS builder
WORKDIR /app

# Install root + workspace manifests first for better layer caching
COPY package.json package-lock.json* ./
COPY prisma ./prisma
COPY packages/shared-types/package.json ./packages/shared-types/
COPY apps/backend/package.json ./apps/backend/

RUN npm install

# Copy sources and build
COPY packages/shared-types ./packages/shared-types
COPY apps/backend ./apps/backend
RUN npx prisma generate --schema prisma/schema.prisma
RUN npm run build -w packages/shared-types
RUN npm run build -w apps/backend

# ---- Runtime stage ----
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/package.json ./apps/backend/
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/prisma ./prisma
COPY docker/entrypoint.sh ./entrypoint.sh
RUN chmod +x ./entrypoint.sh

EXPOSE 4000
ENTRYPOINT ["./entrypoint.sh"]
