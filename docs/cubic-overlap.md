# Shared area along a cubic trim

[`sew_trimmed`](trim-sew.md) checks for overlap on coincident polynomial surfaces before joining their edge vertices. The [cubic test](../pkg/solid/sewing/cubic_overlap.blood) extends the [line and arc check](curved-overlap.md) to complete, unshifted `Sketch.curve` edges with uniform knot spacing.

## A seam that hid an overlap

Split a 6 × 6 × 2 mm box lid into two panels. Draw the west panel's boundary through (0.5, 0), (0.625, 0.5) and (0.5, 1) in UV. Draw the east panel's return curve in reverse, changing only the middle U value by δ.

For `t = 2 min(v, 1-v)`, write `H = t + t² - t³`. The west boundary is `u = 0.5 + 0.125 H`. The east boundary is `δ H` farther in U. Since H is positive on the open seam, negative δ gives shared area. The difference is largest at the middle knot.

| δ in UV | Largest width in mm | Sewing result |
|---|---|---|
| −0.0000005 | 0.000003 overlap | Reports overlap between west and east |
| 0 | 0 | Sews |
| +0.0000005 | 0.000003 gap | Sews within the existing seam limit |
| +0.001 | 0.006 gap | Reports an unmatched edge |

Before this check the first three all gave sound seven-face solids with no mesh touches and volume 72 mm³. The [regressions](../pkg/solid/sewing/cubic_overlap_tests.blood) repeat the cases on a saddle, rotate the box, transpose an insert and compare strict membership with the formula at 63 seam heights.

## How a candidate becomes evidence

1. Enclose each complete cubic in its knot box expanded by one sixth of each coordinate range and a rounding allowance. For four consecutive knots A, B, C, D the Bézier controls on the middle span are `B, B+(C-A)/6, C-(D-B)/6, C`. At an open end the extrapolated tangent leaves the end handle between its neighboring knots. Cache each face's bounds and test both parameter orders before comparing the complete surface nets.
2. Probe inside the material at knots, coordinate extrema and intervening midpoints. For an oblique straight edge also try points between the edge and extrema of signed distance to its line. These points only guide the search.
3. Test a candidate against **both** original regions, including holes. Bisect each cubic by de Casteljau while its padded control box contains the point. Once the point lies outside the box, the curve can move continuously to its chord within the box without crossing the point. Neighboring chords use the same subdivision vertex. The resulting closed loop has the original winding parity about that point.
4. Count horizontal ray crossings using a half-open endpoint rule. A box to the right contributes odd parity exactly when the chord endpoints straddle the ray height. Boxes entirely left, above or below contribute nothing. A strictly interior point on both faces proves a shared open neighborhood. A point on an unresolved edge supplies no evidence.

The per-coordinate guard is 512 machine epsilons times S, the largest absolute UV knot coordinate on the edge or one, whichever is larger. Handle magnitudes are at most 4 S / 3. Handle construction takes a few rounded operations, followed by at most 40 levels of three midpoint averages each. Averaging carries existing errors by convex combination. The guard covers this accumulated roundoff and comparison with the box limits. It only discards witnesses.

## Limits

The faces need identical unweighted controls and knots in the same or transposed order, degrees up to three and at most 128 surface controls. A face can have up to 64 cubic spans, arcs and straight segments in total. Cubic endpoints must agree exactly with the knot chain. A cyclic cubic must be its loop's sole edge. Partial, offset or unevenly parameterized curves are outside this test.

The closed insert control draws its hole clockwise so the stored start agrees with the first knot. It varies the radius by 2⁻²¹ UV units. Some reversed cyclic sketches fail the earlier trim closure check, and close extra extrema near a knot can cause the existing boundary subdivision to refuse a curve.

The search shares the five-million-check shell budget with the circular overlap test. Every cubic subdivision node spends one check. It can miss overlap between probes or near the numerical guard. Unresolved cases still go through normal sewing and mesh inspection.

Run `blood test --release -k "trim sewing cubic" pkg/solid` for the examples, uncertainty controls and a work limit with 64 disjoint panels.
