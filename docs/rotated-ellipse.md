# Rotated elliptical openings

`Nurbs.trim_ellipse` accepts a clockwise rational ellipse with any in-plane orientation and starting phase on one affine face. The [axis-aligned constructor](ellipse-trim.md) still starts at positive U. To give another orientation or phase, map the nine controls of a rational unit circle and retain its knots and weights.

## A bore tilted in two directions

The plate spans −8 to 8 in both parameters. Its UV coordinates are millimetres relative to (7, −13, 4). The major direction in the cap is (3, 4)/5 and the semi-axes are 65/16 and 60/16 mm. Choose the starting point using cosine 3/5 and sine 4/5 in the principal frame. The two vectors from the centre to successive quarter points are then `a` and `−b`. Their dot product is nonzero.

```blood
let k = bw.solid.Knots { degree: 1, values: [-8.0, -8.0, 8.0, 8.0] }
let s = bw.solid.Nurbs { u: k.clone(), v: k, net: [
    bw.solid.v3(-1.0, -21.0, 4.0), bw.solid.v3(-1.0, -5.0, 4.0),
    bw.solid.v3(15.0, -21.0, 4.0), bw.solid.v3(15.0, -5.0, 4.0)
] }
let c = bw.solid.v3(-0.25, 0.5, 0.0)
let a = bw.solid.v3(-0.9375, 3.75, 0.0)
let b = bw.solid.v3(-3.75, -1.25, 0.0)
let hole = bw.solid.Spline.circle_uv((0.0, 0.0), 1.0)?
for p in mut hole.points { p = c.add(a.scale(p.x)).add(b.scale(p.y)) }
let face = s.trim_ellipse(hole)?
let plate = bw.step.ellipse_plate(face, bw.solid.v3(0.75, 1.0, 3.0), 0.001, "phase")?
let text = plate.step("phase")
```

The STEP call needs a tasks context. The resulting bore has radius 3.75 mm normal to its axis. Its cap area is `π × 65 × 60 / 256` mm² and the plate height normal to the cap is 3 mm.

## What is checked

- The [frame check](../pkg/solid/trim/rotated.blood) verifies that the controls are the affine image of four unit quadrants. The centre is the midpoint of opposite endpoints. The columns of `A = [a b]` must have positive determinant. Each tangent intersection must differ from the previous endpoint by the next signed column. The exact quadrant weight identity, double knots and span limits are unchanged. Roundoff in a handle or a weight can cause refusal. Integer dimensions and binary fractions are useful here.
- The squared principal radii are the eigenvalues of `A Aᵀ`. Subtracting `0.0001² I` must leave a positive definite matrix. Exact UV circles still use ordinary circle trims. A tiny difference between radii remains significant. The norms of the rows of `A` give the full U and V excursions, including extrema between endpoints. Every point of the rim must lie strictly inside the rectangular domain. Tangent handles can extend beyond it.
- Inverting the map sends the ellipse to a unit circle and the original four corners to a parallelogram. The triangulator uses this entire outline. Its affine chart must reproduce each source corner within 10⁻⁸ mm. `opening()` retains the supplied spline, `untrim()` retains the source net, and `contains` and `at` use the original knot domain and the same radial allowance of 10⁻¹².
- For extrusion, map both columns into physical space and cross each with the translation vector. The [cylinder check](../pkg/solid/trim/ellipse_wall.blood) clears both knot denominators and compares the squared lengths and dot product with floating-point expansions. Equal lengths and orthogonality prove the projected section circular. The actual shared rim vertices must also agree with that cylinder within 10⁻⁸ mm.

This extension covers one opening on one unweighted affine bilinear cell. For a curved Bézier cap with a circular projection of the opening, use [`trim_bore` with rotated quadrants](skew-bore.md). Other conics, arbitrary rational fits and noncircular extrusion walls remain outside this construction. Extreme scales and ill-conditioned charts can be refused.

## Reproduce the checks

Use a fresh output directory.

```sh
blood test --release -k "rotated ellipse"
blood run bw.samples.rotated.main --release -- target/rotated-plates
```

The [sample command](../app/bw/samples/rotated.blood) checks both closed conic rims, six planes, one cylinder and the signed volume before and after STEP transfer. The `axes` and `phase` files describe the same opening with different starting points. The `skew` file changes the support, `mirror` reflects it, and `back` reverses the translation.

| Files | Reference volume in mm³ | Volume in mm³ |
| --- | --- | ---: |
| axes, phase, skew, mirror, back | 3(256 − 3900π/256) | 624.419398253904 |
| tilted, round | 4(256 − 89π/16) | 954.099563457627 |

### Independent transfer and its limit

With the STEP writer from `6720f50`, Open CASCADE 7.9.3.1 read all seven exports without warnings or faulty faces. Each had one valid solid, one shell, seven faces, nine loops, 15 edges including the seam and ten vertices. The largest absolute volume error was 5.69 × 10⁻¹³ mm³. At 1,024 samples per plate, the analytic 3D rims agreed with the cap, cylinder radius and rim centres within 1.87 × 10⁻¹⁴ mm.

**Six oblique imports from `6720f50` failed a separate parameter-curve check.** Open CASCADE marked the edges `SameParameter`, yet evaluating its reconstructed cylinder curves at the 3D edge parameters gave discrepancies up to 0.000344592 mm on `axes`, against an edge tolerance of 0.0000001 mm. The largest centroid error was 0.000001159 mm on `mirror`. The planar parameter curves and the perpendicular `round` case passed. The table records analytic geometry and volume, and the sample command does not test a receiving kernel’s reconstructed parameter curves.
**After the [cylinder writer change](cylinder-uv.md)** all seven direct exports met the same 1e−7 mm tolerance. The largest sampled discrepancy on these examples fell to 3.35e−12 mm. Each 3D edge is still analytic. This test concerns complete elliptical rims on the same straight cylinder. The [wider audit](step-face-audit.md) includes other surface types and remains separate.
