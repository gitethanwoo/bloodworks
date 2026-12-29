# Whole toroidal faces in STEP

Revolving a circle of radius `r` a distance `R` from the axis produces a ring when `R > r > 0`. Bloodworks traces the complete ring as one face with no physical edges. For STEP the [writer](../pkg/step/seams/torus.blood) adds two circular seams. It keeps the original surface and both radii.

[ISO 10303-42, clauses 5.5.15 and 5.5.19–20](https://www.steptools.com/stds/smrl/data/resource_docs/geometric_and_topological_representation/sys/5_schema.htm) requires a boundary and a face interior that can be laid out in the plane. Removing one point from a [sphere](step-spheres.md) achieves this. A ring still has a handle after removing one point. Cutting in both periodic directions gives a rectangle. [Peter Wilson's example in the STEP implementors' issue log](https://www.steptools.com/stds/impforum/isslog.pdf#page=13) describes the two circles and their shared vertex.

## Construction

Let `O` be the centre, `z` the unit axis and `x` the radial direction at zero angle. Both circles start at `O + (R + r)x`.

- The parallel runs around `O` with axis `z` and radius `R + r`.
- The meridian runs around `O + Rx` with axis `x × z` and radius `r`.

At their one intersection the tangents are `z × x` and `z`. Their cross product is the outward direction `x`. The outer loop follows the parallel and meridian forwards, then each backwards in that order. A cavity swaps the two circles and sets the face sense to false. Each edge therefore has two opposite uses in one loop.

The [text audit](../pkg/io/step_torus.blood) counts two extra file edges only after checking the whole shell, loop order, vertex, frames and radii. This check recognises the writer's own record format. The traced shape keeps its original edge count.

The writer requires the minor radius and the gap between the two radii each to exceed `1e-7` mm. It refuses whole horn and spindle tori, and placements where the seam points lose that precision. Faces with existing trims keep their previous handling.

## Checks

Run `blood test --release -k "STEP full torus"` for the [writer](../pkg/step/seams/torus_tests.blood) and [audit](../pkg/io/step_torus_tests.blood) tests. OCCT 7.9.3.1 imported five separate probes with valid bodies and no warnings. These covered a plain and a tilted ring, both again with a hollow core, and a block with a toroidal cavity. Each ring surface imported as one face with two edges and one vertex. The measured volumes agreed with `2π²Rr²` or the corresponding difference to within `1e-8` mm³ for these cases.
