# Four fillets on a fully skew saddle

Select the four straight edges of a saddle together. When the projected axes are oblique and **both** pairs of opposite edges have unequal slopes, each edge can take its own constant radius. The engine checks all four contact curves before it accepts the turn. Use `bw.blend.fillet` for a common radius or `bw.blend.fillet_sized` for different radii.

The [first test roof](../pkg/blend/saddle_skew_tests.blood) has a flat base, with `−12 ≤ X ≤ 12` and `−8 ≤ Y ≤ 8` in mm. Its top has world coordinates

```text
(X + 0.2 Y, Y, 14 + max(0.7 X, −0.5 X) − max(0.45 Y, −0.6 Y))
```

Name each quadrant by the signs of X and Y, with 0 for negative and 1 for positive. To round it with four different radii use

```blood
let at = bw.solid.ORIGIN
let part = bw.blend.fillet_sized(roof, edges: [
    bw.blend.Sized { between: ("slope 00","slope 01"), sizes: [(at,1.10)] },
    bw.blend.Sized { between: ("slope 10","slope 11"), sizes: [(at,1.00)] },
    bw.blend.Sized { between: ("slope 10","slope 00"), sizes: [(at,1.05)] },
    bw.blend.Sized { between: ("slope 11","slope 01"), sizes: [(at,0.95)] }
], tolerance: 0.002)?
```

A recess exchanges ridges and valleys. [Symmetric saddles](blend-turns.md) and [one asymmetric pair](blend-offset.md) keep their perpendicular axes and existing radius rules. An oblique frame with a symmetric pair, perpendicular axes with two asymmetric pairs, variable radii, incomplete rings, curved supports and setbacks remain outside this construction.

## How the cylinders meet

Work relative to the sharp vertex. The planes spanned by the two pairs of opposite rays intersect in the height direction Z. In the horizontal plane let A and B be the unit projections of one ridge and one valley. Their dual vectors satisfy `A*·A = B*·B = 1` and `A*·B = B*·A = 0`. The engine checks the four rays and outward normals against the graph

```text
P = X A + Y B + z Z       z = max(p X, −q X) − max(r Y, −s Y)
```

All four slopes must be positive. The [frame check](../pkg/blend/saddle_skew.blood) requires `|A·B| > 10⁻¹⁰`, `|p−q| > 10⁻¹⁰(1+p+q)` and the same separation for r and s. It refuses nearly parallel axes. With normalized parameters `u,v` in the unit square define

```text
a = −q + (p+q)u           b = −s + (r+s)v
N = Z − a A* + b B*      U = (A + a Z)/(p+q)      V = (B − b Z)/(r+s)
```

Write the tangent plane as `N·P = −H`. Each side of the square corresponds to one cylinder. Let ρ be its radius, positive for a valley and negative for a ridge. Let L linearly interpolate the lengths of the two endpoint normals. For any point C on the cylinder axis, `N·C = ρ L` since both end planes touch the cylinder. The tangent point `C − ρ N/|N|` therefore prescribes `H = ρ (|N| − L)` along that side.

All four offsets vanish at the corners. Interpolate them across the square and differentiate the plane equation to get its envelope.

```text
H = (1−u) left(v) + u right(v) + (1−v) bottom(u) + v top(u)
P = U H_u − V H_v − Z H
```

On a ridge the plane equation and its v derivative place P on the cylinder generator with normal N. On a valley use the u derivative. The entire seam is tangent. In projection onto `(p+q)A*` and `(r+s)B*` the surface is `(H_u, −H_v)`. Both diagonal derivatives are positive because the valley offsets are strictly convex and the ridge offsets strictly concave. The off-diagonal derivatives cancel in the quadratic form. Integration along any straight parameter segment proves that each projected chord has positive dot product with its parameter chord. The two ends stay distinct even when extended out along their cylinder generators, since these project onto the outward normals of the parameter square.

## Fit and clearance

The four rounds stay analytic cylinders. The [bicubic conversion](../pkg/blend/saddle_skew_fit.blood) uses position, both derivatives and the mixed derivative at each knot. Every summand of P is affine in one parameter. The two one-dimensional Hermite errors therefore add. For fourth derivative bound M and step h the position and derivative bounds are `Mh⁴/384` and `Mh³/24`. The combined position budget is 0.0000002 mm.

For one side let `e = |N₁−N₀|`, `d = |N₀×N₁|/e` and `k = e/d`. Then `|N| = d √(1+x²)` with `x' = k`. Differentiating gives bounds `|ρ| d kⁱ` times 1, 1, 3 and 15 for orders i from 2 through 5. Take the larger bound from the two valley sides as `Dᵢ` and the two ridge sides as `Eᵢ`. For `A₀ = max |U|` and `B₀ = max |V|` use

```text
|P_uu|   ≤ A₀ D₃ + (1 + B₀) D₂
|P_uuuu| ≤ A₀ D₅ + (3 + 2 B₀) D₄
|P_uv|   ≤ (1 + A₀) D₂ + (1 + B₀) E₂
```

Exchange the directions for v. A lower bound m on the least speed is the smallest side value of `|ρ| |N₀×N₁|² / max(|N₀|,|N₁|)³` divided by `√(|N_u|²+|N_v|²)`. Each direction gets at most `4 × 10⁻⁶ m` position error and `4 × 10⁻⁵ m` derivative error. Differentiating the other direction’s linear interpolation adds at most twice its position error. This keeps the derivative matrix error below `0.000068 m`.

The cylinder meshes use uniform angle steps. Along a side with turn angle θ the rate of change of the normalized slope with angle fraction is `θ |N|² / |N₀×N₁|`. The two opposite grids agree at both ends. Their difference is bounded by half the spread of the rate bounds. Interpolating the grids gives parameter spans h and k on each triangle. With second derivative bounds F, G and J in the u, mixed and v directions, the triangle error is at most `(F h² + 2 G h k + J k²)/8` by the variance bound on each interval.

The engine rejects uncertain angular order, over 128 cubic spans per direction or more than 500 mesh steps. It checks disjoint forward directions on the projected cubic controls and every mesh triangle. Projecting each boundary control onto its sharp edge must leave more than 0.000001 mm plus the fit allowance at both ends. This covers extrema between mesh stations. At 20.27 times the example radii, all five quarter-angle stations on the negative Y edge clear its end, yet the seam overruns it between stations.

## Verification

Run `blood test --release -k "skew saddle" pkg/blend`. The tests reconstruct cylinder axes from the bisectors of unit plane normals in world coordinates. They recover the graph from the four radial contacts and compare positions and directed normals at knots and inside spans before and after STEP transfer. The volume integral covers four flat rectangles, four ruled cylinder strips and the patch. The projected areas must sum to 384 mm². Composite three-point Gauss quadrature with 24 and 48 panels must agree within 10⁻⁹ mm³. This is a convergence check.

On a roof with `(p,q,r,s) = (0.55,0.45,0.4,0.6)` in the test coordinates `(X + 0.75 Y,Y)`, keep the other three example radii fixed. The two projections at the positive X, negative Y corner vanish at bottom valley radii about 0.526572 and 1.130458 mm. Tests reject both limits and radii 0.000001 mm inside them, and accept radii 0.00001 mm inside at two mesh tolerances.

Open CASCADE 7.9.3.1 imported 33 STEP files across 11 cases in the original, rotated and reflected poses. All had one solid, one valid shell, zero faulty faces, warnings or errors and passed STEP replay. The 27 roofs had 14 faces, 14 loops, 32 edges and 20 vertices. The six recesses had 19 faces, 20 loops, 44 edges and 28 vertices. The largest volume difference from the 48-panel integration was below 0.000000014 mm³ on the example at 3.5 times the radii. The 21 symmetric and 12 offset test exports retained their original bytes.
