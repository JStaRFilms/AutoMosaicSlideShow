# AutoMosaic

> A browser-based slideshow generator built with Next.js 16, Remotion, and Tailwind CSS.

Arrange photos in order, set the pace, and download a movie without leaving the editor. Preview runs in the browser; Remotion renders on the local Next.js server.

## 🚀 Features

-   **Drag & Drop Upload**: Easily upload multiple images at once.
-   **Smart Layout Engine**: Automatically arranges images into aesthetically pleasing grids.
-   **Real-time Preview**: See your slideshow changes instantly.
-   **Customizable**: Adjust duration, aspect ratio, and transitions.
-   **Local Export**: High-quality video export powered by Remotion.

## 🛠️ Tech Stack

-   **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
-   **Video Engine**: [Remotion](https://www.remotion.dev/)
-   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
-   **State Management**: [Zustand](https://github.com/pmndrs/zustand)
-   **Validation**: [Zod](https://zod.dev/)

## 📂 Project Structure

This project follows a **Feature-Sliced Design** approach:

```
src/
├── app/                  # Next.js App Router pages & API routes
├── features/             # Vertical feature slices
│   ├── composition/      # Remotion compositions & video logic
│   ├── editor/           # Editor state & UI logic
│   ├── layout/           # The "Brain" (Smart Layout Engine)
│   └── upload/           # File upload & handling
├── components/           # Shared UI components (Buttons, Inputs)
├── styles/               # Global styles & Tailwind config
└── stores/               # Global Zustand stores
```

## 📖 Documentation

Detailed documentation for key features:

-   [**Layout Engine**](/docs/features/Layout_Engine.md): How the smart grid generation works.
-   [**Editor & State**](/docs/features/Editor.md): Managing app state with Zustand.
-   [**Composition**](/docs/features/Composition.md): Remotion video structure and transitions.
-   [**Upload**](/docs/features/Upload.md): Handling file uploads and assets.

## 🏁 Getting Started

Use Node 22+, pnpm and a local checkout. In `.env`, set `DATABASE_URL="file:./dev.db"` (relative to `prisma/schema.prisma`). Keep your existing database and uploads if upgrading. For a **new** database, run the included migration after installation.

```sh
pnpm install --frozen-lockfile
pnpm exec prisma generate
pnpm exec prisma migrate deploy
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Keep the app on a trusted local machine: projects, photos and the render service have no user authentication. Do not expose this server to a network.

## Save and export

1. Import photos. Drag to reorder, set a focal point, or choose **Fit entire photo** to avoid cropping. **Remix** changes the saved layout seed without shuffling photos.
2. Choose **Save** to keep the project and its photos across reloads. **Projects** reopens saved work. Unsaved browser file references expire on reload.
3. Choose **Export → MP4 video → Export MP4**. Watch progress, cancel or retry in the dialog. When ready, select **Download MP4** within an hour. PNG sequence downloads a ZIP with one file per frame.

Remotion may download Chrome Headless Shell on first use. To use an installed browser, set `REMOTION_BROWSER_EXECUTABLE` to its executable path before starting the server. Allow disk space for photos and temporary render files. Keep the server running until download completes.

See [export details](docs/features/Export.md) and [verification and matched examples](docs/evidence/README.md).
