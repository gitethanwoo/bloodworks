# Where the rotated fan stand ends

The maximum X of the [stand](../app/fan/stand.blood) in each of these four poses occurs on the bottom rim. Open CASCADE 7.9.3.1's `BRepBndLib.AddOptimal` box includes a point on the neck beyond the trim. Keep the original **FAILED** [STEP replays](step-oracle.md). A separate measurement on the same bytes agrees with the rim to within 10⁻⁸ mm. Blood's imported mesh is within the existing 0.01 mm limit.

Rotate the default stand about (1, 2, 3) through the origin and then translate by (41, −72, 5) mm. These values are for the first export after rotation. The last column measures the overestimate relative to the physical support, in mm.

| Turn | Blood X max | AddOptimal X max | Rim and external plane | Excess |
| ---: | ---: | ---: | ---: | ---: |
| −64° | 119.579772 | 122.916300 | 119.580478 | 3.335822 |
| −65° | 119.935000 | 123.570335 | 119.941558 | 3.628778 |
| −70° | 121.651939 | 126.694687 | 121.654091 | 5.040595 |
| −90° | 126.703115 | 136.151241 | 126.707431 | 9.443810 |

## A point on the solid and an upper bound

For rotation θ, write q = (1 − cos θ)/14, a = cos θ + q and b = 2q − 3 sin θ/√14. The rotated X coordinate of a point (x, y, 0) is 41 + ax + by. The original bottom circle has centre (0, 45, 0) and radius 45.6 mm. Its support is

```text
R = 41 + 45 b + 45.6 √(a² + b²).
```

The point in the direction (a, b) from that centre attains R. The independent import contains a complete circle through 2π with the same support. A partial arc would give only an upper bound.

For the converse, check **all** faces and trims of the imported solid. This argument uses the closed, valid stand and only the following surface types.

1. Each of 13 planes, 19 cylinders and six truncated cones is linear along a ruling. Extend that line in both directions within the face. At least one end on a trim has X at least as large as the starting point. The cone radii stay positive throughout their parameter ranges.
2. The two non-rational bicubic neck panels have 1,225 and 1,120 knot rectangles. For each rectangle take the 4 × 4 active X poles. If the largest is below R − 0.001 mm, the convex hull excludes the whole rectangle. Otherwise check that all twelve adjacent differences along v are positive. The derivative is a weighted average of those differences scaled by positive knot factors. X strictly increases in v throughout each such rectangle, including up to shared knots. At any interior point reaching R the next small step in v would increase X. An actual maximum there must be on a trim.
3. Bound every spatial trim curve. Use endpoints for lines, the full circle for arcs, and the largest control X for polynomial splines. Also check each use of each edge on its face, including seams and holes. The independent imports had 190 to 196 oriented edge uses. For each polynomial trim in (u, v), enclose each knot span in the coordinate ranges of its active poles. Use endpoint ranges for straight trims. On a neck panel, take the largest X pole of **every** knot rectangle touching that box. This retains even a corner contact. On a plane, use affine bounds or project its circular trim directly. On a cylinder or cone, X at fixed u is affine in v. For each end of the v interval maximize A cos u + B sin u over the u interval, checking both ends and any representative of atan2(B, A). Include the constant X term at that v.

The table gives conservative bounds in mm across the original and repeated exports. The fourth column bounds the neck trims evaluated on the panels. The fifth covers all ruled-face trims except the two uses of the supporting circle. The last covers all spatial lines and splines. All upper bounds are rounded up.

| Turn | Rectangles needing a derivative check | Smallest pole increase, rounded down | Neck trims | Other ruled trims | Lines and splines |
| ---: | ---: | ---: | ---: | ---: | ---: |
| −64° | 63 | 0.795 | 119.284 | 119.245 | 118.771 |
| −65° | 67 | 0.798 | 119.659 | 119.342 | 118.881 |
| −70° | 82 | 0.796 | 121.279 | 119.723 | 119.258 |
| −90° | 180 | 0.668 | 125.790 | 123.644 | 123.632 |

Some imported trim endpoints overrun the outer knot by less than 2 × 10⁻⁸ of that span. In local coordinates the sum of absolute bicubic Bernstein weights is at most S = (1 + 4 × 10⁻⁸)⁶ there. For coefficients bounded in magnitude by M, clamping to the span changes the value by at most 2M(S − 1). With |X| below 200 mm that gives less than 0.0001 mm. The same bound for the derivative in local v, with coefficients below 1,200 mm in magnitude, gives less than 0.0006 mm against a minimum positive derivative above 1.58 mm. The 0.001 mm margin in step 2 is internal to this proof. Replay tolerances are unchanged.

As a cross-check, on the second panel at v = 1, near u = 285.367109, 284.655374, 281.227749 and 268.757858 respectively, X matches the larger box limit to within 0.000001 mm. The face classifier reports `OUT` at all four points. At −67° the removed material also projects farther but the original box is correct. The presence of a trim alone cannot diagnose an overestimate.

The rim also wins at −95° and −100°. At −100° the unrefined trim boxes are too loose. For each high rectangle write d for the lower bound on the derivative in local v and t for the largest local v reached by the trim box. Subtract d(1 − t) from the full rectangle's X bound. That leaves the neck trim below 127.861 mm, with the rim at 127.920093 mm. If a trim or an interior maximum remains unresolved, the argument gives no answer.

## Reproduce and challenge the result

Run `blood test --release -k "stand rim support"`. The [regression](../app/fan/stand_bounds_tests.blood) evaluates the independent formula, checks the true faces and spatial edges before serialization, and reads the actual STEP text at 0.01 mm to compare the mesh used by replay. It requires an uncut neck point over 3 mm beyond the rim. At +37° a corner extends past the rim, so the proof must refuse that pose. A separate bicubic with all four boundaries at X = 0 reaches 1.125 mm at its centre. The derivative check must refuse a claimed 1 mm upper bound.

For an independent measurement use the [external-plane check](freeform-exchange.md) on an unmeshed import. Let D be four times the largest absolute box coordinate, at least 4 mm. For each signed coordinate axis place a square plane at signed distance D with half-width D. Use `BRepExtrema_DistShapeShape` with deflection 10⁻⁸ mm. Require a solution and agreement within 10⁻⁶ mm between the witness coordinate on the solid and sign × (D − distance). Use the six witness coordinates in a **separate** record. Retain the file digest, diagnostic messages, kernel version and all other measurements.

```sh
./target/bw oracle --step stand.step --replay stand.occt.json
./target/bw oracle --step stand.step --replay stand.support.json
```

For each angle, record the original export and three [read and retrace cycles](step-retrace.md). The 16 original records at `0d47ba6` and 16 at `8e14471` all failed on the box. With separate external-plane measurements all 32 bounds checks pass. The first set retains 16 **INCOMPLETE** verdicts due to seam warnings. The second has 13 **PASSED** and three **INCOMPLETE** at −64° on cycles 1–3.

The conical seam correction at `2f31815` changed those three exports. The other 13 STEP digests and their OCCT records matched exactly. All 16 final files still **FAILED** on the original box check and **PASSED** with external planes. The largest coordinate discrepancy in the 35 external-plane comparisons across revisions was 0.006558 mm rounded up. No failed measurement was replaced or reclassified.

Five first-export controls at −100°, −95°, −67°, +37° and +103° passed both measurements. Their boxes agreed within 0.000001 mm on all six coordinates. The last two poses have support beyond the foot and the rim proof refuses both.

Two negative replays used the first −90° file at `8e14471` (SHA-256 `5c2cb2fd0c1272bbe523aea3bdb96e5111d15900136644ccb34bb107437bbdfe`). Adding 0.02 mm to its measured maximum X failed `bounds_mm` by a total difference of 0.024315 mm. Substituting the −70° record failed `step_sha256`.
