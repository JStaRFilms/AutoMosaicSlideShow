# Editor and projects

The Zustand store owns project ID, ordered images, dirty state and settings. The editor computes a single composition from these inputs. Playback and export progress are local to the controls; neither changes the plan.

Save and export share `snapshot.ts`. It persists browser files and maps each slide by image ID rather than original filename. Save writes configuration, images and slides through the existing Prisma service into SQLite Project.data. The schema is unchanged. Reopen merges defaults for new controls and regenerates from the saved order, focal points, dimensions, settings and seed. Roadmap projects keep their source material and settings, not the old random grouping. Legacy /uploads/ photos must still exist.

Browser draft storage contains metadata, not file bytes. Save before reloading. Back up the SQLite file, .automosaic/assets and any legacy public/uploads together.
