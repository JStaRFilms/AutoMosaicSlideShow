import assert from "node:assert/strict";
import test from "node:test";
import { calculateTotalFrames, generateSlides } from "../src/features/layout/LayoutEngine";
import { objectPosition } from "../src/features/layout/geometry";
import { RESOLUTION_PRESETS, type ResolutionPreset } from "../src/lib/types";

function photos(count: number) {
    return Array.from({ length: count }, (_, i) => ({
        id: String(i), url: `/uploads/${i}.png`, width: [600, 1200, 2000, 850][i % 4], height: 900,
    }));
}

test("every source appears once, in order, with reproducible timing and geometry", () => {
    for (const resolution of Object.keys(RESOLUTION_PRESETS) as ResolutionPreset[]) {
        const { width, height } = RESOLUTION_PRESETS[resolution];
        for (const count of [1, 2, 5, 7, 13, 300]) {
            const images = photos(count);
            const config = { resolution, gapSize: 100, totalDurationSeconds: 5 };
            const slides = generateSlides(images, config);
            assert.deepEqual(slides, generateSlides(images, config));
            assert.deepEqual(slides.flatMap(s => s.layout.images), images);
            assert.equal(calculateTotalFrames(slides), 150);
            for (const [i, slide] of slides.entries()) {
                assert.ok(slide.durationFrames > 0);
                assert.ok(slide.overlap <= (slides[i + 1]?.durationFrames ?? 0) / 3);
                for (const tile of slide.layout.tiles) {
                    assert.ok(tile.x >= 0 && tile.width > 0 && tile.x + tile.width <= width);
                    assert.ok(tile.y >= 0 && tile.height > 0 && tile.y + tile.height <= height);
                }
            }
        }
    }
});

test("styles, cadence and cuts are respected", () => {
    const images = photos(29);
    for (const style of ["grid", "hero", "stacked", "scattered"]) {
        const slides = generateSlides(images, {
            allowedStyles: [style], fps: 60, totalDurationSeconds: 11,
            enabledTransitions: ["fade", "slide-up"], randomizeTransitions: false,
        });
        assert.equal(calculateTotalFrames(slides), 660);
        assert.ok(slides.every(s => s.layout.type === style));
        assert.deepEqual(slides.slice(0, 2).map(s => s.transition), ["fade", "slide-up"]);
    }
    assert.ok(generateSlides(images, { enabledTransitions: [] }).every(s => s.overlap === 0));
    assert.ok(generateSlides(images, { density: 2 }).length > generateSlides(images, { density: 6 }).length);
    assert.deepEqual(generateSlides([]), []);
});

test("cover positions centre a subject or clamp to the nearest edge", () => {
    const tile = { x: 0, y: 0, width: 100, height: 100 };
    const image = { id: "x", url: "", width: 200, height: 100 };
    assert.equal(objectPosition({ ...image, focalPoint: { x: 35, y: 50 } }, tile), "20% 50%");
    assert.equal(objectPosition({ ...image, focalPoint: { x: 95, y: 50 } }, tile), "100% 50%");
});
