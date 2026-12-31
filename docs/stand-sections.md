# Partial refinement of analytic sections

A large blend can prevent [a tight trace](edge-fidelity.md) of a complete
part. To tighten individual cubic edges where the evidence is sufficient,
inspect the report from `bw.step.trace_sections`.

```blood
let t = bw.step.trace_sections(solid, slack: 0.2)?
let file = t.brep.step_with_pcurves("stand")
```

Each cubic appears once. `tightened` and `preserved` list edges that meet
the 10⁻⁷ mm distance bound on both supporting surfaces, respectively
after a refit and unchanged. Each `refused` entry has an `edge` and a
`reason`. That edge retains the ordinary cubic without the tighter guarantee.
Every index starts at zero in `t.brep.edges`. These lists exclude lines
and conics. Use `trace_with_tight_splines` when every cubic must qualify.

The optional `slack` limits travel from a facet corner in mm during the
initial trace. Refinement keeps those corners, face uses, and edge
numbers. Errors in the initial trace or final solid checks fail the call.
The ordinary trace and writer are unchanged.

## What a refit must show

* Both supports must be eligible planes, cylinders or cones. The
  [same whole-span tests](edge-fidelity.md) bound the old cubic within
  10⁻⁵ mm, the replacement within 6 × 10⁻⁸ mm and the displacement from
  reconstructing omitted joints below 10⁻⁹ mm. At most four rounds
  subdivide offending spans. Each curve can have at most 256 spans.
* On each old span let `d` be its unit chord and `A, B` the affine
  gradients of the two implicit quadratics, scaled by one half for
  cylinders and cones. Use the normal for a plane. The determinant
  `(A × B) · d` has to keep one strict sign for every pair of Bézier
  controls. Bilinearity extends the bound to the whole hull. Reserve
  `δ (|A| + |B| + δ)` at each pair, with `δ = 4 × 10⁻⁵ mm`.
  Each gradient changes by at most `δ` within the allowed displacement
  because the squared cone slope is below 3.
* Two solutions in this enlarged hull with equal chord projection would
  have a difference perpendicular to both gradients at their midpoint
  and to the chord. The determinant excludes that ambiguity. Both old
  and new controls must advance along each old chord. Match a complete
  group of new spans to each old span in order and bound the entire
  paired path displacement below 9.9 × 10⁻⁶ mm. A failed test or exhausted
  work budget leaves the old cubic in place.

The distance bound concerns the two surfaces. Face trimming, solid
consistency and imported parameter curves have separate checks.

## Optional surface paths

On a part with a split periodic patch, `step_with_pcurves` can pair a
bounded analytic edge with one degree-six path per face. It projects
onto the written plane frame or uses the [angular construction](drum-uv.md)
on each round face. Open pairs cover cylinder–cylinder, cone–cylinder
and cone–plane. A closed aperture must traverse one turn on a seamed
inward cylinder and close on its cylindrical or conical host. The
writer leaves split edges and unsupported curves alone.

The `SURFACE_CURVE('section cut',…)` record keeps the supplied 3D cubic
primary. The [STEP text audit](step-seams.md) follows both charts to the
same shell, matches the knots, and counts the extra surface references
only for the corresponding owners. When rejoining panels across a column
with a wrapped hole, the reader reconstructs both charts in the stored
frames in mm and radians. A wrong surface, coordinate system, knot,
control or closure prevents that join.

## Stand measurements

Run `blood test --release -k "analytic sections"` for the native controls.
For `fan.Params {}.stand()?`, 31 cubics tightened, two already met the bound
and 14 were refused. The 33 qualified cubics went from 544 spans to 1,538,
at most 188 on any edge. The ordinary, partially refined and paired files
were 1.29, 1.50 and 2.92 MB respectively. Comparing the two writers
on each trace, all 52 written spatial cubics including the panel cuts
had identical control coordinates and knot records in edge order.

Open CASCADE 7.9.3.1 imported a single valid solid and shell with 40 faces,
55 wires and 95 edges, without warnings. The [face check](step-face-audit.md)
measured 190 uses, with 4,096 intervals on B-spline paths plus knot probes.
These are samples of the imported geometry.

| Stand at original placement | Above edge tolerance | Off the whole curve | Peak separation (mm) |
| --- | ---: | ---: | ---: |
| Ordinary trace, either writer | 60 | 45 | 4.182 × 10⁻⁵ |
| Partial trace, ordinary writer | 48 | 14 | 8.893 × 10⁻⁶ |
| Partial trace, paired writer | 17 | 14 | 8.893 × 10⁻⁶ |
| Native read at 0.01 mm, partial trace, paired writer | 17 | 14 | 8.559 × 10⁻⁶ |

The spatial refit alone exposed two new above-tolerance uses as imported
edge tolerances fell. Both cleared with paired paths. Comparing the first
and third rows, 43 uses cleared, none became newly above tolerance, and
no edge tolerance increased. The same results held after turning 39.25°
about (1, 2, −3) and translating (21.1, −26.2, 33.3) mm, and separately
after reflection through the plane with that normal. Each paired export
also returned 39 native faces, 73 edges and 57 corners on readback.
Across all three placements and their re-exports, the 66 uses matched
by face pair and master interval stayed below 5.993 × 10⁻⁸ mm.

The rebuilt [volume oracle](step-oracle.md) passed 13 standalone replays
against these imports. They cover both writers on the ordinary trace,
the paired partial trace and its re-export at each placement, plus the
partial trace alone at the original placement. Maximum relative volume
difference was 2.073 × 10⁻⁸. Single-part replays skip interference.

## Why 17 uses remain

* Eleven uses touch the neck blend. Ten original cubics touch that
  patch. Its 335 spans around the column exceed the tight tracer's
  per-axis limit. There is a real gap too. At `(u,v) = (148.2438015689817,0)`
  the written rim has a radial residual of 1.793 × 10⁻⁷ mm on the
  cylinder of radius 45.6 mm centred at (0,45) in XY. The local check below
  explains why just increasing the span limit would be insufficient.
* Four uses are on two strap–lip edges whose fixed endpoint residuals
  reach 1.004 × 10⁻⁷ and 7.813 × 10⁻⁸ mm. Both exceed the working target.
* Two uses are on plane–cone edges where approaching both supports
  would exceed the allowed travel. At an old cubic midpoint let `f,g`
  be the signed distances to cone and plane, `n,m` their unit gradients,
  `c = n · m`, `r` the distance to the cone axis and `D = 10⁻⁵ mm`.
  A replacement point within `D` and within 10⁻⁷ mm of both surfaces
  requires
  `|f − c g| ≤ |n × m| D + (1 + |c|) 10⁻⁷ + D² / (2(r − D))`.
  This follows by subtracting the plane component in the cone's first
  derivative and bounding the radial norm's second derivative throughout
  the ball. Both witnesses give 8.896 × 10⁻⁶ mm against an upper bound of
  7.147 × 10⁻⁶ mm.

### Local check at the column rim

On the ordinary written stand, `panel base after` reverses the first
panel's lower row. Its negated knots match exactly and its 352 controls
agree within 2 × 10⁻¹⁴ mm. The witness is the midpoint of span 133
(counting from zero on that row). It lies **inside** the cylinder radius.

To repeat the numerical bound, reconstruct the double-knot joints along
each axis. Let `p` be that midpoint, `n` its radial unit vector in XY
and `d = 1.01 × 10⁻⁵ mm`, allowing both edge travel and surface error.
Start with all 335 × 7 bicubic cells. Discard each control box disjoint
from the axis-aligned cube of half-width `d` around `p`. Bisect surviving
cells at both parameter midpoints, pruning after each of ten rounds.
Only two boxes remain, both on the original boundary cell.

Across their controls `q`, the largest `n · (q − p)` is below
3.081 × 10⁻⁸ mm. The convex hull gives the same bound for the patch.
Within distance `d` of `p`, the second-order correction for radial
distance is at most `d² / (2 (45.59 − d))`, below 1.12 × 10⁻¹² mm.
The gap therefore stays above 1.48 × 10⁻⁷ mm. No curve staying within
the original travel limit can meet the working 6 × 10⁻⁸ mm bound on
both of these supports. This calculation concerns the existing fit
margin and the measured geometry only.
