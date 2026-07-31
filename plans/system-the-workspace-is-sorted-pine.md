# Garden Seasons Video Player

## Context

The user wants a custom video playlist player to watch how their garden changes
from **2022 to 2026** and across seasons within each year. The core interaction
is a **timeline segmented into seasons** — 5 years × 4 seasons (winter, spring,
summer, fall) = 20 segments. A segment is **clickable only if a video exists**
for that year+season; clicking it plays the video. When a video finishes it
**loops**. The user will upload the actual video files themselves (via the
Payload admin at `/admin`).

Decisions confirmed with the user:
- Playback: selected video **loops**; no auto-advance between seasons.
- Per-entry data is **minimal** — just the video, labeled by year + season.

This is durable, admin-managed data (uploaded video files that persist across
sessions), so it belongs in **Payload**, per the project's data/backend rules.

## Aesthetic stance

**Archival** (botanical-catalog / museum-plate feel): numbered seasons, a serif
display face paired with a mono label face, textured neutral ground, reverent
composition, hairline rules. Restrained accent color drawn from foliage (a muted
botanical green) used only for the active/selected segment and focus states.

## Data model

Add one collection: **`GardenClips`** (`src/collections/GardenClips.ts`).

Make the clip itself an **upload collection** (`upload: { mimeTypes: ['video/*'] }`)
so the video file and its year/season labels live in one record — simplest fit
for the "minimal" requirement, no separate media relationship needed.

Fields:
- `year` — `select`, options `'2022' | '2023' | '2024' | '2025' | '2026'`, required.
- `season` — `select` (radio), options `winter | spring | summer | fall`, required.
- (Payload auto-provides `url`, `filename`, `mimeType`, `filesize`, `createdAt`.)

Config:
- `access: { read: () => true }` — videos are public to view.
- `admin.useAsTitle` — a small virtual/`admin.components` isn't needed; set
  `admin.useAsTitle: 'filename'` (simple) and add a `admin.defaultColumns` of
  `['year', 'season', 'filename']` so the admin list reads clearly.
- Keep the built-in `Users` and `Media` collections untouched.
- Note: Payload can't trivially enforce a compound-unique (year+season). We rely
  on convention; the frontend picks the **most recent** clip per slot if
  duplicates exist (dedupe by `createdAt`).

Register `GardenClips` in the `collections` array of `src/payload.config.ts`
alongside `Users` and `Media`. Do not touch `db`, `secret`, `editor`, or the
`figma`/`buildFigmaConfig` wiring. Payload regenerates `src/payload-types.ts`
automatically.

## Frontend

Styling approach: the project uses **plain CSS** (no Tailwind) via
`src/app/(frontend)/styles.css`. Extend that file with the archival tokens and
component styles (CSS custom properties for palette/fonts). Wire fonts through
the `fonts-wiring` skill into the CSS the frontend layout imports (`styles.css`),
using an archival serif display + a mono label face (chosen via `figma fonts
list` / `figma fonts resolve`, avoiding the overused-defaults list).

Files:

1. **`src/app/(frontend)/page.tsx`** (server component, rewrite the placeholder)
   - `const payload = await getPayload({ config })`
   - `const clips = await payload.find({ collection: 'garden-clips', limit: 100 })`
   - Reduce clips into a lookup keyed by `` `${year}-${season}` `` (keep newest per
     key). Pass a plain serializable array `{ year, season, url }` to the client
     player component.
   - Render page shell: title/kicker ("A garden, 2022–2026"), the player, and the
     timeline.

2. **`src/app/(frontend)/components/GardenPlayer.tsx`** (`'use client'`)
   - Props: the clips lookup array.
   - State: `selected` (`{year, season}` or null). Default to the first
     available clip in chronological order.
   - Renders a `<video>` element with `loop`, `controls`, `autoPlay`, `muted`
     (muted so autoplay works), `key={url}` so switching reloads the source.
   - Empty state when no clips exist yet: a reverent "No footage yet — upload
     seasons in the admin" placeholder so the page never crashes pre-upload.

3. **`src/app/(frontend)/components/SeasonTimeline.tsx`** (`'use client'` or
   child of the player)
   - Renders 5 year rows (2022–2026); each row has 4 season segments as a
     segmented control.
   - A segment with a video: enabled button, shows active state when selected.
   - A segment without a video: dimmed/disabled, not clickable.
   - Clicking a populated segment calls `onSelect(year, season)`.
   - Accessible: buttons with `aria-pressed`, visible focus ring, disabled state
     conveyed by more than color.

Keep all user-facing files under `src/app/(frontend)/`. Do not edit
`src/app/(payload)/`.

## Seeding / uploads

No seeding by us — the user uploads videos through `/admin` (the `GardenClips`
collection). The UI is built to render whatever exists and to degrade gracefully
to an empty state. After the user uploads, populated segments become clickable
automatically on refresh.

## Verification

1. Typecheck / build the fastest way (`pnpm tsc --noEmit` or the project's
   check) to confirm the new collection + types compile.
2. Confirm the dev server (always running on `$PORT`) renders `/` with the empty
   state and no console errors.
3. Visit `/admin`, confirm the **Garden Clips** collection appears with `year`,
   `season`, and an upload field accepting video.
4. Upload one test video, set year+season, reload `/` — confirm that segment
   becomes clickable, selecting it plays the looping video, and other segments
   stay dimmed.
5. Verify the ~1000px breakpoint: year rows / segments reflow cleanly on narrow
   viewports.

## Notes / constraints

- `pnpm generate:importmap` only needed if custom admin components are added
  (none planned).
- Large video uploads are handled by the platform storage — do not add a
  cloud-storage plugin.
