# Project or pull a 3D curve onto a face

Use `face.project(curve, direction, tolerance)?` to cast a **forward ray** from each position on a [3D spline](freeform.md). Direction magnitude has no effect. The ray includes its origin. Use `face.pull(curve, tolerance)?` for the **shortest distance** to the retained face, including its edges. Both calls work on `Nurbs`, [Trimmed](trimming.md) and [PeriodicSurface](periodic.md). A periodic source curve can be cut to one turn with `clamped()?`.

## A line over a hole

Inside `bw.solid` the short names below work directly. In another package prefix the types and `v3` with `bw.solid.`.

```blood
let k = Knots.uniform(1,2)?
let panel = Nurbs { u: k.clone(), v: k.clone(), net: [
    v3(0.0,0.0,0.0), v3(0.0,10.0,0.0)
    v3(10.0,0.0,0.0), v3(10.0,10.0,0.0)
] }
let face = panel.trim(Sketch.rect(width: 1.0,depth: 1.0,at: (0.5,0.5))
    .hole(Sketch.circle(radius: 0.2,at: (0.5,0.5))))?
let line = Spline { knots: k, points: [v3(1.0,6.0,3.0),v3(9.0,6.0,3.0)] }
let shadow = face.project(line,V3.Z.scale(-1.0),0.005)?
let nearest = face.pull(line,0.005)?
```

The vertical shadow stops at x = 5 − √3 mm and resumes at x = 5 + √3 mm. The nearest path follows the upper rim between these stations. At t = 0.5 the nearest point is (5, 7, 0) mm, √10 mm from the line. Moving the line to y = 5 mm puts its midpoint directly above the centre of the hole. Every point on the rim then ties and the pull reports an error.

## Reading the result

`Projection.spans` partitions the original source parameter range in increasing order. `start` and `end` are source parameters, including when the input knots span a range other than [0,1].

| `span.kind` | Interpretation |
| --- | --- |
| `.Single` | One path on this interval. |
| `.Multiple` | Each entry in `span.curves` is a separate path. A ray may meet several sheets. A pull may have several equally near points. |
| `.Miss` | No forward hit in the open interval. A rim can still belong to an adjacent path. |
| `.Uncertain` | The solver could not bound a continuous link, for example near the appearance of a fold. No path is supplied over this interval. |

Check `result.ambiguous` for multiple hits or observed ties, including at a single station, and `result.uncertain` for unresolved intervals. A complete single path needs both flags clear and one `.Single` span. Never join paths across a gap or a change of sheet. Ray branches begin in order of increasing distance. After that the tracer matches them by proximity in parameter space. Pull candidates within 10⁻¹⁰ mm of the best distance at a station count as tied.

Each `ProjectionCurve.points` entry gives the original `t`, target `u` and `v`, target position `p` and `distance_mm` from the source. For a parameter between entries use `path.uv_at(t)?`, then evaluate the face there. This can follow a curved trim where a straight UV chord would cross a hole. The XYZ polyline approximates that path. Periodic UVs continue through the seam and may leave the first period. Pass them to `PeriodicSurface.at`, which wraps them. A clamped copy has two ordinary edges at the cut.

## What the tolerance bounds

Tolerance defaults to 0.02 mm and accepts 0.0001 through 10 mm. On each resolved link the mapped UV path stays within tolerance of its XYZ chord at the corresponding source parameter. For a projection it also stays within tolerance of the forward ray. For a pull the distance from the source exceeds the minimum distance by at most the tolerance, subject to the numerical root search below. Near a tie two points far apart can have almost identical distances. A distance bound alone cannot identify which sheet to use.

The solver extracts rational Bézier spans from the original knots. For a homogeneous position X with positive denominator W, it bounds chord deviation by the largest Bernstein coefficient ratio of X − W times the chord to W, after raising both to the same degree. UV links split at knots and periodic seams. Mapped lines, arcs and cubic trim segments use rational polynomial composition.

For a pull let A and B be the source endpoints and D and E their two nearest feet. At fraction r, squared distance from the source chord to any fixed point is the endpoint interpolation of the squared distances minus r(1−r)|B−A|². Minimizing over the surface gives a lower bound. The candidate chord has the corresponding subtraction r(1−r)|(B−A)−(E−D)|². The solver compares these bounds in mm, adds the target chord deviation and twice the source chord deviation, and subdivides until the sum fits. A midpoint check also tests branch continuity.

## Numerical limits and evidence

The station search uses the two ray-normal equations or both derivatives of squared distance. Bernstein coefficient ranges discard empty boxes. A bound on the preconditioned Jacobian establishes at most one root in a box before Newton refinement. Pull also searches domain borders, creases and trim curves, including corners. The directional tracer solves for rim crossings before sampling and checks for possible folds and changes of forward depth between stations.

These geometric bounds assume exact arithmetic and successful numerical root isolation. Computation uses double precision. There is no interval rounding certificate or guarantee of finding every nearest-sheet exchange between stations. Tangencies, coincident projected boundaries, isolated corner contacts, nonisolated stationary sets and ill-conditioned inputs can return an error. A projected station with a ray residual above 10⁻⁹ mm is rejected. Split the input near the contact or change the direction. Limits include 4,096 source spans, 24,000 extracted surface controls, a weight range of at most 10⁸, 100,000 trace intervals and a separate combined work limit. Degree and trim complexity affect cost.

Run `blood test --release -k projection`. [Reference paths](../pkg/solid/project/project_tests.blood) cover clipped oblique rays, folds, sub-tolerance holes, a retained circular rim and a periodic seam. [Adversarial cases](../pkg/solid/project/challenge_tests.blood) include a shallow triple hit, a hidden tangent, a short fold crossing, a switch of nearest sheets, a crease, a cubic trim and a rational quarter cylinder checked against independent formulas. These are internal analytic checks. External CAD comparison remains open.
