# Circular bores on skew Bézier plates

[`Nurbs.trim_bore`](graph-bore.md) accepts rotated or phase-shifted rational quadrants on a curved cap. The cap can project to a parallelogram when viewed along the drill. The opening must project to a circle. For a rotated ellipse on an affine bilinear plate use [`trim_ellipse`](rotated-ellipse.md).

## A 10 mm drill

Take S(u,v) = (16u + 8v, 16v, 2u² + 2uv + 3v²) mm on the unit square. Map the controls of a clockwise unit circle by `c + ax + by`. The columns a and b project to (3,4) and (−4,3) mm. The bore centre projects to (12,8) mm, and the first quarter starts at (15,12) mm.

```blood
let k = bw.solid.Knots.uniform(2, 3)?
let s = bw.solid.Nurbs { u: k.clone(), v: k, net: [] }
for i in 0..3 { for j in 0..3 {
    let z = 0.5 * (i*j).to_f64() + (if i == 2 { 2.0 } else { 0.0 }) + (if j == 2 { 3.0 } else { 0.0 })
    s.net.push(bw.solid.v3((8*i + 4*j).to_f64(), (8*j).to_f64(), z))
} }
let c = bw.solid.v3(0.5, 0.5, 0.0)
let a = bw.solid.v3(0.0625, 0.25, 0.0)
let b = bw.solid.v3(-0.34375, 0.1875, 0.0)
let hole = bw.solid.Spline.circle_uv((0.0, 0.0), 1.0)?
for p in mut hole.points { p = c.add(a.scale(p.x)).add(b.scale(p.y)) }
let trim = s.trim_bore(hole, bw.solid.v3(0.0, 0.0, 6.0))?
let plate = bw.step.bore_plate(trim, 0.005, "phase")?
let text = plate.step("phase")
```

The STEP call needs a tasks context. The projected plate has area 256 mm² before drilling. Every retained axial segment is 6 mm long, so the volume is **6(256 − 25π) = 1064.761101961531 mm³**.

## Why the opening stays circular

The [frame check](../pkg/solid/trim/rotated.blood) proves all four quadrants share the map above. It checks the endpoints, tangent intersections, positive determinant and quadrant weights on the supplied numbers. Both principal radii must exceed 0.0001 in UV. The [grid check](../pkg/solid/trim/bore_projection.blood) proves the entire projection along d affine using every Bernstein control. Write U and V for the full cap edge displacements crossed with d, and Δu and Δv for the knot spans.

```text
A = aᵤ Δv U + aᵥ Δu V
B = bᵤ Δv U + bᵥ Δu V
A · B = 0,   A · A = B · B
R = |A| / (|d| Δu Δv)
```

[Expansion arithmetic](../pkg/solid/trim/ellipse_wall.blood) checks both equalities before division, including low bits from subtracting the original controls. Positive R and independent columns give an invertible projection. A parameter wall at distance t from the centre lies R t / r from the axis, where r is the corresponding row norm of [a b]. The [clearance check](../pkg/solid/trim/skew_bore.blood) uses the difference of squares to require over 10⁻⁶ mm of material around the full circle, including extrema between supplied endpoints.

The mesher preserves the cap's rectangular knot domain. Each quarter satisfies 2w₁² = w₀w₂ with positive weights. A fractional linear change of parameter gives weights (1,1,2) for subdivision without changing the locus. The original controls, knots and weights remain available from `opening()`. Composing the quarter with the bicubic patch yields 13 homogeneous controls. Subdivision bounds each whole lifted arc against its chord and checks forward progress before filling the cap. The walls and caps share vertices, with a 10⁻⁸ mm check against the planes and cylinder.

## Transfer checks

Run `blood test --release -k "skew graph bore" pkg/solid pkg/step`. The [solid tests](../pkg/solid/trim/skew_bore_tests.blood) include tiny transverse perturbations, false circular sections, tight wall gaps, shifted knot domains and extreme quadrant weights. The [STEP cases](../pkg/step/seams/skew_bore_tests.blood) cover two phases, reflection, tilt and scale, reversed drilling, a UV circle and a bicubic cap.

- All seven direct STEP files entered Open CASCADE 7.9.3.1 without warnings and passed [independent replay](step-oracle.md). Each formed one valid solid with 7 faces, 9 loops, 15 edges and 10 vertices. Relative volume errors stayed below 6 × 10⁻¹⁰. Native retracing recovered 14 physical edges and true-face volume within 4 × 10⁻¹⁵ relative. On conventional re-export Open CASCADE added the missing seam once per file. These seven warnings leave replay of the rewritten files `INCOMPLETE`.
- A separate [parameter-curve audit](step-face-audit.md) found 28 of 210 edge uses above 10⁻⁷ mm in both conventional runs, with a maximum of 7.55 × 10⁻⁶ mm. A combined test using `plate.graph_bore_step("phase")?` on the direct 15-edge plates kept all 210 uses below 1.6 × 10⁻¹³ mm.
- All six biquadratic [3DM archives](graph-bore-rhino.md) retained their weighted rims on native readback. McNeel rhino3dm 8.35.0 accepted the originals and V3 and V8 resaves, 18 checks in all. Each had 10 faces, 12 loops, 24 oppositely paired edges and 16 vertices. Sampled radial and surface errors stayed below 3 × 10⁻¹⁴ mm. Volume differed by at most 2.28 × 10⁻¹² mm³. The bicubic lifted rim needs degree 12, beyond the current 3DM writer limit of 11.
