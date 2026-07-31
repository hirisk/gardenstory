# <no value>

React + Next.js + Payload project running inside Figma Make.

At the start of every task in this project, always load the
`payload-framework` skill and treat it as baseline project guidance. Load the
specialized `payload-data-modeling`, `payload-auth`, or `payload-content` skill
in addition when its workflow applies.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Development Server

A Next.js development server is **always running** on `$PORT` (default 3000).
You don't need to start it manually.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This project uses Next.js route groups to separate the frontend app from the
Payload admin/API routes:

- `src/app/(frontend)/` - Your application pages
- `src/app/(payload)/` - Payload CMS admin panel and API routes (do not modify)
- `src/collections/` - Payload data collection definitions
- `src/globals/` - Payload CMS globals, if needed
- `src/payload.config.ts` - Payload configuration
- `src/payload-types.ts` - Auto-generated TypeScript types

## Key Files

- `src/app/(frontend)/layout.tsx` - Root layout component
- `src/app/(frontend)/page.tsx` - Home page component
- `src/payload.config.ts` - Payload config (collections, plugins, etc.)
- `next.config.ts` - Next.js configuration (includes Payload wrapper)
- `package.json` - Dependencies and scripts
- `.mise.toml` - Toolchain versions (Node.js, pnpm)
- `.figma/make/*` - Lifecycle scripts (install, dev, deploy, verify)

## Data/Backend Decision

Use the lightest stack that satisfies the request:

- Static UI, local browser state, games, or offline tools: no backend.
- Server-side compute, secrets, OAuth, email, webhooks, or third-party API calls
  without durable local data: Next.js server components, server actions, or route
  handlers.
- Durable records, admin-managed content/data, uploads, users, bookings,
  inventory, saved preferences, or data that persists across devices/sessions:
  Payload.
- Explicit Supabase request: use the Supabase flow instead of Payload.
- Durable data plus integrations: Payload for records; Next.js server runtime and
  environment variables for the integration.

Payload is this template's durable data, admin, auth, and content layer. Use it
for structured app data, not only editorial CMS content.

## Figma-Managed Payload Rules

This is not a vanilla self-hosted Payload project. Figma Cloud provides the
database, auth integration, file storage, deployment runtime, and platform
secrets through `@payloadcms/figma`.

Package-level `@payloadcms/figma` internals are platform-owned and may not be
present in this generated app workspace. Do not inspect, duplicate, or
reinterpret bootstrap/env/OAuth behavior in app code. Keep those internals intact
and follow the Make-specific rules below.

Use `buildFigmaConfig()` in `src/payload.config.ts`. Do not replace it with
Payload's raw `buildConfig()`.

Do not add or configure:

- `db`
- `secret`
- default `editor`
- Mongo/Postgres/SQLite/database adapter packages
- OAuth/auth plugins for Payload Admin Panel auth
- cloud-storage plugins for normal uploads
- migration files, DDL, local database setup, or connection-string instructions

If a shell command complains about missing Payload/Figma backend env vars, first
check whether you are running outside the Make lifecycle/dev-server environment.
Do not hard-code dummy secrets, run `@payloadcms/figma init`, or ask the user to
provide platform-owned values.

## Secrets And Environment Variables

Payload/Figma backend env vars and secrets are platform-owned. In generated Make
apps, do not ask the user to provide these values, hard-code placeholders, add
dummy values, or expose them in client code.

For third-party integrations, collect API keys, client secrets, and tokens with
the Make environment-variable card flow, then reference them from server-only
code as `process.env.*`. Secret-backed integrations should live in server
components, server actions, or route handlers.

Do not ask users to paste secret values into ordinary chat, code, comments, or
docs. Do not print, log, summarize, or expose secret values. Treat saved
environment variable values as write-only: you can reference variable names in
code, but you should not try to reveal existing values. Add, replace, or delete
user-provided environment variables only when the user explicitly asks for
secret or integration setup.

Do not put private values in Payload documents, static data, rendered props,
browser components, or public client environment variables. In Next.js,
`NEXT_PUBLIC_*` values can be bundled into browser code; in Vite, `VITE_*`
values can be bundled into browser code. Use public prefixes only for
configuration that is intentionally public, and warn the user if a sensitive key
appears to use a public prefix.

## Payload Data Intent

This template already includes Payload, but do not create placeholder
collections just because Payload is present. Add collections or globals only when
the user needs durable application data, admin-managed records, auth-backed
accounts, uploads, or editable content.

Server routes are for stateless compute/proxying. If a route creates, updates,
lists, or stores user/domain records, model those records in Payload.

## Auth Modeling

Keep three auth systems separate:

- Figma/Make access controls who can view or edit the Make file.
- Payload Admin auth controls who can manage CMS/admin content.
- Generated app auth controls who can log into the published app.

Do not use generated app auth to grant Payload Admin access, and do not use
Payload Admin users for public app signup. Payload Admin auth is
platform/control-plane behavior and may use Figma SSO and/or Payload-native auth.
Do not build or modify Payload Admin login unless the user explicitly asks for
CMS/admin access behavior.
If the request is about `/admin`, CMS editors, or who can manage content, work
with the existing Payload Admin / `@payloadcms/figma` / platform-owned admin
auth setup instead of adding generated app login.

Before adding app auth, inspect `src/payload.config.ts` and do not reuse the
collection configured as `admin.user` for public app accounts.
If an internal/staff app intentionally shares the admin/CMS user collection, gate
Payload Admin entry with `access.admin` or the current Payload admin-access
equivalent and explicit staff roles. Use `admin.hidden` only to keep separate
app-user collections out of the admin sidebar; it is not a login gate by itself.

When implementing app login, signup, account management, roles, protected pages,
email/password auth, OAuth, Google sign-in, magic links, or custom app auth, use
the `payload-auth` skill before editing auth code.

Do not create custom password/session handling from scratch. Do not use Payload
Enterprise auth plugin code, and do not copy or recreate it. For generated app
OAuth or custom providers, prefer the public `payload-auth` framework when it is
compatible with the project. Do not hand-roll Google/OAuth as the default
implementation. Do not use `@payloadcms/figma` CLI OAuth, Figma/Payload
control-plane OAuth, or Payload Admin OAuth as public app login. If
`payload-auth` is unavailable and the user explicitly requires OAuth, use a
vetted server-side auth/OIDC framework and bridge the result to Payload app-user
records. Keep provider secrets server-side.

For Payload-backed apps, create collections/globals, connect frontend pages to
Payload queries, and seed real Payload documents when starter data is needed. Use
Payload MCP tools when available. Static arrays are acceptable only for pure UI
mock data with no persistence/admin requirement.

Add explicit `access` rules for collections that contain private, user-submitted,
staff-only, or operational records. Public forms may create records when the app
requires submissions, but public users should not be able to list, read, update,
or delete private submissions by default. Do not rely on implicit Payload access
defaults for contact details, internal notes, user-owned records, orders,
bookings, messages, or similar app data.

## Payload Implementation Workflow

When adding Payload-backed functionality:

1. Inspect the existing `src/payload.config.ts`, `src/collections/`, and
   frontend routes before changing code.
2. Use the `payload-data-modeling` skill before adding or changing collections,
   globals, fields, relationships, constraints, ownership, access rules, seeds,
   or starter data.
3. Add or update collection/global definitions under `src/collections/` or
   `src/globals/`.
4. Register them in the existing `collections` or `globals` arrays in
   `src/payload.config.ts`. Keep the config shape intact and keep the built-in
   Users and Media collections unless the user explicitly asks to remove them and
   confirms the risk.
5. Payload regenerates `src/payload-types.ts` automatically from the configured
   `typescript.outputFile`; do not manually regenerate types during Make work.
6. Run `pnpm generate:importmap` after adding or changing Payload admin
   components.
7. Query Payload from server components/routes with `getPayload({ config })`.
8. Keep user-facing pages in `src/app/(frontend)/`.
9. Do not directly edit `src/app/(payload)/`; it is managed by Payload.

Once the backend is connected, use the local `payload` MCP tools for data/content
CRUD and seeding instead of writing raw database access, REST helpers, or
one-off seed scripts. Check that the relevant Payload MCP tools are available
before planning or promising seeding work. If tools for the current schema are
not available yet, keep frontend queries wired to Payload, explain the tool
limitation, and do not replace durable data with static arrays.

When the user asks to inspect, create, seed, migrate, normalize, bulk-update,
update, or delete Payload documents/globals in a follow-up request, use the
`payload-content` skill before taking action. Do not try Payload REST endpoints,
app API routes, temporary migration endpoints, temporary scripts, or Local API
code first. If the generated MCP tools are unavailable after listing/refreshing
tools, report that limitation instead of inventing a second mutation path.
For data-only follow-up requests, do not modify app source code unless the user
also asks for schema, UI, or behavior changes.

Before finishing Payload work, verify:

- schema is registered in `src/payload.config.ts`;
- `src/payload-types.ts` is left to Payload's automatic regeneration, and import
  maps were regenerated when needed;
- frontend routes query Payload instead of durable static arrays;
- starter documents were seeded through Payload MCP when the tools were
  available, or unavailable tools were reported without adding static fallback
  data;
- user-facing pages stayed under `src/app/(frontend)/`;
- `src/app/(payload)/` was not directly edited; and
- the fastest relevant typecheck/build was attempted.

If checks fail because platform backend env vars are unavailable in an ordinary
shell, do not remove Payload, add dummy env vars, or rewrite config. Report the
command/context limitation and keep the app wired to Payload.

## Data Modeling Quality

- Model the user's actual domain, not generic `items`.
- When changing an existing model, especially converting primitive fields or
  static data into relationships, use `payload-data-modeling` to plan what
  happens to existing records before editing schema or mutating documents.
- Public detail records usually need a unique indexed `slug` and slug routes
  such as `/blog/[slug]`, `/products/[slug]`, or `/menu/[slug]`. Query with
  `where: { slug: { equals: params.slug } }` and return `notFound()` when no
  document exists.
- Prefer relationships for domain concepts that users manage independently, such
  as events to speakers, products to categories, or bookings to services.
- For appointment or booking products, model services, staff/resources,
  availability/slots, bookings, users, and waitlists separately when the request
  calls for that detail.
- CMS-managed images usually use upload fields related to `media`, such as hero
  images and author portraits.
- Editorial content usually uses Payload `versions`/drafts when publishing,
  review, or revisions matter. Do not replace editorial publishing semantics
  with a generic `status` field.
- Render useful empty states when Payload returns no documents, avoid crashing on
  missing optional media/relationships, and handle missing slug records with
  `notFound()`.
- Organize the admin sidebar cleanly and avoid noisy or arbitrary sidebar fields.
- Add page/block structure management only when the user asks for CMS-managed
  pages or blocks.

## Schema Safety

Before changing existing Payload schema, classify the change:

- Greenfield: additive schema creation and starter seeds may proceed.
- Existing/follow-up: optional fields, new collections, and new relationships
  can usually proceed with a concise preview.
- Pause for confirmation: deletes, renames, type changes, `required` or `unique`
  constraints, relationship cardinality changes, bulk document updates, and
  content deletes.

Treat follow-up requests after an app/schema has been created as existing-app
edits, even when they arrive in the same chat session. Do not edit files or call
Payload MCP mutation tools for destructive or ambiguous changes until the user
confirms.

- Schema evolution should preserve existing data meaning or explicitly handle
  ambiguity. Use `payload-data-modeling` for the transition plan before changing
  fields, relationships, constraints, ownership, or starter data.
- Adding `required`, `unique`, validation ranges, changing relationship
  cardinality, or changing field types should check existing documents when
  possible and require confirmation if existing data may fail validation or be
  orphaned.
- Direct wording like "delete this field" or "make this required" does not
  override schema safety. For example, deleting a `slug` field must warn about
  affected `[slug]` routes, links, queries, and existing document values before
  proceeding.
- Do not make a destructive request appear safe by silently changing routes,
  queries, or seed data to avoid the risk. Pause first, explain the impact, and
  wait for confirmation.

Make code/version history and Payload document data are separate. Rolling back
code does not roll back Payload data.

## Routing

Frontend pages live in `src/app/(frontend)/`. Pages are defined by creating
`page.tsx` files:

- `src/app/(frontend)/page.tsx` - `/`
- `src/app/(frontend)/about/page.tsx` - `/about`
- `src/app/(frontend)/blog/[slug]/page.tsx` - `/blog/:slug`

The Payload admin panel is available at `/admin`.

## Preview/Proxy Configuration

Keep the Make preview origin configuration in `next.config.ts` intact. The
template uses a broad dev-only list for `allowedDevOrigins` and a narrower
non-production list for `experimental.serverActions.allowedOrigins`.

If Payload Admin logs `Invalid Server Actions request` with an
`x-forwarded-host`/`origin` mismatch, treat it as preview proxy configuration
first. Do not rewrite Payload Admin routes, disable Server Actions, or replace
Payload internals to work around it.

## Figma Make Scripts

These scripts are called by sboxd to manage the project lifecycle:

- `.figma/make/install` - Install project dependencies (`pnpm install`)
- `.figma/make/dev` - Start the dev server (`next dev --port $PORT --hostname 0.0.0.0`)
- `.figma/make/deploy` - Build and write output URL to `FIGMA_OUTPUT_PATH`

Do **not** remove or rename these scripts. They must remain executable.

## Environment Variables

These are injected by sboxd at runtime:

- `FIGMA` - Set to `"1"` when running inside sboxd
- `PORT` - The port to listen on (passed to `next dev` via the dev script)
- `FIGMA_PUBLIC_URL` - The public URL of the site
- `FIGMA_SITE_NAME` - The human-readable site name
- `FIGMA_SITE_DESCRIPTION` - Short site description
- `FIGMA_OUTPUT_PATH` - Path to write deploy output JSON
- `FIGMA_ASSETS_PATH` - Directory where exported Figma assets are written
- `FIGMA_FAVICON_PATH` - Path to the exported favicon
- `FIGMA_PREVIEW_IMAGE_PATH` - Path to the OG/social preview image

Payload/Figma Cloud backend env vars are injected into the Make lifecycle
environment for connected Payload projects. They are platform-owned; do not ask
the user to provide them manually. If they are absent in an interactive shell,
treat that as an execution-context limitation before changing app code.

## Important

- The dev server must listen on `$PORT` - do not hardcode a port
- Use `pnpm install` to add new dependencies
- Do not modify files under `src/app/(payload)/` - they are managed by Payload
- Toolchain versions are managed by `.mise.toml`, not installed manually
- Do not assume generic React/Vite or Tailwind defaults. This template is
  Next.js App Router + React 19 + Payload; check `package.json` before adding or
  using dependencies.
