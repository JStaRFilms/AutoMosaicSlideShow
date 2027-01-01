import { DEFAULT_PROJECT_CONFIG, RESOLUTION_PRESETS } from "../../lib/types";
import type { CompositionProps, ImageAsset, LayoutConfig, ProjectConfig, SlideConfig } from "../../lib/types";
import { aspect, candidates } from "./geometry";

function loss({ images, tiles, type }: LayoutConfig) {
    const mean = tiles.reduce((sum, t) => sum + t.width * t.height, 0) / tiles.length;
    return tiles.reduce((cost, tile, i) => {
        const ratio = tile.width / tile.height / aspect(images[i]);
        const crop = 1 - Math.min(ratio, 1 / ratio);
        const area = tile.width * tile.height / mean;
        return cost + crop * (images[i].focalPoint ? 1.4 : 1) + .08 * Math.abs(1 - area)
            + Math.max(0, .45 - area);
    }, type === "stacked" ? .48 : type === "scattered" ? .12 : 0);
}

interface Plan {
    cost: number;
    key: string;
    layout: LayoutConfig;
    previous?: Plan;
}

// Keep the two cheapest distinct endings at each boundary. Only one ending
// can incur the next repeat penalty, so no other predecessor can win.
function plan(images: ImageAsset[], config: ProjectConfig) {
    const { width, height } = RESOLUTION_PRESETS[config.resolution];
    const styles = config.allowedStyles.length ? config.allowedStyles : ["grid"];
    const best: Plan[][] = [[]];
    let state = config.seed;
    const jitter = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 2 ** 32 * .14;
    };
    for (let end = 1; end <= images.length; end++) {
        const choices: Plan[] = [];
        for (let count = 1; count <= Math.min(6, end); count++) {
            const start = end - count;
            const group = images.slice(start, end);
            for (const { layout, key } of candidates(group, styles, width, height, config.gapSize)) {
                const penalty = (p: Plan) => p.cost + (p.key === key ? .32 : 0);
                const [first, second] = best[start];
                const previous = second && penalty(second) < penalty(first) ? second : first;
                const densityCost = .115 * (count - config.density) ** 2;
                const cost = (previous ? penalty(previous) : 0) + loss(layout) + densityCost + jitter();
                choices.push({ layout, key, previous, cost });
            }
        }
        choices.sort((a, b) => a.cost - b.cost);
        best[end] = choices.slice(0, 2);
    }
    const layouts: LayoutConfig[] = [];
    for (let tail: Plan | undefined = best[images.length][0]; tail; tail = tail.previous) {
        layouts.push(tail.layout);
    }
    return layouts.reverse();
}

export function generateSlides(images: ImageAsset[], options: Partial<ProjectConfig> = {}): SlideConfig[] {
    const config = { ...DEFAULT_PROJECT_CONFIG, ...options };
    const layouts = plan(images, config);
    const { fps, totalDurationSeconds, enabledTransitions, randomizeTransitions, seed } = config;
    const transitions = enabledTransitions.filter(t => t !== "none");
    const weights = layouts.map(l => 2 + l.images.length * (l.type === "stacked" ? 2 : 1));
    const weight = weights.reduce((sum, w) => sum + w, 0);
    const spare = Math.max(0, Math.round(totalDurationSeconds * fps) - layouts.length);
    let cumulative = 0;
    let assigned = 0;
    const durations = weights.map(w => {
        cumulative += w;
        const boundary = Math.round(spare * cumulative / weight);
        const duration = 1 + boundary - assigned;
        assigned = boundary;
        return duration;
    });
    return layouts.map((layout, i) => {
        const overlap = transitions.length && i + 1 < layouts.length
            ? Math.min(fps / 2, Math.floor(Math.min(durations[i], durations[i + 1]) / 3)) : 0;
        const choice = randomizeTransitions
            ? Math.floor((Math.sin(seed + i * 37) + 1) * 10000) : i;
        return {
            id: `slide-${i}`, layout, durationFrames: durations[i], overlap,
            transition: overlap ? transitions[choice % transitions.length] : "none",
        };
    });
}

export function calculateTotalFrames(slides: SlideConfig[]) {
    return slides.reduce((sum, s) => sum + s.durationFrames, 0);
}

export function compositionProps(config: ProjectConfig, slides: SlideConfig[]): CompositionProps {
    const { width, height } = RESOLUTION_PRESETS[config.resolution];
    const { fps, backgroundColor, fit } = config;
    return { slides, width, height, fps, backgroundColor, fit };
}
