# Layout engine

`generateSlides` plans contiguous groups of one to six photos. Unlike the previous random padding, the planner never duplicates or shuffles inputs. For each possible boundary it keeps the best two different endings: only the matching ending incurs a repeat penalty. Work scales linearly with the number of photos for the fixed template set.

`geometry.ts` tries horizontal and vertical tracks and blends proportional sizing with equal sizing. The score weighs crop (more for focal subjects), area imbalance, distance from target density and repetition. The seed breaks close calls. Repetition can still win when changing the layout would crop more of the image. Grid and Hero use these tracks; Stack cycles the front photo; Scatter tilts tiles.

The same pixel rectangles drive preview and export. Fill positions the subject at the tile centre or the closest feasible edge. Fit keeps the entire photo inside its tile. See [matched cases](../evidence/README.md).
