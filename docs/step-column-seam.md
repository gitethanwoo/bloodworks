# A cylindrical wall with a fitted end and a transverse bore

The [STEP writer](../pkg/step/seams/cross_border.blood) can open a cylinder along the generator through the start of a closed bicubic border. Only the isolated marker on the full circle next to a plane moves. The border must match one row of the patch, pole for pole and knot for knot in the written representation, in either direction. The [text audit](../pkg/io/step_cross.blood) follows both uses of each rim and the separate window.

This case requires an outward cylinder with one smaller perpendicular bore through its axis. The patch rim winds once about the main cylinder. The window winds once about the bore and stays behind the plane tangent to the generator. The writer checks the angular derivative and bounds radial error throughout the cubic spans, reconstructing the joints omitted at double knots.

## Local clearance

The rim can dip below the window's upper edge elsewhere around the cylinder. Project the window's control hull onto the outward bore axis. At a shared azimuth the rim and window can differ in projected radius by at most twice the fit tolerance, since both curves fit the same cylinder. Discard a rim span only when its entire hull is behind the nearest window projection by at least three times the tolerance. The remaining hulls must lie above the entire window. A blocked generator or an uncertain bound retains the original loops.

## Desk fan

The [stand test](../app/fan/column_tests.blood) also turns the bore across the generator and damages the shared border. Run `blood test --release -k "column seam"` for these cases and a small tilted example. The fitted neck is described in [the stand volume check](fan-stand-volume.md).

For the default fan, eight of 335 rim spans needed the local height test. Their lowest control was at 16.2922 mm, above the window's highest control at 14.5001 mm rounded upward. An independent Bernstein bound from the written STEP decimals gave radial errors below 0.000000180 mm for the rim and 0.00000488 mm for the window on the column. The same window stayed within 0.000000641 mm of the bore.

Open CASCADE 7.9.3.1 used the 55.5076 mm generator twice in opposite directions. The column's outer loop went from five edges to four, with the opening intact. The imported wall area changed by less than 0.000000001 mm². Adding this seam alone removed the column warning and changed the measured stand volume by less than 0.000021 mm³. Warnings on other faces remained separate in the replay.
