# Rules
- This is a solo hobby app; prefer low-friction solutions
- Run `pnpm check:fix` before finishing
- Always use exact pinned package versions
- Skip "computer use"/"browser smoke tests" checks and launching the dev server, except to capture PR screenshots.
- Show and accept kcal, macros, and food grams as whole numbers; decimals are insignificant there.
- Display kcal as a distinct energy metric, never grouped on the same row with macros; group macros together in this order: protein, fat, carbs.
- Generated files are exempt and must not be hand-edited.
- Skip adding tests unless user tells you to write them
- Veles has two clients: the web app and the native Android app in `apps/mobile` (Expo). Read https://github.com/Angael/veles/issues/367 and `apps/mobile/README.md` before work on the Android app.

## Commands
- Fresh checkout or worktree: run `pnpm install --frozen-lockfile` first; `pnpm check:fix` fails without `node_modules`.
- Full gate: `pnpm check:fix` (format, lint, CSS lint, typecheck, tests).
- Single web test file: `pnpm --filter @veles/web test -- <path relative to apps/web>`. Vitest is not installed at the root, so root `pnpm exec vitest` fails.
- Typecheck one package: `pnpm --filter <@veles/web|@veles/mobile|@veles/worker|@veles/db|@veles/preview> typecheck`.

## Web and Android parity
- Both clients have the same features and logic. When you add, change, or remove a user-facing feature in one, do the same in the other in the same PR, or say in the PR what is missing and why.
- The layout and wording match, but each client uses its own native patterns. The Android app may have extra phone features, such as widgets, gestures, and the rest timer notification.
- A new or changed server function that the app needs goes to `apps/web/src/pages/mobile-app/appFunctions.ts`. Installed apps are older than the server: keep inputs and results compatible.
- Test Android changes in the local emulator (`apps/mobile/scripts/emulator.sh`). Build APKs locally (`apps/mobile/scripts/build-apk.sh`). Expo cloud builds and emulators in GitHub Actions are the last resort: they are slow and limited.

## CI/CD
- Avoid GitHub Actions and GitHub CI/CD for sensitive prod workflows; this repo is public
- Pushing to `main` makes Dokploy pull, install, and deploy to prod
- Never run Drizzle commands yourself; leave them to the human user. Exception: when the user asks to sync or merge a PR, run the steps below.
- Before push: if both `main` and the branch added migrations (conflict or same number), save the branch SQL, delete the branch's `packages/db/drizzle` SQL and snapshot files, take main's `meta/_journal.json`, and run `pnpm db:generate`. Stop and ask if the new SQL differs in meaning or drizzle-kit prompts. Then run `pnpm db:reset`.
- Before merge to `main`: show the SQL of migrations this branch adds. Stop and ask if any is destructive (`DROP`, `TRUNCATE`, `ALTER ... TYPE`, `NOT NULL` without default, data-deleting `DELETE`/`UPDATE`). Then run `pnpm db:migrate:prod`; do not merge if it fails.
- Worktrees: symlink missing `.env` / `.env.prod` from the main checkout.

## Pull Requests
- Any visible UI change, even one button, needs current screenshots (WebP) in the PR description, and a WebM or animated WebP for motion. Reference local files in the body and upload them with `gh pr edit <PR> --body-file body.md --attach shot.webp`. Don't commit PR media.
- Start each PR description with a `# TL;DR` section.
- When writing PRs, follow ASD-STE100 (Simplified Technical English) and keep it short.

## Database Scripts
- The worker syncs the shared food products (`packages/db/src/seed/food-products.ts`) on every start, so deploys apply them. To remove a seed, move its `seedKey` to `retiredFoodProductSeedKeys`.
- `pnpm db:reset` rebuilds the development database and seeds the development user/account, calorie goal, food logs and weights, and recipes, then runs the worker's food product sync. Diary entries are end-to-end encrypted, so they are not seeded.

## Structure
- There is no root `src/`. Code lives in `apps/web/src`, `apps/mobile/src`, `apps/worker/src`, `apps/preview/src`, and `packages/db/src`; paths in this section are repository-root-relative.
- `apps/web/src/routes` owns URLs, guards, loaders, and tiny adapters. Route implementation belongs in `apps/web/src/pages`.
- `apps/web/src/pages` owns product features. Small features flat; split large features by workflows.
- Keep feature-specific code beside the owning page or workflow. Features shouldn't import other feature's page components.
- `apps/web/src/components/ui` contains reusable controls and primitives. It must not import pages or feature APIs.
- `apps/web/src/components/app` contains only global application composition
- `apps/web/src/lib` contains shared client-safe utilities and capabilities. Prefer a descriptive flat file over a directory containing one file.
- `apps/web/src/server` contains shared server-only infrastructure, no page-specific stuff
- `apps/web/src/server/email` contains email templates
- `apps/web/src/styles` contains global styles, theme
- Dependencies flow `apps/web/src/routes -> apps/web/src/pages -> apps/web/src/components` and shared `apps/web/src/lib` capabilities.
- File conventions:
  - `.api.ts`: For server functions / api routes
  - `.query.ts`: For useMutation and queryOptions
  - `.server.ts`: Other server-only stuff
  - `.client.ts`: Client-only code
  - `.collection.ts`: TanStack DB collection descriptors and their mutation handlers (see the `tanstack-db` skill)
- No barrel files, DTO, re-export files

## Server Functions
- Feature callable server functions use `.middleware([logMiddleware('<name>')])`; session reads and framework-only handlers may omit it.
- If a server function accepts input, use `.validator(arkTypeValidator(...))` with `arktype` and `@tanstack/arktype-adapter`.

## Queries and Mutations
- Consumers use extracted hooks/options rather than duplicating pending state or invalidation wiring.
- For toast notifications after mutation, prefer `useMutation` `meta`.
- For simple static invalidation, prefer `meta.invalidateQueryKey`; use lifecycle callbacks for data-dependent or dynamic keys.

## Navigation
- Every "saved, now leave" navigation uses `replace: true`, so back never reopens a submitted form. Same for in-page view changes (week/day pickers) that shouldn't pile up history.
- Route chrome comes from `staticData`: `layout: 'task'` (sticky back + title, no primary nav), `layout: 'immersive'` (page renders `RouteBackButton` itself), or omitted (section root). Task/immersive routes need `navbar.backFallback`.
- Back goes through `RouteBackButton`: previous in-app history entry first, `navbar.backFallback` otherwise. Don't add ad-hoc Cancel/close links.
- Forms that take effort to fill in use `useUnsavedChangesGuard`; call `markSaved()` right before the post-save navigation.

## UI
- Keep the logged-in dashboard and logged-out home page up to date with cards showcasing all user-facing app features and pages.
- Prefer css modules, prefer syntax `import css from ...`
- In css modules, prefer nested selectors when it keeps related styles together.
- This app uses css reset and theme.css
- Target phones: Samsung Galaxy S20 FE (412 × 914 CSS px) and Galaxy S21+ (384 × 854). Phone layouts must fit 384px wide in both English and Polish.
- Shared responsive breakpoints live in `apps/web/src/styles/breakpoints.css`; use its custom media names instead of repeating raw width queries.
- Respect the css reset first: margins for text blocks, base font inheritance, and default line-height are already normalized there, so only restyle them when a component intentionally needs to diverge.
- All user-facing copy needs both English and Polish translations.
- Avoid decorative eyebrow/kicker UI text that only repeats context without adding clarity.
- Components should not have more than soft cap 200 lines of code, hard cap 300 lines. It's a code smell that file does too much.
- `apps/web/src/routes/**/*.tsx` files should stay small. They can contain up to soft cap ~200, hard cap 300 lines. Beyond that export the feature implementation from `apps/web/src/pages`.
- Storybook (`apps/web/.storybook`, `pnpm storybook`) shows theme tokens and shared components. When you add or change a component in `apps/web/src/components`, add or update the `*.stories.tsx` file beside it.
- Keep demo route code outside reusable `apps/web/src/components`.
- Photo uploads must offer both camera and gallery on phones. Use `usePhotoSource` (`apps/web/src/components/ui/photo-source`) and show both buttons; never render a raw image `<input>` (lint rule `veles-photos/use-photo-source`). One input can't do both: `capture` = camera only, no `capture` = Android gallery-only picker.
- For icons use `lucide-react`, always renaming imports with an `Icon` suffix to avoid naming conflicts.

## Agent MCP
- The MCP server (`apps/web/src/pages/agent`) should cover user-facing features with read and write
- Agents load every listed tool schema into context, also in sessions that never use Veles. Keep the tool count low: one tool per entity with an object or array payload, not one tool per field or per step. Do not add a batch twin of a tool (e.g. `save_weights` next to `save_weight`); a bulk import stays in the app.
- Perform joins and calculations on the server; return readable, nested results so agents do not have to reconstruct relationships from raw table rows. Never make agents list parents, then fetch children and match them by parent id
- When you add, rename, or change a feature or its data, update the MCP in the same change:
  - `apps/web/src/lib/agentAccess.ts`: add the feature and its label.
  - `mcp-read-*.server.ts`: add or update its reader; register it with its field description (units, scaling) in `mcp-resources.server.ts`.
  - `mcp-write-*.server.ts`: add write tools that call the feature's shared `.server.ts` operations and `.validation.ts` types, wrap inputs in `agentInput()` and handlers in `agentWriter(userId, feature)`, and register them in `mcp-server.server.ts` behind the feature's write permission.
  - Run `pnpm mcp:tools` to regenerate `docs/agent-tools.md`.
- Every MCP query must filter by the key owner's `userId`.

## TS
- Avoid `as any`, `as unknown`, and `as never`; if one is necessary, ask the user for approval.
- Medium to longer functions that contain logic should have a tl;dr short JSDoc that explains what they do and why they are needed.
- In browser use `TypedFormData` instead of reading `FormData` values.
