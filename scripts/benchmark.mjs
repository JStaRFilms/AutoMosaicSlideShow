// Run via pnpm exec tsx scripts/benchmark.mjs with Roadmap fetched.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { generateSlides } from "../src/features/layout/LayoutEngine.ts";
import { objectPosition } from "../src/features/layout/geometry.ts";

mkdirSync(".automosaic", { recursive: true });
const source = execFileSync("git", ["show", "46079a9:src/features/layout/LayoutEngine.ts"]);
writeFileSync(".automosaic/before.ts", source);
const { generateSlides: baseline } = await import(pathToFileURL(".automosaic/before.ts").href);
const W = 1920, H = 1080, gap = 24;
const options = { allowedStyles: ["grid", "hero"], gap, totalDurationSeconds: 30, fps: 30 };

// Mirror Roadmap's GridLayout, HeroLayout, BentoLayout and MosaicLayout tracks.
function legacyTiles({ type, images }) {
    const cols = type === "bento" ? 4 : type.startsWith("grid-3") ? 3 : 2;
    const rows = Math.ceil(images.length / cols);
    const w = (W - gap * (cols + 1)) / cols;
    const h = (H - gap * (rows + 1)) / rows;
    function cell(c, r, cw = 1, rh = 1) {
        return { x: gap + c * (w + gap), y: gap + r * (h + gap),
            width: cw * (w + gap) - gap, height: rh * (h + gap) - gap };
    }
    if (type === "bento") {
        const half = (H - gap * 3) / 2;
        return [cell(0, 0, 2), { ...cell(2, 0, 2), height: half },
            ...[2, 3].map(i => ({ ...cell(i, 0), y: 2 * gap + half, height: half }))];
    }
    if (type === "mosaic") return [cell(0, 0, 2), cell(0, 1), cell(1, 1)];
    if (type.startsWith("hero")) {
        const left = type === "hero-left";
        const side = (W - 3 * gap) / 3;
        const n = images.length - 1;
        const height = (H - (n + 1) * gap) / n;
        return images.map((_, i) => i === 0
            ? { x: left ? gap : side + 2 * gap, y: gap, width: 2 * side, height: H - 2 * gap }
            : { x: left ? W - side - gap : gap, y: gap + (i - 1) * (height + gap), width: side, height });
    }
    return images.map((_, i) => cell(i % cols, Math.floor(i / cols)));
}

function measure(slides, old) {
    const frames = slides.reduce((n, s) => n + s.durationFrames, 0);
    const placements = slides.map(({ layout }) => {
        const tiles = old ? legacyTiles(layout) : layout.tiles;
        return layout.images.map((img, i) => {
            const { width, height, focalPoint } = img;
            const tile = tiles[i];
            const ratio = (tile.width / tile.height) / (width / height);
            const position = old ? [focalPoint.x, focalPoint.y] : objectPosition(img, tile).split(" ").map(parseFloat);
            const safe = [Math.min(1, ratio), Math.min(1, 1 / ratio)].every((visible, k) => {
                const p = (k ? focalPoint.y : focalPoint.x) / 100;
                const start = position[k] / 100 * (1 - visible);
                return start <= p - .08 && start + visible >= p + .08;
            });
            return { img, tile, position, safe, kept: Math.min(ratio, 1 / ratio) };
        });
    });
    const all = placements.flat();
    const pct = n => +(n * 100 / all.length).toFixed(1);
    const balance = placements.map(slide => {
        const areas = slide.map(({ tile }) => tile.width * tile.height);
        return Math.min(...areas) * areas.length / areas.reduce((a, b) => a + b);
    });
    const signatures = placements.map(slide => slide.map(({ tile }) =>
        Math.round(tile.x / 100) + ":" + Math.round(tile.y / 100)).join(","));
    return { placements, stats: {
        slides: slides.length, uses: all.length, retained: pct(all.reduce((n, p) => n + p.kept, 0)),
        safe: pct(all.filter(p => p.safe).length), distinct: new Set(signatures).size,
        balance: Math.round(100 * balance.reduce((a, b) => a + b) / balance.length),
        invalidCuts: slides.filter((s, i) => s.durationFrames < (old ? 15 : Math.max(s.overlap, slides[i-1]?.overlap ?? 0))).length,
        frameError: frames - (old ? 15 * (slides.length - 1) : 0) - 900,
    } };
}

const mixed = [.64, 1.56, 1.72, .72, 1, 2.1, .65];
const reports = {};
for (const [name, count, aspects] of [
    ["Portrait", 12, [.56, .67, .75]], ["Landscape", 12, [1.5, 1.78, 2]],
    ["Mixed", 19, mixed], ["Awkward", 7, mixed], ["Large", 300, mixed],
]) {
    const images = Array.from({ length: count }, (_, i) => ({
        id: String(i + 1), url: String(i + 1), width: Math.round(600 * aspects[i % aspects.length]),
        height: 600, focalPoint: { x: [12, 50, 88][i % 3], y: [18, 82, 50, 70][i % 4] },
    }));
    const random = Math.random;
    let seed = 17;
    Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const before = measure(baseline(images, options), true);
    Math.random = random;
    const after = measure(generateSlides(images, options), false);
    console.log(name, JSON.stringify([before.stats, after.stats]));
    reports[name] = { before, after };
}
writeFileSync(".automosaic/benchmark.json", JSON.stringify(reports));
