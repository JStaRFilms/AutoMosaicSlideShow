/**
 * Transition Utilities (FR-003)
 * Randomized transitions between slides using @remotion/transitions
 */

import type { TransitionType } from "@/lib/types";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import type { TransitionPresentation } from "@remotion/transitions";

// ============================================
// Transition Configurations
// ============================================

type TransitionFactory = () => TransitionPresentation<Record<string, unknown>>;

export const TRANSITION_MAP: Record<TransitionType, TransitionFactory | null> = {
    fade: () => fade(),
    "slide-left": () => slide({ direction: "from-left" }),
    "slide-right": () => slide({ direction: "from-right" }),
    "slide-up": () => slide({ direction: "from-top" }),
    "slide-down": () => slide({ direction: "from-bottom" }),
    wipe: () => wipe({ direction: "from-left" }),
    "clock-wipe": () => wipe({ direction: "from-top" }), // Fallback to wipe
    none: null,
};

// ============================================
// Transition Selection
// ============================================
