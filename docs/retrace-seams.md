# STEP re-export of closed drill and fillet rims

A round trip through `bw.step.read(text, 0.01)`, `bw.step.trace(part.solid)` and `b.step(part.name)` used to leave five periodic faces without a seam across three parts. Open CASCADE added edges on transfer. Two decisions about where a closed curve starts caused the loss.

## Drills through cylindrical walls

The [tracer](../pkg/step/trace.blood) usually starts a ring at the sample nearest the frame's starting direction. On the sconce arm that point missed the grub screw cylinder by 1.026 × 10⁻⁷ mm. [Corner settlement](../pkg/step/settle.blood) can leave such a point alone at `MEET` (2 × 10⁻⁶ mm), while a [seam generator](../pkg/step/seams/cross_seam.blood) requires `SAME` (10⁻⁷ mm). The first sun lost the bend between the two ends of its set screw hole for the same reason.

For a cornerless ring on two analytic cylinders, both walks identify the smaller cylinder as the drill. Its axis must cross the host axis at right angles. A start within `SAME` of both surfaces stays put. Otherwise the tracer can choose another existing sample **before** fitting the curve.

- All samples must meet the drill within `MEET` and the wall within the spline fit tolerance `FIT` (10⁻⁵ mm). The new start must meet both within `SAME`.
- The wall's radial normal must keep the same sign along the drill. Successive radial directions about the drill must advance by less than a quarter turn in one direction for exactly one circuit. The search stops after 40,000 samples.
- Keep the other walk's ordinary start if it qualifies. Rank replacements by proximity to the host cylinder's starting direction, breaking ties with the drill's direction and then the sample index. If the checks fail, keep the ordinary choice. The writer still checks the fitted spans and the proposed cut.

The arm keeps its two original spline markers. On the first sun a different valid sample can start the inner rim after the first read. The [existing bicubic rule](step-retrace.md) and cone tolerances are unchanged.

## Two walks on a faceted drill

On a direct trace the polygon around a drilled hole can circumscribe its cylinder. The flats are tangent but their vertices can miss the cylinder by much more than `FIT`. Each grub screw rim on the arm has 44 such samples. Turning the part changed the preferred start on one side of each rim. If the opposite walk also chose a start before the first walk reached its mark, one closed spline became two open splines.

The [tracer](../pkg/step/weave.blood) now keeps the first mark when a [second check](../pkg/step/cylinder/facet_rim.blood) proves that both walks cover the same coarse ring. It accepts only a smaller radial drill through the axis of a larger bore. The axes must intersect within `SAME`, be perpendicular within 10⁻¹² and the radii must differ by more than `FIT`. The two walks must be exact reverses around one marked vertex with just those two supports. Every incident border triangle must face inward and lie on a tangent plane within `SAME`.

At least one raw point must miss a support by more than `FIT`. Every point must settle under the ordinary movement limit and then meet both cylinders within `SAME`. Along a generator of the drill, squared distance to the host axis is quadratic. Requiring the same strict derivative sign keeps the whole walk on one branch. The raw and settled samples must both make one monotone circuit in the same direction with steps below a quarter turn. The check stops at 40,000 sides. Any failed check leaves the existing starts alone. Curve fitting and the writer's generator checks still apply.

## Slotted cylinder beside a fillet

On the fan rotor, the two full circles of the hub fillet acquired 96 and 92 samples. The two nearest starts no longer lay on a common meridian.

The [window check](../pkg/step/seams/slot_seam.blood) first finds a generator clear of every arc and cubic control hull. A missing meridian can be established there only for the cylindrical case. Both parallels must be complete circles with isolated markers. The two free ends must have verified planar neighbours. Both existing starts must still lie on the fillet, differ in azimuth and be untouched by any earlier cut. The [fillet check](../pkg/step/write_seam.blood) must accept the short directed arc in the proposed direction. The writer changes the starts of three complete circles together. It leaves the supports and window curves in place.

## Checks and limits

Run `blood test --release -k retrace`. The [arm](../app/sconce/retrace_tests.blood), [first sun](../app/actuator/retrace_tests.blood) and [rotor](../app/fan/retrace_tests.blood) cover three successive re-exports. Negative controls exercise [drill branch, winding and residuals](../pkg/step/retrace_tests.blood), [shared markers and wrong neighbours](../pkg/step/seams/slot_tests.blood), and a rotor without a clear generator.

Open CASCADE 7.9.3.1 reported one valid shell per part and zero transfer warnings on every new pass. These counts match the direct export. Volume changes compare each re-export with its direct source.

| Part | Previous repairs on first re-export | Faces / wires / edges / vertices | Largest absolute volume change (mm³) | Radial error bound (mm) |
| --- | ---: | --- | ---: | ---: |
| Arm | 2 | 96 / 110 / 241 / 155 | 0.0000754 | 1.434 × 10⁻⁶ |
| First sun | 1 | 78 / 83 / 227 / 152 | 0.000000982 | 8.133 × 10⁻⁶ |
| Rotor | 2 | 58 / 77 / 134 / 89 | 0.0000206 | 1.420 × 10⁻⁶ |

The last column bounds every cubic B-spline use on a cylinder in the direct part and all three passes. The independent check converted each imported curve to Bézier spans. It used exact fractions of the Open CASCADE coefficients, including the reader's numerical rounding.

For each span, project its four controls perpendicular to the axis and measure the vectors `dᵢ` from the projected centre. The degree-six Bernstein coefficient of squared radius at index `k` is the sum of `(dᵢ · dⱼ) C(3,i) C(3,j) / C(6,k)` over `i + j = k`. After two bisections per span, every coefficient lay strictly between `(radius − FIT)²` and `(radius + FIT)²`. Convexity gives the same bounds throughout each span.

Across the [main](step-validation.csv) and [additional](step-extended.csv) inventories, 232 distinct inputs covered 365 paths. Of the normal re-exports, 219 matched the earlier bytes. The 13 changes account for all 28 repair warnings on 17 paths, including repeated files and assemblies. The arm's optional pcurve export also changed. Rebuilding 262 direct exports of the three product families reproduced the previous bytes.

All nine changed assemblies completed pair checks. The five sconces had no positive overlaps. The fan retained eight existing pairs and each actuator retained 35, including the set screw in the first sun. Those four assemblies still fail the interference verdict.

A [separate trim audit](step-face-audit.md) found no sampled seam use above its imported edge tolerance. Other uses still exceed it. On the direct and first re-exported arm, 42 uses exceeded it at equal parameters. The count off the entire edge rose from 40 to 42. The first sun and rotor retained 3 and 56 whole-edge disagreements respectively.

On the [tilted and mirrored arms](../app/sconce/retrace_tests.blood) each direct file previously needed two seam repairs. Both now retain two closed drill rims and two mouth seams. Ordinary and [tight](edge-fidelity.md) exports and their first rewrites all passed Open CASCADE and oracle replay with the same topology as the arm above. The radial bound across those eight files was 1.068 × 10⁻⁶ mm for ordinary traces and 5.965 × 10⁻⁸ mm for tight traces. Direct ordinary volumes differed from the untransformed reference by less than 2.28 × 10⁻⁷ mm³.

All 262 product exports matched their bytes before this change. Among the nine additional arm controls in [the edge study](edge-fidelity.md), only the tilted and mirrored direct exports changed. The 121 mm width still needs a seam on the spigot bore itself. Both drill rims there already have single starts. [Negative controls](../pkg/step/cylinder/facet_rim_tests.blood) cover non-tangent, damaged, offset and tilted cuts, extra markers and insufficient settlement allowance.
