import { linearTiming, TransitionSeries } from "@remotion/transitions";
import type { CompositionProps } from "../../lib/types";
import { SlideLayout } from "./SlideLayout";
import { TRANSITION_MAP } from "./transitions";

export function MosaicComposition({ slides, backgroundColor, fit }: CompositionProps) {
    if (!slides.length) return null;
    return (
        <TransitionSeries>
            {slides.flatMap(slide => {
                const presentation = TRANSITION_MAP[slide.transition]?.();
                // Extend the outgoing clip by exactly the frames Remotion overlaps.
                return [
                    <TransitionSeries.Sequence key={slide.id} durationInFrames={slide.durationFrames + slide.overlap}>
                        <SlideLayout slide={slide} fit={fit} backgroundColor={backgroundColor} />
                    </TransitionSeries.Sequence>,
                    presentation && slide.overlap > 0 ? (
                        <TransitionSeries.Transition
                            key={`cut-${slide.id}`}
                            presentation={presentation}
                            timing={linearTiming({ durationInFrames: slide.overlap })}
                        />
                    ) : null,
                ];
            })}
        </TransitionSeries>
    );
}
