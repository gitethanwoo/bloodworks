# Keeping a bore seam through a STEP round trip

An opening shared by a cylinder and a bicubic wall can be a single closed spline. It needs a start vertex even when there is no geometric corner. [Tracing](../pkg/step/trace.blood) normally picks the mesh vertex closest to the starting edge of the patch. Reading STEP samples that spline again, so a new intermediate sample can win on the next trace.

## Why the stand lost two seams

On the desk fan stand the first trace put the motor cable opening's start on the cylinder. The next trace picked a point 4.57 × 10⁻⁷ mm off it. [Corner settlement](../pkg/step/settle.blood) leaves such small gaps alone to avoid sliding along almost tangent surfaces. The [bore seam](../pkg/step/seams/cross_seam.blood) needs a generator through the start with radial error below 10⁻⁷ mm. Losing that generator also removes the proof required for a [seam across the conical roof](../pkg/step/seams/cone_window.blood).

## Choosing an existing vertex

The extra check runs before fitting the spline, only on a ring without a geometric corner. One face must be cylindrical and the other must have a bicubic patch.

1. Keep the ordinary start unless its radial error lies between `SAME` (10⁻⁷ mm) and `MEET` (2 × 10⁻⁶ mm). Require an interior [point on the patch](../pkg/step/seams/cross_patch.blood) within `MEET` of that start.
2. Check that every sample is within `FIT` (10⁻⁵ mm) of the cylinder. Among samples within `SAME`, use the usual distance to the nearest joint on the patch's starting edge. The mesh vertex index breaks ties.
3. Require the chosen vertex to be within `SAME` of an interior point on the patch. The check uses the full distance to the patch point. A small normal component alone can hide a miss at the boundary. For patch derivatives U and V and unit bore axis A, `(U × V) · A` must have the same sign at both points and magnitude greater than `10⁻⁷ |U| |V|`.

Any failed check keeps the usual start. The search adds at most one pass over 40,000 ring samples and two patch projections, with a limit of 160,000 controls. The choice uses only existing vertices and surfaces. All subsequent spline fits, clearance checks and seam proofs still apply. The method cannot recover a particular historical vertex if the mesh lacks a suitable point.

## Checks

Run `blood test --release -k "STEP retrace"`. The [stand regression](../app/fan/retrace_tests.blood) reads the preceding export at the default 0.01 mm tolerance, traces its solid and writes the next STEP three times. It checks both bore markers, the two bore turns, the roof seam, the [two neck panels](step-panels.md) and each text audit. The [geometry controls](../pkg/step/retrace_tests.blood) cover both traversal directions, a candidate off the patch, excessive radial error, no eligible point, a patch boundary and a tangent bore.

Open CASCADE 7.9.3.1 imported all four exports of the default stand as valid single shells. Counts in this table are from the imported solids. The direct export was identical in both runs. The [STEP oracle](step-oracle.md) passed all four current replays. The three earlier re-exports had incomplete verdicts because of transfer warnings.

| Export | Previous transfer warnings | Current transfer warnings | Current faces / loops / edges / vertices | Current volume (mm³) |
| --- | ---: | ---: | --- | ---: |
| Direct | 0 | 0 | 40 / 55 / 95 / 64 | 269255.647031 |
| First re-export | 2 | 0 | 40 / 55 / 95 / 64 | 269255.647162 |
| Second re-export | 2 | 0 | 40 / 55 / 95 / 64 | 269255.646147 |
| Third re-export | 2 | 0 | 40 / 55 / 95 / 64 | 269255.647062 |

Re-fitting sampled curves can still change their control points. The largest measured volume difference from the direct export was under 0.0009 mm³. The largest change in a bound was under 3 × 10⁻¹⁰ mm. All [179 contact samples](step-contacts.md), 31 fan parts and the fan assembly matched the preceding revision byte for byte on initial export.

In the earlier trial, rotating by −67° about (1, 2, 3) and translating by (41, −72, 5) mm left the roof without a seam. The motor cable bore kept its seam. Moving three circle starts together now preserves the roof seam through three re-exports at [all nine tested poses](step-poses.md). The separate [bounds check](stand-bounds.md) still records the original box discrepancy on four poses.
