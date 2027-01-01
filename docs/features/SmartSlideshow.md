# Smart slides and local MP4 export

## Goal
Keep the photographer's order, subjects and exact runtime from the editor through a downloaded movie, including after opening a project again.

## Implementation plan and data flow
1. **Client / shared:** fit contiguous groups to the canvas, score candidate arrangements for crop, balance and repetition, then distribute an integer frame budget. Keep the planned geometry and transitions deterministic.
2. **Client:** expose density, format, timing and focal edits beside the player. Preview and export consume the same snapshot. Keep existing styles, projects and PNG output available.
3. **Server:** give each uploaded asset a unique name. Validate the snapshot, resolve only local images and render with Remotion into an isolated directory. Surface progress, cancel, retry and download in the dialog. This is a local Node app, not a public rendering service.
4. **Verification:** compare the previous engine on synthetic inputs, inspect the rendered UI, save/reopen in isolated SQLite, decode an actual MP4 and check its timeline.

## Storage
No schema migration. The existing Prisma Project.data JSON holds configuration, ordered images and planned slides. New settings must have defaults for older snapshots. Never commit the local database, photos or rendered movies.
