# Compare STEP edges with their trims after import

**41 of 365 paths had a sampled disagreement above the imported edge tolerance.** All files matched the SHA-256 entries in the [main](step-validation.csv) and [additional](step-extended.csv) inventories. Of those 41 paths, 31 passed the original [replay](step-validation.md) and ten failed it. This extra measurement leaves those verdicts intact.

An edge has a spatial curve C(t). Each face using the edge also has a curve in surface coordinates, called a pcurve. For a common parameter t the face gives another point Q(t) = S(u(t), v(t)). The first check measures the distance between C(t) and Q(t). The second asks whether **any** parameter on the spatial curve can bring it within tolerance of Q(t).

In the offline audit tables, find the path and digest in `paths.csv`. Its `key` selects the measured counterexamples in `excursions.csv` and the excluded edge uses in `unavailable.csv`.

| Inventory | Paths | Edge uses tested | Degenerate uses excluded | Uses over tolerance at equal t | Affected paths |
| --- | ---: | ---: | ---: | ---: | ---: |
| Main | 40 | 75,426 | 21 | 518 | 20 |
| Additional | 325 | 45,958 | 20 | 345 | 21 |
| Total | 365 | 121,384 | 41 | 863 | 41 |

The counts cover 1,044 occurrences and 24,357 faces, including repeated exports. By digest, 33 of 232 had an excursion. Even with both parameter flags set, 32 cone poles and nine poles on surfaces of revolution had no 3D curve. Thirteen paths had these exclusions, seven with excursions and six without. On 318 paths every use was sampled and none exceeded tolerance. No other parameter data were unusable.

## What the distance to the whole edge shows

All 863 excursions had spline pcurves. They involve 714 edges, including cases where both incident faces disagree. Of the 14,470 uses on inner wires, 94 exceeded tolerance. None of the 8,014 seam uses did.

| Face | Spatial curve | Over at equal t | Off the whole edge | Within tolerance elsewhere | Unresolved |
| --- | --- | ---: | ---: | ---: | ---: |
| B-spline | B-spline | 444 | 418 | 20 | 6 |
| Cylinder | B-spline | 254 | 194 | 60 | 0 |
| Cone | B-spline | 88 | 70 | 18 | 0 |
| Cylinder | Ellipse | 46 | 46 | 0 | 0 |
| Torus | B-spline | 22 | 21 | 0 | 1 |
| Sphere | Circle | 8 | 8 | 0 | 0 |
| Plane | B-spline | 1 | 1 | 0 | 0 |
| **Total** | | **863** | **758** | **98** | **7** |

At least one sampled point was spatially off the edge on **39 paths**. Only the two warped exports had equal-parameter excursions with every sampled point still close enough to the spatial curve. Seven fan uses straddled the numerical uncertainty band.

- On [the inclined plate](ellipse-trim.md), the bottom ellipse is at z = 0. At t = 6.178874613603362 the cylindrical face gives z = 0.000596749 mm, independently ruling out a match anywhere on that ellipse at 0.0000001 mm tolerance. The measured nearest distance is about 0.000743672 mm.
- On `sconce/step/arm.step`, face 68, wire 1, use 5, t = 0.2177338026039925 gives 0.000334357 mm at equal t and about 0.000262165 mm to the entire spline. Of 42 affected uses, 40 show spatial separation.
- The largest equal-parameter difference was 0.001632344 mm on `fan/step/drum.step`, toroidal face 3, wire 1, use 3. Much of it is along the edge. In `fan/desk-fan.step`, the corresponding use was within tolerance elsewhere at its largest equal-t discrepancy. Another sample at t = 28.182050493522986 remained about 0.000009574 mm from the whole edge against 0.000001848 mm tolerance. Checking only each use's largest equal-t discrepancy would miss 80 spatial excursions.

## Recheck a saved measurement

Use [the face-curve replay](step-pcurves.md) with the exact archived file. It verifies the reader, digest, inventory and submitted samples. A collapsed edge without a measurable spatial curve cannot pass by omission. To see which repairs survived a fresh build or a read and rewrite, use the [matched retest](step-face-retest.md).

## Verification recipe

1. Read each original with Open CASCADE 7.9.3.1's XCAF STEP reader. Verify the digest before and after import and match occurrence, solid, shell and face counts. For each placed occurrence, visit faces, all wires and every oriented edge in explorer order, starting at one. A unique edge map is useful for grouping, but loses a seam use if used for traversal. Check the two opposite orientations and distinct UV lifts.
2. Require a nondegenerate 3D curve, `SameParameter`, `SameRange`, identical finite increasing intervals and a positive finite `BRep_Tool.Tolerance` on the edge. Track missing evidence separately. Evaluate `BRepAdaptor_Curve(edge)` and `BRepAdaptor_Surface(face).Value` at the UV from `BRepAdaptor_Curve2d(edge, face)`. Cross-check the lift against `BRepAdaptor_Curve(edge, face)` at both ends and the midpoint. Keep native placements and weights.
3. Include both endpoints. Uniform grids of 16, 64, 256 and 1,024 intervals found 534, 745, 829 and 861 uses above tolerance. Also check the combined spatial and UV knot intervals at their ends, quarters and midpoints, plus fractions 10⁻⁸, 10⁻⁶ and 10⁻⁴ from both ends of the edge. This found two more. Compare each distance directly to that edge's tolerance.
4. For each above-tolerance probe, project Q onto the local tangent and reevaluate C at the updated parameter, clamped to the edge. Up to three such steps give an attainable upper bound. Check the largest bounds first. A point lies within tolerance if any evaluated point of C is close enough.
5. To establish separation, bound the distance to **every** span of C. For a degree n polynomial Bézier span with controls Pᵢ and linear chord L, its deviation from the chord is at most maxᵢ |Pᵢ − L(i/n)| by the convex hull property. For a circle or ellipse use the major radius times the squared angular span divided by eight. Subtract this deviation from the point-to-chord distance for a lower bound. Bisect promising spans until the lower bound is within 2 × 10⁻¹⁰ mm of an attained distance. Allow 10⁻¹⁰ mm on each side for floating evaluation. Leave a straddling interval unresolved.

The first sweep made 129,007,571 evaluations including repeated probes. A further 4,096-interval check on all 14,307 spline pcurves left both the list of 863 uses and their spatial classifications unchanged.

The seven separate rotated controls reproduced both bad rim uses in each of six inclined cases and none on the round plate. The [revised cylinder trims](cylinder-uv.md) had zero excursions in 210 uses, with peak distance below 3.35 × 10⁻¹² mm. The inventories had identity occurrence frames and no rational spline flags. A separate rotated and translated rational cylinder exercised both parameter orders and opposite seam lifts a full turn apart. Clearing either parameter flag made the affected use unavailable.

These distances describe the imported representation at sampled points. They do not certify the intervals between samples, measure a two-way Hausdorff distance, establish which program introduced a discrepancy or change any replay threshold.
