import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import type { CompositionProps, SlideConfig } from "../../lib/types";
import { objectPosition } from "../layout/geometry";

type Props = Pick<CompositionProps, "backgroundColor" | "fit"> & { slide: SlideConfig };

export function SlideLayout({ slide, backgroundColor, fit }: Props) {
    const frame = useCurrentFrame();
    const { type, images, tiles } = slide.layout;
    const stacked = type === "stacked";
    const front = Math.floor(frame * images.length / slide.durationFrames) % images.length;
    return (
        <AbsoluteFill style={{ backgroundColor, overflow: "hidden" }}>
            {images.map((image, i) => {
                const tile = tiles[i];
                const depth = stacked ? (i - front + images.length) % images.length : 0;
                const rotation = stacked ? (i - (images.length - 1) / 2) * 4
                    : type === "scattered" ? (i % 2 ? 2 : -2) : 0;
                return (
                    <Img
                        key={image.id}
                        src={image.url.startsWith("asset-") ? staticFile(image.url) : image.url}
                        style={{
                            position: "absolute", left: tile.x, top: tile.y,
                            width: tile.width, height: tile.height,
                            objectFit: fit, objectPosition: fit === "cover" ? objectPosition(image, tile) : "center",
                            borderRadius: 8, zIndex: images.length - depth,
                            transform: rotation ? `rotate(${rotation}deg) scale(${1 - depth * .045})` : undefined,
                            boxShadow: rotation ? "0 8px 24px #0006" : undefined,
                        }}
                    />
                );
            })}
        </AbsoluteFill>
    );
}
