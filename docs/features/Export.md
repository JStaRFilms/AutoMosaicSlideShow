# Local export

The local Next.js server needs Node, Chromium, writable project storage and the source checkout (including src/index.ts). Use a single server process, not a serverless or multi-instance deployment. Keep it bound to loopback.

1. The dialog snapshots the same plan as the Player. POST /api/save-assets accepts image bytes and returns a content-addressed local URL. It does not use client filenames or accept JSON props files.
2. POST /api/export accepts the format and a validated composition. Only local asset names and legacy uploads are resolved. Each job gets a random directory in .automosaic/renders. Its private bundle contains only the selected photos.
3. Remotion renders H.264 or PNG frames at concurrency one. GET /api/export?id=… returns status, stage and progress. DELETE cancels; preparation checks cancellation between operations, and the renderer receives its cancellation signal.
4. Once ready, &download=1 streams the movie or ZIP. The result expires after one hour. Errors and cancellations remove temporary output. A server crash may leave work files; stale jobs cannot be resumed. Restarting the app requires a new render.

Saved photos live separately in .automosaic/assets. Saving and exporting identical bytes reuses the same file. Removing a project does not garbage-collect shared assets. Plan for that space when backing up the project.
