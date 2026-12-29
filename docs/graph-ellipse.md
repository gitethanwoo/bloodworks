# Elliptic openings through curved plates

Use `Nurbs.trim_graph_ellipse(hole, by)` when the opening viewed along the translation is a noncircular ellipse. The two caps can rise and fall in both parameters. Their projections must be the same parallelogram. For an exactly circular projected section use [`trim_bore`](skew-bore.md). Either section can have a round or elliptical UV loop.

## A skew plate

The first cap is S(u,v) = (16u + 8v, 16v, 2u² + 2uv + 3v²) mm on the unit square. The second is 6 mm above it. Transform the nine controls of a clockwise rational circle while retaining its weights and knots. Run the exchange calls in a tasks context.

```blood
let k = bw.solid.Knots.uniform(2,3)?
let s = bw.solid.Nurbs { u: k.clone(), v: k, net: [] }
for i in 0..3 { for j in 0..3 {
    let z = 0.5*(i*j).to_f64() + (if i == 2 { 2.0 } else { 0.0 }) + (if j == 2 { 3.0 } else { 0.0 })
    s.net.push(bw.solid.v3((8*i+4*j).to_f64(),(8*j).to_f64(),z))
} }
let h = bw.solid.Spline.circle_uv((0.0,0.0),1.0)?
for q in mut h.points {
    q = bw.solid.v3(0.5+0.15625*q.x-0.1875*q.y,0.5+0.1875*q.x+0.125*q.y,0.0)
}
let t = s.trim_graph_ellipse(h,bw.solid.v3(0.0,0.0,6.0))?
let item = bw.io.RhinoItem.from_graph_ellipse(t)?
let archive = bw.io.encode_3dm([item])?
let solid = t.solid(0.005,"ellipse")?
let text = bw.step.trace(solid)?.step("phase")
```

In XY the centre is (12,8) mm and the two conjugate radii are (4,3) and (−2,2) mm. Their dot product is −2 mm². Their determinant is 14 mm², so the hole area is 14π mm². The projected plate area after trimming is `t.projected_area()`, **256 − 14π mm²**. Every axial segment in the retained region is 6 mm long. The enclosed volume is **1272.106217098457 mm³**.

## Geometric checks

The [constructor](../pkg/solid/trim/graph_ellipse.blood) checks one complete unweighted Bézier cell of degrees 1–3 and one clockwise [four-quadrant loop](rotated-ellipse.md). Every projected Bernstein control must agree with an affine grid. The exact dot product and squared lengths of the projected conjugate radii distinguish a circle from even a slightly elliptical section. These tests operate on the supplied binary values before normalization.

Let U and V be the two full edge displacements from the first control, d the translation, and F the two-column map from unit circle to UV. The signed triple product D = (U × V) · d fixes the winding, including after a reflection or a reversal of d. Zero means the projection collapses. The projected outer area is |D| / |d|. The fraction removed is π det(F) / (Δu Δv), where Δu and Δv are the full knot spans.

Each row norm of F gives the maximum excursion along that coordinate. The physical U altitude is |D| / |V × d|. Its V counterpart uses U. The closest gap to every outside wall must exceed 10⁻⁶ mm. For example, moving just the U centre to 0.21875 puts all four quarter points inside the domain. The true U excursion is √61 / 32, so the curve crosses U = 0 between endpoints and the cut is refused. Uncertain narrow sections, folds and unreliable wall fits also fail.

## What transfers

- `opening()` and `untrim()` recover the original spline and cap. `contains` and `at` use the original UV domain. `mesh` returns the open cap. `wall(i)` returns an editable rational ruled surface for quarter 0–3. Positive quadrant weights permit a change of parameter to (1,1,2) without moving the curve.
- The lifted rim has degree 2(n+m). A cubic by quadratic cap gives degree 10. A bicubic cap needs degree 12 and the constructor explicitly refuses it because the NURBS degree limit is 11. Additional holes, multiple cells and unrelated upper caps are unsupported.
- [3DM](graph-bore-rhino.md) retains the supplied parameterization on each cap and the rational walls. Read with `read_3dm`, then call `item.graph_ellipse()?` or `item.sew(0.005)?`. Recovery checks both caps, all wall controls, orientation and the full edge and vertex incidence. The archive requires an exactly representable cap translation.
- The native solid and ordinary STEP trace use [piecewise cubic walls](../pkg/solid/trim/graph_wall.blood). Positive weights bound the error of a cubic C using all Bernstein coefficients of X − WC for each rational boundary X/W. Equal weights on the two rows make the wall a linear blend, so both boundary bounds hold throughout. The fit targets 5 × 10⁻⁹ mm. Every shared mesh vertex must agree with both incident supports to 10⁻⁸ mm.

## Verification

Run `blood test --release -k "graph ellipse" pkg/solid pkg/io`. The [geometry tests](../pkg/solid/trim/graph_ellipse_tests.blood) cover the saddle, its planar limit, almost circular cuts, hidden wall crossings and extreme weights. The [exchange cases](../pkg/io/rhino_ellipse_tests.blood) include a skew plate, aligned UV axes, reflection, tilt and scale, reversed translation, a square projection and a UV circle.

McNeel rhino3dm 8.35.0 validated all seven original files and their V3 and V8 resaves. Each had one manifold solid, 10 faces, 12 loops, 24 oppositely paired edges and 16 vertices. Sampled surface errors were below 2.58 × 10⁻¹⁴ mm. Projected boundary integration at Gauss orders 24 and 36 gave a maximum volume error of 3.64 × 10⁻¹² mm³. Native recovery from all fourteen resaves reproduced both original archive and STEP bytes.

Open CASCADE 7.9.3.1 imported all seven STEP files without warnings or faulty faces, with the same topology. All passed [independent replay](step-oracle.md). Relative volume error against the formula was below 3.53 × 10⁻¹¹. The [surface-curve audit](step-face-audit.md) sampled all 336 edge uses. The maximum discrepancy was 4.45 × 10⁻¹⁰ mm against 10⁻⁷ mm tolerance.
