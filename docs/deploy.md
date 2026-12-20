# Deploying Chill Hub for a closed beta

## Render Free with manual approval

Create a `cbt` branch in the existing Neon project. Use an empty database on that branch so Prisma can apply the full migration history. A schema-only copy can contain the tables without the migration records, so create a fresh database on the branch before running the commands below. Use that database's pooled URL for `DATABASE_URL` and direct URL for `DIRECT_URL`.

Create a **Free Node Web Service** in Render, select the CBT branch from GitHub, and leave Root Directory blank.

| Setting | Value |
|---|---|
| Build command | `npm ci --include=dev && npm run api:build` |
| Start command | `npm run db:deploy -w @chill-hub/api && npm run start -w @chill-hub/api` |
| Health check | `/api/v1/health` |
| Auto-deploy | Off |

Set `NODE_VERSION=22`, `NODE_ENV=production`, `DEV_AUTH=false`, `AUTH_RATE_LIMIT=true`, `JOBS_ENABLED=true`, and `CBT_SIGNUP_MODE=manual_approval`. Add both Neon URLs, a fresh `BETTER_AUTH_SECRET`, the Render HTTPS origin in `BETTER_AUTH_URL`, and the web admin origin in `CORS_ORIGINS`. Render provides `PORT`. Leave `RESEND_API_KEY` and `MAIL_FROM` unset in manual mode.

After the health route confirms the database is reachable, run `npm run db:seed` and `npm run admin:create` locally with the CBT database URLs set in that terminal. Set a club join code in the web admin UI. Sign-up stays closed until the code is set. Students use an email address as their login name, and admins verify eligibility against the club roster. Students check the app for their decision. Email verification, email delivery and self-service password reset are unavailable in manual mode.

Set `EXPO_PUBLIC_API_URL` to the Render HTTPS URL followed by `/api/v1` when building the web and Android clients. Verify the entire sign-up and approval flow before sending the join code.

## Self-managed server

Untested end to end: the Docker files were written without a Docker install to try them on. Do a dry run on a throwaway server first.

## What you need

| Item | Notes |
|---|---|
| A small Linux server (about $2 to $5 a month) | Docker and the Compose plugin installed |
| A domain name | Two names: one for the API (`api.example.com`) and one for the website (`app.example.com`) |
| Neon Postgres | Use the `main` branch, not `dev` or `test` |
| Resend account | A verified sending domain. Without it, email codes cannot reach anyone |
| Expo account | For the Android build (EAS) and push notifications |

## API on the server

1. Point the API domain's DNS at the server.
2. Copy `apps/api/.env.production.example` to `apps/api/.env.production` and fill it in. `NODE_ENV=production` is required: the server refuses to start without it, or with `DEV_AUTH`, the built-in secret or missing email settings.
3. From `deploy/`, run the following. The container applies new database migrations each time it starts.

```bash
API_DOMAIN=api.example.com docker compose --env-file ../apps/api/.env.production up -d --build
```

4. Check `https://api.example.com/api/v1/health`.
5. Create the first admin on the server: `docker compose exec api npx tsx prisma/create-admin.ts`. Seed the games with `docker compose exec api npx tsx prisma/seed.ts`.

## Website

`npx expo export --platform web` in `apps/mobile`, with `EXPO_PUBLIC_API_URL=https://api.example.com/api/v1` set, then upload `dist/` to any static host (Cloudflare Pages, Netlify). Put that site's address in `CORS_ORIGINS` on the server.

## Android build for testers

1. Set the real `EXPO_PUBLIC_API_URL` in the `preview` profile of `apps/mobile/eas.json`.
2. `npx eas build --profile preview --platform android` gives an APK link to share with testers.
3. Push notifications need the Firebase file: see [push-setup.md](mobile/push-setup.md). Try them on a real phone before the beta.

## Before inviting anyone

- Set a club join code on the admin page.
- Read the Terms and Privacy Policy in the app and have the club and the college's IT or data-protection office agree to them (spec open question 4).
- Put the test database and production database on different Neon branches. The tests wipe their database.
