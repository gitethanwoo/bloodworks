# Cubic STEP edges on extrusion surfaces

For a single traced part, use `step_with_pcurves` to add matching 2D paths on supported extrusion faces.

```blood
let b = bw.step.trace(solid)?
let file = b.step_with_pcurves("arm")
```

The ordinary `b.step("arm")` and `bw.step.assembly(...)` retain their existing behavior, including the cylinder treatment.
The optional writer keeps the same 3D curves, surfaces and edge uses.
Each qualifying edge references one AP214 `SURFACE_CURVE` with `.CURVE_3D.` as the master representation.
One or both incident faces supply a `PCURVE`. Each references the same surface entity as its `ADVANCED_FACE`.
A reader that ignores the 2D paths can still reconstruct them from the primary edge.
Programs that assume a direct spline reference on every `EDGE_CURVE` may need the ordinary file.

## Why the two distances differ

At an edge parameter `t`, a curve-on-surface check measures the distance from the point `C(t)` to the lifted 2D path
`S(u(t),v(t))`. The closest point of the surface can be much nearer. A reader may fit its own 2D spline when given only
the 3D curve.

For example, the original sconce arm's channel front (face 68, edge 198, `#9449` and `#3260` in that export) has
`x = 22 − 44v`. The clipped 3D spline has eight spans and 18 poles. Open CASCADE 7.9.3.1 reconstructed a 47-pole 2D
spline with different span boundaries. Near `t = 0.217734`, the lift missed by 0.000334357 mm. Using `(22 − C.x)/44`
for `v` alone reduced that error below 3 × 10⁻¹⁴ mm. The largest sampled distance after independent projection of the
3D curve onto the support was 5.7 × 10⁻¹⁴ mm. Its plane mate agreed just as closely.

## How a path qualifies

The support must be an open bicubic of the form `S(u,v) = A(u) + vD` on the unit square with one V span.
Every V row must have the controls `Aᵢ + jD/3`. For each U span, splitting the quadratic profile derivative at half
and checking the signs of the projected controls rules out a stationary profile perpendicular to the ruling.
The input still needs to be a sound traced part.

For a clipped or refined cubic edge, try `u(t) = t` or `u(t) = −t` for reversed knots.
Use the edge's own clamped knot vector, with double interior knots.
The U controls are the signed Greville abscissae, the averages of three consecutive knots.
The V controls are `dot(Cᵢ − A₀, D) / dot(D,D)`.
They must lie strictly inside the span and vary along the cut.
This projection only proposes the path. The following polynomial checks decide whether to write it.

* Check each omitted Bézier joint against the weighted average of the two neighboring handles using the actual knot widths.
* Walk the union of the edge and profile knot intervals in order. Restrict each cubic to each common interval using endpoint
  values and derivatives. Compare all four Bernstein controls of `C − vD` and `A(±t)`. The convex hull property bounds
  the residual everywhere on that interval, including intervals too short to show up in uniform sampling.
* Allow less than 10⁻¹⁰ mm for each row, joint and span comparison. Limit control lengths and ruling length to 4096 mm,
  speeds to 4096 mm per parameter unit and knot widths to at least 10⁻⁶. These bounds leave room for decimal rounding.

In particular, let δ = 10⁻¹⁴ cover each normalized knot and UV coordinate at 14 decimal places.
Matching the same fractional position in the original and written spans shifts the parameter by at most δ.
The linear U spline differs from the one built from the written knots by at most 2δ, by the same convex hull property.
Including the profile knot shift gives at most 4δ times the profile speed in space. V rounding adds at most δ times
the ruling length. A hidden joint's knot weight changes by at most `2δ / (h₁+h₂−2δ)` for adjacent span widths
`h₁,h₂`. The distance between its handles is bounded by `4096(h₁+h₂)/3`.
These contributions and the control checks together stay well below the existing 10⁻⁷ mm coincidence tolerance.

Unsupported edges keep their ordinary representation. This includes closed rims, moved endpoints, ambiguous
incidence, constant heights, charts already assigned and curves failing any coefficient check. An eligible face
needs one loop with at least three uses and a plane or single-loop free-form mate. Repartitioned parts, open sweeps and
special patch seams skip this path. At most 65,536 faces and edges each, 256 spans per row and 16,384 examined knot
entries per part are considered. Once the work limit is reached the remaining edges keep the ordinary form.

## Checks and residual errors

Run `blood test --release -k "ruled UV" pkg/step`. The shared-edge example has
`0 ≤ x ≤ 12`, `0 ≤ y ≤ 2 + 2u + u²`, `0 ≤ z ≤ 6 − 4u + u³`, `u = x/12`.
Integrating the product gives 160.8 mm³. Open CASCADE measured 160.79999999999995 mm³ with six faces, twelve edges,
24 passing edge uses and no transfer warnings. The tests also cover reversal, clipping, a rotated tapered sketch,
invalid incidence, a perturbed handle, an inconsistent joint and the work limit.

For the default sconce arm in its CAD frame, the ordinary and optional files gave these independent measurements.

| Measure | Ordinary | With parameter curves |
|---|---:|---:|
| Bytes | 832,784 | 991,852 |
| Uses exceeding the imported edge tolerance | 42 / 482 | 12 / 482 |
| Face 68, edge 198 lift error in mm | 0.000334357 | 3.57 × 10⁻¹³ |
| Open CASCADE volume in mm³ | 217046.676498 | 217046.676703 |
| Faces, edges, wires | 96, 241, 110 | 96, 241, 110 |
| Transfer warnings | 0 | 0 |

Independent rational arithmetic on the written decimal knots and controls bounded all 42 new paths within
1.29 × 10⁻¹² mm. Both inputs passed the text audit. Bloodworks read one part with no notes and retraced
96 faces, 231 edges and 155 corners. Rewriting either input with the same option gave identical bytes.
Both retraces lost two explicit mouth seams, so Open CASCADE supplied two missing seams on each rewrite.

Projection checks used a grid of 1,025 points per distinct face and edge, supplemented by knots, quarter spans
and near-end samples. Local maximization and a second surface projector checked the largest gaps.
The remaining twelve flags include eight actual edge deviations exceeding the imported tolerance.
The figures below are observed maxima in mm. They are separate from the all-span bound on the added paths.

| Remaining uses | Count | Largest 3D support gap | Largest lift error |
|---|---:|---:|---:|
| Channel roof 67, edges 187 and 191 | 2 | 6.3391 × 10⁻⁶ | 6.3401 × 10⁻⁶ |
| Chamfers 48, 50, 53 and 55 | 4 | 4.6604 × 10⁻⁶ | 4.6606 × 10⁻⁶ |
| Spigot bore 64, edges 177 and 178 | 2 | 1.0676 × 10⁻⁶ | 2.7247 × 10⁻⁶ |
| Cylinder mates 94 and 96, edges 177 and 178 | 2 | 2.1930 × 10⁻⁷ | 2.7220 × 10⁻⁶ |
| Ellipses on 94 and 96, edges 239 and 240 | 2 | < 8 × 10⁻¹⁵ | 9.1082 × 10⁻⁶ |

The observed physical gaps are within the engine's 10⁻⁵ mm fitting limit. The option changes no fitting tolerances.
