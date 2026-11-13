# Changelog

All notable changes to Chill Hub. Each entry belongs to an increment and step from the [development plan](docs/development-plan.md).

## [Unreleased]: MVP-1

### Knowledge sharing, part 1: guides and news (2026-11-13)

- New **Knowledge** tab with Guides and News. Search by keyword, filter by game, and order by newest or most upvoted (KNO-05).
- Any approved player can write a guide, optionally tagged with a game. News is published by admins, organizers and moderators (KNO-01, KNO-04).
- Text is written in Markdown with a Preview: headings, lists, bold, italic, inline code and links. It is drawn as plain text components, never as HTML. No images yet; they wait for file storage.
- Upvotes: one per person, can be taken back, not on your own post (KNO-03).
- Authors edit and delete their own posts. Moderators and admins can hide a post, which leaves it visible only to its author and the staff, or delete it (KNO-06).
- Students waiting for approval and suspended users can read but not write or upvote (ACC-06, MOD-06).
- New `/posts` endpoints, tables `posts` and `post_votes` (migration `20261113171127_knowledge_posts`), and 9 new tests.
- Not in this part: Q&A, comments, images, news on Home, and reporting a post.

### Pixel Specimen restyle (2026-11-13)

- Replaces the liquid glass look. Flat colours only: near-black or light grey ground, off-white or black text, and one violet for the main action, live lobbies, seats and codes. No gradients, glow, blur, shadows or rounded corners. Cyan is gone.
- Jersey 10, a pixel font, for headings and big numbers; Inter stays for reading and JetBrains Mono for lobby codes. Space Grotesk, Chakra Petch and Barlow are removed.
- Lobbies are rows with a dithered game tile and a large seat count. Empty pages get a headline and the next step. Log out moved to the Profile tab.
- Phones get a labelled bottom bar. A desktop browser gets a side rail, a two-column lobby list, and lobby details beside the chat.
- Motion moves in steps: seats switch on one by one and the lobby code resolves. The fade-in entrances, glow backdrop and cut-corner panel are removed.
- The rating screen and the "How was your team?" prompt (step 3e) use the new look, and lobby rows show the host's thumbs-up count.
- Image generation prompts for the logo, game art, empty states and heroes: [docs/design/image-prompts.md](docs/design/image-prompts.md).

### Liquid glass restyle (2026-11-12)

- New look from the Stitch design handover: soft violet and cyan light behind every screen, see-through glass cards, buttons, chips, banners and inputs, and a floating glass tab bar with the current tab in a bright pill. Space Grotesk headings, Inter text, JetBrains Mono lobby codes.
- Electric violet (#a855f7) for actions and tactical cyan (#00f0ff) for lobby codes and live dots. A few handover colours were lightened so text passes WCAG AA. Light mode has matching colours and still follows the phone.
- The lobby code sits in a violet glass panel with the cut corner; the lobby page's Details and Chat switch is a glass segmented control.
- Phones get the see-through fill without blur, except the tab bar (`expo-blur`), to keep older Android phones smooth. The website also blurs cards.

### Launch blockers: beta basics (2026-11-12)

- **Admin: People and Lobbies** (web, admins): search people and suspend them for 7 days, ban, or reinstate them; list open lobbies and remove one. Lobby codes stay hidden from staff. New `GET /lobbies/moderation` for admins and moderators (ACC-09, ADM-03).
- **Terms and Privacy Policy** (drafts): sign-up needs a tick, the accepted version is saved on the account (`terms_version`, migration `20261112120000_terms_consent`), and the Profile tab links to both pages and to Delete my account (ACC-10, NFR-08). The club and college still need to review the wording.
- **Deployment files**: `Dockerfile`, `deploy/` (Compose and Caddy for HTTPS), `.env.production.example`, an EAS `preview` APK profile, a GitHub CI workflow and a runbook in [docs/deploy.md](docs/deploy.md). None of this has been run yet.

### Launch blockers: safe production defaults (2026-11-12)

- `NODE_ENV` is now required and has no default, so a server that forgets it refuses to start instead of running with the `x-dev-user-id` impersonation header, the built-in secret and console-printed email codes. `.env.example` sets it, and new tests cover the production checks (review H1).
- The website now keeps the same bearer token as the app, in `localStorage`, and sends no cookies. Cookies would not survive the website and API sitting on different sites, and with no cookies there is nothing for cross-site request forgery to use (review H2, M11). Log in again after updating.
- Release builds of the app require `EXPO_PUBLIC_API_URL` to be an `https://` address and stop with a clear message otherwise, instead of falling back to localhost (review H3).
### Step 3e: Post-match ratings (2026-11-07)

- New **Rate your team** screen: give each teammate from an ended lobby a thumbs-up or mark a no-show. It opens from the "How was your team?" notification (inbox or push) and from a card on the closed lobby's page. Ratings stay anonymous (REP-01 to REP-03).
- A rating can be changed for 24 hours, then locks. New ratings are taken for 7 days after the lobby ends (`lobby_chat_retention_days`). Spec v1.1.
- `GET /lobbies/:id/ratings` returns the teammates who were there when the lobby ended, with my rating of each. Lobby responses now include the host's thumbs-up total (`host.good`), shown on lobby cards and the lobby page (REP-02).
- Rating notifications carry `rate` in their data so the app opens the rating screen. Flagging frequent no-shows to moderators (REP-04) waits for the moderation queue.

### Sign-up rework: no college email (2026-11-06)

- Any email address can sign up (ACC-02). `allowed_email_domains` is now optional and empty by default; migration `20261106120000_open_email_domain` clears the old `yourcollege.edu` placeholder.
- Sign-up step 1 asks for the student ID number first, written like `22/29484`, then the club join code (if one is set), name, email and password. Step 3 only asks for the main game. A taken ID is reported at once; an unverified sign-up releases its ID after 10 minutes (ACC-01, 12, 13).
- New setting `signup_join_code`, hidden from the public (`GET /settings/public` only says whether one is needed). Admins change it in a card on the `/admin` page.
- A student waiting for approval can look around: the API lets them read everything but never shows them lobby codes, and the app shows Home and Lobbies with a "waiting" card. They can't create, join or change anything until an admin approves them. The old waiting screen is gone (ACC-06). Spec v1.0.
- The student ID number can still be corrected after a rejection. The ID list check (ACC-14) waits until the club has the data.
- Tests updated, with new ones for the ID format, join code, duplicate IDs, and waiting students.

### Step 3d: Real-time notifications (2026-10-31)

- Socket.IO: lobby list, lobby page, chat and the unread count update live, replacing the timed refreshes. Events only signal what changed (NFR-02, NFR-06).
- Inbox with unread badge and mark all read, and notification settings with Push, Email and In-app switches (NOT-03, NOT-04).
- Delivery by push (through Expo) and email, according to preferences (NOT-01). Android push needs a development build: see [the setup guide](docs/mobile/push-setup.md).
- Lobby expiry, start reminders and chat clean-up, on a timer that sleeps until the next job is due (LOB-09, 11, 12). Spec v0.9.
- Migration `20261031120000_notification_delivery`. Chat no longer creates inbox items.

### Staff accounts and lobbies (2026-10-30)

- Moderators and admins can't find, create, join or chat in lobbies, even with the player role. The API refuses them, and the app hides the Lobbies and Create tabs and My lobbies. Spec v0.8.
- Being given either role takes the person out of their active lobbies, closes any they host, and cancels their pending requests.
- `admin:create` and the demo admin no longer get the player role. Admins can still delete a lobby for moderation.

### Step 3c: Lobby screens (2026-10-30)

- Browse with game chips and filters (mode, rank, role, voice, start time, type), 3-step create, and edit (LOB-01, 02, 03, 06, 07).
- Lobby page: code with copy, members, take a slot, request to join and cancel, leave, host accept, decline, remove and close, and chat that refreshes every few seconds (LOB-04, 05, 10, 11).
- Home shows "My lobbies"; Lobbies and Create join the bottom tabs.
- Spec v0.7: lobbies can be scheduled up to 24 hours ahead, not 14 days. The API enforces it.
- API: `voiceChat` browse filter, `viewer.joinRequestId` on lobbies, and `max_active_lobbies_per_player` is now a public setting.

### Step 3b: Profile editing (2026-10-30)

- Bottom tabs for approved players, and a required display name screen at the first login after approval.
- My profile: details, games with ranks and roles, and reputation. Edit profile: display name, bio, department, year, and adding, editing and removing games (PRO-01, PRO-03).
- `/players/:id`: another player's public profile, without email, real name or student ID (PRO-04).
- Avatars show initials until file storage is set up.

### Step 3a, Part 3: Admin approval queue (2026-10-30)

- `/admin` on the website, for admins only: pending, approved and rejected tabs, applicant details, approve, and reject with a required reason (ready-made reasons included). Stacks into one column on narrow screens (ACC-04, ADM-02).
- Admins get a "Sign-up approvals" button on the home page.

### Step 3a, Part 2: Expo app (2026-10-30)

- `apps/mobile`: Expo SDK 58 app and website with Expo Router and NativeWind (colours from the wireframes).
- Screens: welcome, 3-step sign-up, email code with resend, log in, forgot and reset password, waiting for approval, rejected with re-apply, and a placeholder home.
- Each account status only reaches its own screens (ACC-06). The website uses the session cookie; the app keeps a bearer token in secure storage.
- `passwordSchema` added to `@chill-hub/shared`, which now always loads from its build output.

### Step 3a, Part 1: Authentication API (2026-10-30)

- Better Auth at `/api/v1/auth`: sign-up with college-domain check, 6-digit email codes, login, logout and password reset, with login rate limiting (ACC-01, 02, 07; NFR-09).
- Real sessions replace the temporary header: cookie on web, bearer token in the app, 30 days. `x-dev-user-id` remains for development and tests only.
- `PUT /me/sign-up-details`: sign-up step 3 and re-applying after a rejection. An approval request now needs a student ID number and an in-game ID.
- Approval decisions are emailed (ACC-05). Emails print to the console in development and use Resend in production.
- `npm run admin:create` creates the first admin.
- Migration `20261030120000_nullable_student_id`: `users.student_id_number` is empty until sign-up step 3.
- The API refuses to start in production without an auth secret, public URL and Resend settings. 74 end-to-end tests. Decisions in [ADR 0004](docs/decisions/0004-authentication.md).

### Step 2: Basic CRUD APIs (2026-10-28)

- `packages/shared` (`@chill-hub/shared`): Zod 4 schemas, enums, settings defaults and API types, for both the API and the future Expo app.
- `apps/api`: NestJS 12 API under `/api/v1` with 64 endpoints: health, settings, my account, approvals, users, profiles, in-game accounts, games catalogue (ranks, roles, modes), lobbies, members, join requests, chat, ratings and reputation, notifications, preferences and push tokens.
- Core rules enforced: private lobby codes only for host and members (NFR-06), lobby code required, capacity and rank checks, active-lobby limit per player (LOB-13), full/open status, host-only edits, close → chat read-only and rating requests, rating window, college email domains, approval → player role, notification preferences.
- Temporary dev authentication via the `x-dev-user-id` header (`DEV_AUTH=true`, refused in production), with account-status and role rules (ACC-06, MOD-06).
- Consistent JSON errors; database errors mapped to 404/409/400; cursor pagination for lists.
- Swagger UI at `/api/v1/docs`, generated from the shared Zod schemas.
- 51 end-to-end tests (Jest + supertest) against a real PostgreSQL; refuses to run against the dev database.
- Dev-only demo seed (`npm run db:seed:demo`): an admin, three players, a public and a private lobby.
- Setting renamed: `max_active_lobbies_per_host` → `max_active_lobbies_per_player` (seed removes the old key).
- Prisma client generated as CommonJS; TypeScript 6.0. Docs: [API guide](docs/api/README.md), [ADR 0003](docs/decisions/0003-api-conventions.md).

### Step 1: Database (2026-10-24)

- Monorepo set up with npm workspaces; API package `@chill-hub/api` in `apps/api`.
- Prisma 7.10.1 with the `pg` driver adapter; `prisma.config.ts` reads `DIRECT_URL` for migrations.
- MVP-1 schema: 23 tables and 11 enums covering accounts and approval, profiles, games catalogue, lobbies, chat, ratings, notifications and settings.
- First migration `20261024120000_mvp1_init`, including hand-written CHECK constraints.
- Seed script for the games catalogue (5 games) and default settings.
- Documentation: database design, development plan, decision records 0001 and 0002.
- Applied to the Neon `dev` branch (PostgreSQL 18, Singapore) and seeded. Verified: seed is repeatable, and `prisma migrate diff` shows no drift between the database and the schema.
- Connection strings use `sslmode=verify-full`.
