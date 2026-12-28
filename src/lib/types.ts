import { z } from "zod";

const percent = z.number().min(0).max(100);
const focalPointSchema = z.object({ x: percent, y: percent });
export type FocalPoint = z.infer<typeof focalPointSchema>;

export const imageAssetSchema = z.object({
  id: z.string().min(1).max(128),
  url: z.string().min(1).max(512),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  focalPoint: focalPointSchema.optional(),
});
export type ImageAsset = z.infer<typeof imageAssetSchema> & { file?: File };

const transition = z.enum([
  "fade", "slide-left", "slide-right", "slide-up", "slide-down", "wipe", "clock-wipe", "none",
]);
export type TransitionType = z.infer<typeof transition>;

const tile = z.object({
  x: z.number().nonnegative(),
  y: z.number().nonnegative(),
  width: z.number().positive(),
  height: z.number().positive(),
});
export type Tile = z.infer<typeof tile>;

const layout = z.object({
  type: z.enum(["grid", "hero", "stacked", "scattered"]),
  images: z.array(imageAssetSchema).min(1).max(6),
  tiles: z.array(tile).min(1).max(6),
}).refine(l => l.images.length === l.tiles.length);
export type LayoutConfig = z.infer<typeof layout>;

const slide = z.object({
  id: z.string(),
  layout,
  durationFrames: z.number().int().positive(),
  transition: transition,
  overlap: z.number().int().nonnegative().max(30),
});
export type SlideConfig = z.infer<typeof slide>;

export const compositionPropsSchema = z.object({
  slides: z.array(slide).max(5000),
  width: z.number().int().positive().max(3840),
  height: z.number().int().positive().max(2160),
  fps: z.union([z.literal(30), z.literal(60)]),
  backgroundColor: z.string().regex(/^#[a-f0-9]{6}$/i),
  fit: z.enum(["cover", "contain"]),
});
export type CompositionProps = z.infer<typeof compositionPropsSchema>;

export type ResolutionPreset =
  | "1080p-landscape"
  | "4k-landscape"
  | "1080p-vertical"
  | "1080p-square";

export interface ResolutionConfig {
  width: number;
  height: number;
  label: string;
}

export const RESOLUTION_PRESETS: Record<ResolutionPreset, ResolutionConfig> = {
  "1080p-landscape": { width: 1920, height: 1080, label: "1080p Landscape (1920x1080)" },
  "4k-landscape": { width: 3840, height: 2160, label: "4K Landscape (3840x2160)" },
  "1080p-vertical": { width: 1080, height: 1920, label: "Vertical Story (1080x1920)" },
  "1080p-square": { width: 1080, height: 1080, label: "Square Post (1080x1080)" },
};

export interface ProjectConfig {
  name: string;
  resolution: ResolutionPreset;
  backgroundColor: string;
  gapSize: number;
  fps: 30 | 60;
  totalDurationSeconds: number;
  enabledTransitions: TransitionType[];
  randomizeTransitions: boolean;
  allowedStyles: string[];
  density: number;
  fit: CompositionProps["fit"];
  seed: number;
}

export const DEFAULT_PROJECT_CONFIG: ProjectConfig = {
  name: "Untitled Project",
  resolution: "1080p-landscape",
  backgroundColor: "#000000",
  gapSize: 24,
  fps: 30,
  totalDurationSeconds: 30,
  enabledTransitions: ["fade", "slide-left", "slide-right"],
  randomizeTransitions: true,
  allowedStyles: ["grid", "hero", "stacked", "scattered"],
  density: 4,
  fit: "cover",
  seed: 1,
};
