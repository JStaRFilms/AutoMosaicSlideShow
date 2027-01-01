import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { MosaicComposition } from "@/features/composition/MosaicComposition";
import { calculateTotalFrames } from "@/features/layout/LayoutEngine";
import type { CompositionProps } from "@/lib/types";

export function PreviewCanvas({ input }: { input: CompositionProps }) {
    const player = useRef<PlayerRef>(null);
    const [playing, setPlaying] = useState(false);
    const [frame, setFrame] = useState(0);
    const { slides, width, height, fps } = input;
    const frames = calculateTotalFrames(slides);
    let position = 0;
    const starts: number[] = [];
    for (const slide of slides) {
        starts.push(position);
        position += slide.durationFrames;
    }
    const index = starts.filter(start => start <= frame).length - 1;

    useEffect(() => {
        const ref = player.current;
        if (!ref) return;
        const update = () => setFrame(ref.getCurrentFrame());
        const play = () => setPlaying(true);
        const pause = () => setPlaying(false);
        if (ref.getCurrentFrame() >= frames) ref.seekTo(frames - 1);
        ref.addEventListener("frameupdate", update);
        ref.addEventListener("play", play);
        ref.addEventListener("pause", pause);
        return () => {
            ref.removeEventListener("frameupdate", update);
            ref.removeEventListener("play", play);
            ref.removeEventListener("pause", pause);
        };
    }, [frames]);

    return (
        <section className="flex flex-col flex-1 min-h-0">
            <div className="flex items-center justify-between px-5 h-11 shrink-0 text-xs text-secondary">
                <span>Slide <b className="text-primary">{index + 1}</b> / {slides.length}
                    <span className="ml-3 capitalize">{slides[index].layout.type}</span>
                </span>
                <span>{width} × {height} · {fps} fps</span>
            </div>
            <div className="flex-1 min-h-0 flex items-center justify-center mx-4 md:mx-8 mb-4 [container-type:size]">
                <Player ref={player} component={MosaicComposition} inputProps={input} loop
                    compositionWidth={width} compositionHeight={height} fps={fps} durationInFrames={frames}
                    className="shadow-2xl ring-1 ring-zinc-700"
                    style={{ width: `min(100cqw, ${100 * width / height}cqh)`, aspectRatio: width / height }} />
            </div>
            <div className="flex items-center gap-3 bg-surface border-t border-border px-4 py-3 text-xs">
                <button aria-label="Previous slide" onClick={() => player.current?.seekTo(starts[Math.max(0, index - 1)])}><SkipBack size={15} /></button>
                <button className="p-2 rounded-full bg-white text-black" aria-label={playing ? "Pause" : "Play"}
                    onClick={() => player.current?.toggle()}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
                <button aria-label="Next slide" onClick={() => player.current?.seekTo(starts[(index + 1) % slides.length])}><SkipForward size={15} /></button>
                <input type="range" aria-label="Seek" className="min-w-0 flex-1 accent-blue-500" value={frame} max={frames - 1}
                    onChange={e => player.current?.seekTo(e.target.valueAsNumber)} />
                <span className="tabular-nums">{(frame / fps).toFixed(1)} <span className="text-secondary">/ {frames / fps}s</span></span>
            </div>
        </section>
    );
}
