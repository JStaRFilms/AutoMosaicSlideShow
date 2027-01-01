import type { ImageAsset, LayoutConfig, Tile } from "../../lib/types";

export function aspect(image: ImageAsset) {
    return image.width && image.height ? image.width / image.height : 1;
}

// Blend proportional and equal allocation so panoramas cannot squeeze out neighbours.
function allocate(length: number, weights: number[], gap: number) {
    const free = length - gap * (weights.length - 1);
    const sum = weights.reduce((a, b) => a + b);
    return weights.map(w => free * (0.72 * w / sum + 0.28 / weights.length));
}

function arrange(images: ImageAsset[], tracks: number[], vertical: boolean,
    width: number, height: number, gap: number): Tile[] {
    const span = (vertical ? height : width) - 2 * gap;
    let start = 0;
    const rows = tracks.map(count => {
        const ratios = images.slice(start, start + count).map(img => vertical ? 1 / aspect(img) : aspect(img));
        start += count;
        return {
            sizes: allocate(span, ratios, gap),
            ideal: (span - gap * (count - 1)) / ratios.reduce((a, b) => a + b),
        };
    });
    const heights = allocate((vertical ? width : height) - 2 * gap, rows.map(r => r.ideal), gap);
    let top = gap;
    return rows.flatMap(({ sizes }, i) => {
        let left = gap;
        const tiles = sizes.map(size => {
            const tile = vertical
                ? { x: top, y: left, width: heights[i], height: size }
                : { x: left, y: top, width: size, height: heights[i] };
            left += size + gap;
            return tile;
        });
        top += heights[i] + gap;
        return tiles;
    });
}

// CSS object-position is a fraction of overflow, not a source coordinate.
// Centre the subject when possible, clamping to the nearest edge otherwise.
export function objectPosition(image: ImageAsset, tile: Tile) {
    const ratio = tile.width / tile.height / aspect(image);
    const position = (point: number, visible: number) => visible >= 1 ? 50
        : Math.max(0, Math.min(100, (point - 50 * visible) / (1 - visible)));
    return `${position(image.focalPoint?.x ?? 50, ratio)}% ${position(image.focalPoint?.y ?? 50, 1 / ratio)}%`;
}

const patterns = [
    [], [[1]], [[2]], [[3], [1, 2], [2, 1]], [[2, 2], [1, 3], [3, 1], [4]],
    [[2, 3], [3, 2], [1, 2, 2], [2, 2, 1]], [[3, 3], [2, 2, 2], [1, 2, 3], [3, 2, 1]],
];

export function candidates(images: ImageAsset[], styles: string[], width: number, height: number, gap: number) {
    const choices: { layout: LayoutConfig; key: string }[] = [];
    const count = images.length;
    for (const tracks of patterns[count]) {
        const hero = tracks.length > 1 && tracks.includes(1);
        const type = hero || (!styles.includes("grid") && count < 3) ? "hero" : "grid";
        if (!styles.includes(type)) continue;
        for (const vertical of count === 1 ? [false] : [false, true]) {
            const tiles = arrange(images, tracks, vertical, width, height, gap);
            choices.push({ layout: { type, images, tiles }, key: `${vertical}:${tracks}` });
        }
    }
    if (styles.includes("stacked") && count <= 4) {
        const tiles = images.map(() => ({ x: width * .12, y: height * .12, width: width * .76, height: height * .76 }));
        choices.push({ layout: { type: "stacked", images, tiles }, key: "stacked" });
    }
    if (styles.includes("scattered") && count <= 4) {
        const tracks = count < 3 ? [count] : count === 3 ? [1, 2] : [2, 2];
        const tiles = arrange(images, tracks, height > width, width, height, Math.max(36, gap));
        choices.push({ layout: { type: "scattered", images, tiles }, key: "scattered" });
    }
    return choices;
}
