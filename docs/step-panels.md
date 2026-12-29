# Two open STEP faces for a closed bicubic wall

The desk fan stand has a fitted neck between its column and strap. The first and last rows of the neck meet in position, but their U derivatives differ. This is a C0 closure. A reader that forces the entire surface to be periodic can change the join. Bloodworks can instead write two open, clamped bicubic faces sharing the original join and a second V curve. Both keep the wall's name and sense.

## When the writer splits a wall

The [planner](../pkg/step/panels/panel_plan.blood) starts with the [single seam](step-patch-seam.md). It considers one named U-closed wall per part. It tries the interior U knot nearest the midpoint of the parameter interval, choosing the lower knot in a tie. Each half must contain at least two spans and be open in both directions. Failure of any extra check leaves the single seam in place.

* The complete lower spline must coincide with the bottom border and have an opposite use on a cylinder. Its original vertex stays fixed. The cylinder can carry a separate rim or the existing [column seam](step-column-seam.md).
* The upper chain must meet the cuts on two distinct open spline edges shared with distinct conical faces. On each edge, the seven controls of the two incident cubics must agree with the corresponding border controls within 10⁻⁹ mm. The [degree-six residual bound](../pkg/step/seams/cross_cone.blood) covers every span of the three divided splines on their analytic neighbors.
* Both V curves must pass the [same separation test](../pkg/step/seams/patch_clear.blood). The projection along each chord advances strictly. A bound on the transverse slope separates the adjacent strips from the curve. All other cells and unrelated trim spans must clear its control box. Each remaining upper trim also has to miss the opposite half's cell boxes. The planner can check each cubic separately when a whole edge box is inconclusive.
* One additional opening is allowed. It must be a closed cubic spline on a different cylinder with an isolated original vertex. The [bore check](../pkg/step/seams/cross_patch.blood) bounds the entire opening against that cylinder and the assigned half. Its control box must [clear every cell](../pkg/step/panels/panel_clear.blood) on the other half. An ambiguous assignment stops the split.

The geometric clearance is `FIT` (10⁻⁵ mm). The limits are 160,000 wall controls, 40,000 knots across the original trim edges, 4,000 knots on the optional opening and 640,000 cell comparisons for the upper chain. These are sufficient conditions for dividing an existing trimmed wall. A safe cut at some other knot can go unused.

## What changes in STEP

Let P and Q be the handles beside an interior double knot with adjacent interval lengths a and b. Its implicit cubic joint is `(b P + a Q) / (a + b)`. The writer reconstructs that joint using the knot intervals as written. Applying the same operation across the surface gives the row at the interior cut. Each half keeps the original parameter values, with multiplicity four at its ends and two at its interior knots. All original retained controls stay in place. This is knot insertion on the fitted geometry, with the usual STEP decimal rounding.

The [writer](../pkg/step/panels/panel_write.blood) gives the new edges and vertices the following names. `before` and `after` refer to increasing spline parameter, even if the face traverses that edge backwards.

| Edge names | Path or inserted vertex |
| --- | --- |
| `panel seam` | Original lower vertex to `panel start` along the common end row |
| `panel divide` | `panel base` to `panel end` along the interior row |
| `panel base before`, `panel base after` | Lower spline divided at `panel base` |
| `panel start before`, `panel start after` | First upper spline divided at `panel start` |
| `panel end before`, `panel end after` | Second upper spline divided at `panel end` |

Each longitudinal edge has opposite uses on the two faces. Neighbors traverse both pieces of a divided spline consecutively. On a seamed column, the base pieces sit between the two uses of its generator. Relative to the original trimmed wall this adds one face, five edges and three vertices. Relative to the single seam it adds one face, three edges and two vertices.

## Reading and checking

The [reader](../pkg/step/panels/panel_read.blood) checks the actual loops, shared vertices, edge directions and neighboring surfaces. The [geometry checks](../pkg/step/panels/panel_proof.blood) require matching clamped knots, control rows and removable joints. Only the interior row is removed. The original closure keeps its two end rows and independent handles. After the shell passes agreement and meshing, both sets of triangles refer to one restored surface. Unproven pairs remain separate.

The [text audit](../pkg/io/step_panel.blood) independently checks the topology, [control nets](../pkg/io/step_panel_net.blood), analytic neighbors at the spline knots and opening assignment before accepting the extra entities. Labels alone cannot justify a count change.

Run `blood test --release -k panel`, `blood test --release -k "STEP patch seam"` and `blood test --release -k "column seam"`. The [quadratic flare](../pkg/step/panels/panel_tests.blood) exercises an unseamed cylinder and a mismatched cone. The [stand tests](../app/fan/patch_seam_tests.blood) cover reflection, reversed edge parameters, re-export, a blind pocket across the second path and an opening moved to the wrong face. The [reader tests](../pkg/step/panels/panel_read_tests.blood) include an unequal split and a crease at the divide.

To reproduce the direct export, run `blood run fan.main --release -- ./target/fan --no-pictures --fresh` and inspect `target/fan/step/stand.step`. OCCT 7.9.3.1 imported this stand without a periodicity warning. Re-exporting the natively imported stand retained the two panels. In the initial test OCCT added seams on the hollow roof and motor cable hole side after re-export. The later [bore start check](step-retrace.md) preserved both seams through three native round trips of the standard stand without changing the first export.
