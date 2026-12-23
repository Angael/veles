# Food logging from photos

## Context

Logging a packaged product that is not in the catalog is slow. The user must create a product, type the name, the package size, kcal, protein, fat and carbs, then log it. After shopping or a meal with many products, this takes minutes.

Barcode scanning helps only when the product is in our catalog or in Open Food Facts. Many Polish and store-brand products are not.

Goal: the user takes photos of a product and continues to the next one. The app reads the photos and adds the product to the log without more input.

Requirements:

- The user does not wait for the AI. They can scan many products in a row.
- Low cost per product. This is a hobby app, so token use must stay small.
- Products without a label (fruit, bakery items) also work.
- No setup on the server beyond an API key. The worker runs in Docker on Dokploy.

## Options considered

### AI backend

- **Claude Agent SDK.** A full agent loop with tools. Too heavy for "read 2 photos, return JSON". It needs an Anthropic API key and cannot use a ChatGPT/Codex subscription.
- **Codex subscription through a community AI SDK provider.** Uses the owner's ChatGPT login. Rejected: the `codex` CLI must be installed and logged in inside the worker container, the provider is unofficial, and all users would share the owner's Codex quota.
- **Vercel AI SDK with OpenRouter.** Works, but the current version also needs `zod`, for what is a single request.
- **Plain `fetch` to an OpenAI-compatible chat API (chosen).** No new dependencies. OpenRouter, OpenAI, Z.ai and most other providers accept the same request, so a provider change is only a change of env vars.

### Model

The default is `z-ai/glm-5.3-flash` on OpenRouter. It accepts image input and is very cheap. Any vision model that returns JSON can replace it with `AI_MODEL`.

### Review step

- **Always review:** safe, but the user must come back and confirm each product.
- **Confidence gate:** auto-log only when the macros match the kcal.
- **Always auto-log (chosen):** the owner wants no extra steps. Reviewing every field is almost as much work as typing it. A wrong entry can be edited or deleted like any other log.

### Where the work runs

- **In the web server request:** the user waits, and a restart loses the work.
- **In the worker, from a database queue (chosen):** the request only stores the photos. The worker already runs interval jobs, so a polling job is the smallest change. The queue survives restarts.

## Decision

### User flow

1. Log food menu → **Log from photos**, or **Create a new food**. Both open `/calories/foods/new`, which has **Photos** and **Manual** tabs. Photos is the default unless the user already typed a name.
2. The user takes up to 6 photos of anything readable. The phone camera opens directly (`capture="environment"`).
3. The user scans or types a barcode (optional). A known barcode offers the existing product. If the user sends the photos anyway, a dialog asks: use the existing product, add the new one without the barcode, move the barcode to the new one, or replace and delete the old one.
4. On the logging path only (`log=true`), the user types the eaten grams.
5. The page returns to the log at once. A pending row with the user's photo appears and animates. When the AI finishes, the row becomes a normal log entry and the kcal total counts up. If it fails, the row shows the reason, Retry, Enter by hand, and Delete.
6. Without an amount, the row says "Adding product" and ends with a toast.

### Pipeline

1. **Browser:** makes each photo smaller (max 1600 px JPEG) right after it is taken. The upload runs in the background, and mutation state drives the first pending row.
   The camera button opens a camera inside the page with the scanner's saved camera, because Android can kill the browser while the system camera app is in front. Unfinished products (photos, barcode, amount, manual fields) stay in IndexedDB for 24 hours, until the server accepts them or the user discards them. After a restart or a failed upload, a toast leads back to the form (`foodDraftStore.ts`, `FoodDraftNotice.tsx`).
2. **Server (`enqueueFoodPhotoScan`):**
   - The form resolves a taken barcode before it sends, so the server always queues the photos. It checks the daily limit, stores the photos in R2 (max 1600 px WebP), and inserts a `food_photo_scan` row with status `pending`.
3. **Worker (`food-photo-scan.ts`, every 2 s):**
   - Locks the oldest `pending` scan (`FOR UPDATE SKIP LOCKED`) and sets it to `processing`.
   - Sends all photos in one chat request. The model returns the name, unit, unit weight, nutrition per 100 g, and the best cover photo.
   - If no nutrition table is readable, a second text-only request uses OpenRouter web search to find typical values.
   - In one transaction: applies the chosen action to the product that has the barcode, creates a shared catalog product, creates the food log when grams exist, and sets the scan to `done`.
4. **Browser:** the pending list polls every 2 s while something is in progress. A finished scan stays visible until its log entry has loaded, so the swap has no gap.

### Cost control

- Barcode match first in the form, so a known product costs nothing unless the user adds a new one.
- Smaller photos, max 6 per product, one request per product (two with web search), low reasoning effort.
- Web search only when the photos show no readable nutrition table.
- Each result becomes a catalog product, so the same barcode never needs AI again.
- Limit: 30 scans per user per 24 h (`FOOD_PHOTO_SCANS_PER_DAY`).

### Failures

- The worker tries a scan up to 5 times and waits 5 s, 15 s, 45 s, and 135 s between attempts. It stops at once when a retry cannot help: no food in the photos, missing photos, or a refused AI account.
- The log row shows the reason, the attempt number, and the time to the next attempt. A failed row offers Retry, Enter by hand, and Delete.
- The `error` column stores `<failure>: <detail>`. It stays after a later success, so you can see why a scan needed more attempts.
- A scan left in `processing` for 5 minutes (worker crash) goes back to `pending`.
- On shutdown, the active scan goes back to `pending` without using an attempt.
- The model answer is parsed leniently (JSON inside text or code fences), because not all models follow JSON mode.

### Data and storage

- `food_photo_scan` stores the user, log date, optional grams, barcode, the action for the product that has it, the list of photos, status, attempts, error, and the created log.
- Rows stay after success, so the daily limit can count them.
- On success, only the cover photo stays referenced, so upload cleanup deletes the others. The cover photo is the product image.
- Upload cleanup treats photos referenced by a scan as used.

## Configuration

Worker env (also in `compose.yaml` and `.env.example`):

| Variable      | Default                        | Notes                                |
| ------------- | ------------------------------ | ------------------------------------ |
| `AI_API_KEY`  | none                           | Without it, scans stay in the queue. |
| `AI_BASE_URL` | `https://openrouter.ai/api/v1` | Any OpenAI-compatible API.           |
| `AI_MODEL`    | `z-ai/glm-5.3-flash`           | Must accept image input.             |

## Known limits

- There is no review step: a misread label (per serving vs per 100 g) goes straight into the log. The user must fix it by hand.
- AI-created products are shared with all users.
- Photos are stored as 1600 px WebP. Very small label text may be hard to read, and not every model accepts WebP.
- If the app dies during the upload after the server accepted the photos, the draft is offered again. Sending it twice creates two products.
- A product without a barcode cannot be matched, so scanning it twice creates two catalog products.
- No MCP tool: agents cannot send photos. Finished scans are normal food logs, so MCP reads them already.

## Code

- Worker: `apps/worker/src/food-photo-scan.ts`, `apps/worker/src/food-photo-ai.ts`
- Web: `apps/web/src/pages/calories/photo-scan/`, `apps/web/src/pages/calories/dashboard/PendingPhotoScans.tsx`
- Schema: `foodPhotoScans` in `packages/db/src/schema/calories.schema.ts`
