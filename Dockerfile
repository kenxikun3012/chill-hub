# Chill Hub API. Build from the repository root: docker build -t chill-hub-api .
FROM node:22-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/mobile/package.json apps/mobile/
RUN npm ci --workspace @chill-hub/api --workspace @chill-hub/shared
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @chill-hub/shared && cd apps/api && npx prisma generate && npx nest build

FROM node:22-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
COPY --from=build /app /app
WORKDIR /app/apps/api
EXPOSE 3000
# Apply pending database migrations, then start. NODE_ENV=production switches off every development shortcut.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
