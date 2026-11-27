# Lockd web app — production container.
# Database: PostgreSQL via DATABASE_URL. Uploaded files live in /data/storage: mount a persistent volume at /data
# (Railway: a service volume at /data; docker compose: the lockd-data volume).
#   docker build -t lockd .
#   docker run -p 3000:3000 -v lockd-data:/data --env-file apps/web/.env.production lockd

FROM node:24-bookworm-slim
# openssl: Prisma engines. ca-certificates: HTTPS to RPC / push services.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN corepack enable
WORKDIR /app

# 1. Dependencies for the web app only (skips Hardhat), cached unless manifests change.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile --filter "web..."

# 2. Source + build.
COPY packages/shared packages/shared
COPY apps/web apps/web
ENV NEXT_TELEMETRY_DISABLED=1
# Public values baked into the browser bundle at build time (Railway passes service variables as build args).
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_CLERK_SIGN_IN_URL=/signin
ENV NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY NEXT_PUBLIC_CLERK_SIGN_IN_URL=$NEXT_PUBLIC_CLERK_SIGN_IN_URL
RUN pnpm --filter web exec prisma generate && pnpm --filter web build

ENV NODE_ENV=production \
    PORT=3000 \
    STORAGE_DIR="/data/storage"
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Apply pending migrations, then start.
WORKDIR /app/apps/web
CMD ["sh", "-c", "mkdir -p /data/storage && node_modules/.bin/prisma migrate deploy && exec node_modules/.bin/next start -H 0.0.0.0 -p ${PORT}"]
