# AutoMosaic: Project Requirements Document (PRD)

## Functional Requirements

| Requirement ID | Description | User Story | Expected Behavior / Outcome | Status |
| :--- | :--- | :--- | :--- | :--- |
| FR-001 | Image Import | As a creator, I want to drag and drop a folder of images, so that I don't have to select them one by one. | Images are stored in local browser state (Blobs) for processing. | MUS |
| FR-002 | Seeded Layout Engine | As a creator, I want the app to automatically group images into aesthetic layouts, so that the slideshow looks professionally designed. | Plan ordered groups without duplication, respecting selected styles, crop and target density. | MUS |
| FR-003 | Randomized Transitions | As a creator, I want transitions between slides to be randomized, so that the video feels dynamic. | System picks from a set of approved transitions (Fade, Slide, Morph, etc.) with exclusions. | MUS |
| FR-004 | Configuration UI | As a creator, I want to tweak duration, gap size, and background colors, so that I have creative control. | Real-time sliders update the Remotion Player preview. | MUS |
| FR-005 | Video Export (MP4) | As a creator, I want to export the final result as an MP4, so that I can share it on social media. | Render the preview as a local MP4 with progress, cancellation, retry and download. | MUS |
| FR-006 | Image Export (PNG) | As a creator, I want to capture each slide as a high-res image, so that I can use them as static content. | Download a ZIP containing one PNG per frame. | MUS |
| FR-007 | Resolution Presets | As a creator, I want to choose between 1080p, 4K, and 9:16 Vertical, so that my content fits different platforms. | Composition restarts with new dimensions/padding. | MUS |
| FR-010 | Stacked Image Cycle | As a creator, I want stacked images to cycle their z-index, so that every image in the stack is eventually shown in front. | Within a single slide duration, images at the back are animated to the front. | MUS |
| FR-011 | Smart Duration Distribution | As a creator, I want to set a total video duration and have the system calculate slide timings with variance, so that the video hits the target time dynamically. | User inputs "Total Time" (e.g., 60s). System assigns durations based on slide complexity (more images = longer time). | MUS |
| FR-012 | Manual Image Adjustment | As a creator, I want to adjust focal points and reorder images in a slide, so that faces and important details aren't cut off. | Click-to-set focal point per image. Drag to reorder images in timeline. Changes persist until regenerated. | MUS |
| FR-013 | Smart Face Detection | As a creator, I want the app to automatically detect faces and set focal points, so that compositions look good without manual work. | Uses face-api.js to set focal points on upload when available. | MUS |
| FR-008 | Project History | As a creator, I want to see my past generated projects, so that I can revisit or re-render them. | Save and reopen ordered assets and configuration via Prisma/SQLite. | MUS |
| FR-009 | Cloud Hosting | As a creator, I want to host this online, so that I can access it from anywhere. | Deployable to Vercel/AWS Lambda. | Future |

## Technical Constraints
- Use a local Node server for Remotion export and SQLite projects; preview in the browser.
- Must support **Light and Dark Mode**.
- Prisma for future-proofing database migration.
