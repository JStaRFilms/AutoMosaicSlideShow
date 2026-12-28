import { Composition } from "remotion";
import { MosaicComposition } from "./features/composition/MosaicComposition";
import { calculateTotalFrames, compositionProps } from "./features/layout/LayoutEngine";
import { DEFAULT_PROJECT_CONFIG } from "./lib/types";

export const RemotionRoot = () => (
    <Composition
        id="AutoMosaic"
        component={MosaicComposition}
        defaultProps={compositionProps(DEFAULT_PROJECT_CONFIG, [])}
        calculateMetadata={({ props }) => ({
            durationInFrames: Math.max(1, calculateTotalFrames(props.slides)),
            width: props.width,
            height: props.height,
            fps: props.fps,
        })}
    />
);
