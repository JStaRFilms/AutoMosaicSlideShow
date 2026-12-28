# Composition and timing

The Player and Remotion root share MosaicComposition, the same pixel-space tiles, frame rate, dimensions, background and fit. The server validates the serialized snapshot before rendering. Transitions are selected during planning, never during a render.

Each slide gets one frame plus a weighted portion of the remaining budget (more for dense slides and stacks). Rounding cumulative boundaries prevents drift. The minimum possible duration is one frame per slide. Cuts have no overlap. Other boundaries overlap at most half a second or one third of the shorter neighbour. TransitionSeries extends the outgoing sequence by exactly that overlap, so the player, root metadata and file use the sum of planned durations.
