# AutoMosaic verification

## From a saved project to a movie

Imported nine generated PNGs, saved **Alpine study** in an isolated SQLite database, restarted the local app and opened the project from **Projects** in a fresh browser session. All nine images loaded, in order, as two slides. The desktop and narrow views show the same first slide.

[Editor](Editor.png) · [390 px view](Mobile.png) · [Render progress](Export.png) · [Download](Download.png)

Started a real local Remotion MP4 export, cancelled during rendering, verified the cancelled job directory was removed, then used **Retry export**. Downloaded the resulting file through the app’s download endpoint. FFprobe counted **60 decoded video frames**, H.264, **1920 × 1080**, **30/1 fps**, **2.000 s** video and container, 119,575 bytes. No audio stream. With FFmpeg, extracted frames 0, 26 and 59. The strip matched the earlier render's decoded strip byte for byte after removing the silent audio track.

![First slide, overlap and final slide](Decoded.png)

This run used Windows, installed Chrome, a development server and generated images only. It does not measure face detection accuracy, PNG ZIP output or 4K throughput.

## Matched layout cases

Each linked sheet shows the first three slides (or all if fewer) with the same numbered synthetic inputs. Top: Roadmap `46079a9`. Bottom: new planner. These are geometry diagrams, not video screenshots. Results cover the full batch. Each pair is **Roadmap → planned**.

| Case | Placements | Source area kept | Subject box kept | Distinct arrangements | Smallest tile / mean |
|---|---:|---:|---:|---:|---:|
| [12 portraits](Portrait.png) | 17 → 12 | 52.0 → 89.6% | 94.1 → 100% | 4 → 1 | 74 → 89% |
| [12 landscapes](Landscape.png) | 17 → 12 | 72.4 → 94.8% | 76.5 → 100% | 4 → 3 | 74 → 90% |
| [19 mixed](Mixed.png) | 24 → 19 | 66.7 → 88.7% | 91.7 → 100% | 4 → 4 | 89 → 51% |
| [7 photos](Awkward.png) | 10 → 7 | 64.2 → 89.1% | 90.0 → 100% | 2 → 2 | 74 → 60% |
| [300 mixed](Large.png) | 384 → 300 | 63.4 → 88.2% | 81.8 → 100% | 8 → 12 | 72 → 53% |

- Identical target: 1920 × 1080, 24 px gaps, 30 seconds at 30 fps, Grid and Hero enabled. Roadmap's random source starts at 17 per batch. New planner uses its default seed. One deterministic comparison, not an average across seeds.
- Area is mean visible fraction under cover scaling. Subject retention counts fully visible 16% × 16% source boxes centred on known focal points. Arrangement signatures use tile origins rounded to 100 px. Balance averages the smallest-to-mean area ratio per slide.
- Trade-off: the planner favours three columns for repeated portraits. Mixed sets use less equal tile sizes to preserve subjects. The 300-image baseline added 84 repeat placements and all 87 slides were shorter than its 15-frame transition. The new plan uses each source once and schedules exactly 900 frames in every case.
- Reproduce with Roadmap available locally: `pnpm exec tsx scripts/benchmark.mjs`, then `python scripts/contact-sheets.py` (Pillow 10.1+). For the browser case import the nine generated `.automosaic/photo-*.png` files in number order and set Seconds to 2. The benchmark uses supplied off-centre focal points; the browser case uses the uploader's defaults.
