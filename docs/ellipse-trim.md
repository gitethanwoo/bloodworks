# An elliptical opening in an affine NURBS face

Use `Nurbs.trim_ellipse` for one closed rational hole in the full rectangular parameter domain of an affine face. The example below aligns the semi-axes with U and V. [Rotated openings](rotated-ellipse.md) also work with skewed supports and a shifted starting angle. Keep the original surface and the supplied trim curve for editing. Use `bw.step.ellipse_plate` to export a solid when the extrusion follows the axis of a circular bore.

## Cut an oblique bore

This example uses a 16 × 16 mm face. Its UV ellipse maps to a 5 × 4 mm pair of semi-axes. Translating by (3, 0, 4) mm produces a plate with a cylindrical hole of radius 4 mm. The slanted sides follow the same translation as the bore.

```blood
let k = bw.solid.Knots.uniform(1, 2)?
let s = bw.solid.Nurbs { u: k.clone(), v: k, net: [
    bw.solid.ORIGIN, bw.solid.v3(0.0, 16.0, 0.0),
    bw.solid.v3(16.0, 0.0, 0.0), bw.solid.v3(16.0, 16.0, 0.0)
] }
let hole = bw.solid.Spline.ellipse_uv((0.4375, 0.5), (0.3125, 0.25))?
let face = s.trim_ellipse(hole)?
let by = bw.solid.v3(3.0, 0.0, 4.0)
let solid = face.extrude(by, 0.001, "plate")?
let plate = bw.step.ellipse_plate(face, by, 0.001, "plate")?
let text = plate.step("plate")
```

Use a tasks context for the STEP call. The example shows both outputs. For just the file, omit `solid`. The export helper extrudes, traces and checks the two closed rims. For oblique sections it joins their existing starts by a generator of the cylinder. The same line runs both ways around the cut. Calling the ordinary STEP writer on the uncut trace can leave this periodic seam for the receiving kernel to supply.

- `face.contains(u,v)` and `face.at(u,v)?` use the original knot domain. The boundary belongs to the face, with a radial allowance of 10⁻¹² in the normalized ellipse. A point in the hole gives `.None` from `at`.
- `face.opening()` and `face.untrim()` return the original weighted spline and support. `face.mesh(tolerance)?` triangulates the open face. The mesh and the solid's facets approximate the rim at the requested resolution in mm.
- `face.extrude(by,tolerance,name)?` supplies six planes and a cylinder as true surfaces. Translating a physical ellipse along the face normal would need an elliptic cylinder and is refused. A noncircular UV ellipse can map to a physical circle on a rectangular support, in which case normal extrusion works.

## Which splines qualify

The [trim code](../pkg/solid/trim/ellipse.blood) accepts a clockwise quadratic B-spline with nine controls in (u,v,0), beginning and ending at the positive U extremum. Every quadrant uses both adjacent extrema and the corner where their tangents meet. The three interior knots are double and can be nonuniform. All four spans must have lengths from 10⁻¹² to 10¹². Use finite positive weights from 10⁻⁸ to 10⁸.

For one span with local parameter t, put A = w₀(1−t)², B = 2w₁t(1−t) and C = w₂t². Scaling both semi-axes to one gives coordinates (A+B, B+C)/(A+B+C), up to signs and ordering. The difference between the squared numerator length and the squared denominator is B²−2AC. Checking **2w₁² = w₀w₂** therefore checks every parameter. The constructor alternates [1,1,2] and [2,1,1], which satisfy the identity with integer weights.

The checks compare both halves of floating-point products and differences. They can refuse nominal ellipses rounded to asymmetric controls or rounded weights such as an approximation to √½. Use exactly representable symmetric extrema, for example integer dimensions or binary fractions. Both UV radii must exceed 0.0001 and differ. For a circle in UV use [ordinary trimming](trimming.md).

The support must be a single unweighted bilinear cell with zero mixed difference and independent directions. The full rim must lie strictly inside it. Subtracting the centre and dividing by the two radii gives a second chart with a unit circle and the same physical control points. This lets the existing triangulator keep shared rim vertices. Its usual resolution and work limits still apply. This path does not handle multiple holes, arbitrary fitted conics, curved supports or 3DM exchange.

The triangulator checks the midpoint sag on every short arc. For an affine ellipse, write that arc as P + M cos θ + N sin θ for −h ≤ θ ≤ h, with h < π/2. Pair each point with P + M cos h + N sin θ. Those points cover the whole chord, and the distance is at most |M|(1 − cos h), attained at the midpoint of this pairing. This bounds the deviation in both directions, even when the affine map stretches one axis.

## When a cylinder is exact

Let U and V be the two physical semi-axis vectors and d the translation. A section normal to d sees the projected axes. It is circular exactly when U × d and V × d are orthogonal and equal in length. The [wall check](../pkg/solid/trim/ellipse_wall.blood) clears the parameter-span denominators and compares expansion products before normalizing the direction or evaluating a radius. Unrepresentable basis differences and extreme scales can be refused. The new wall also has to agree with every actual rim vertex.

On the 16 mm face, the 5 mm axis projects to 5 × 4/5 = 4 mm. The 4 mm axis stays unchanged. Each cap loses area 20π mm². The normal height is 4 mm, so the volume is **4(256 − 20π) mm³**.

## Reproduce the checks

Choose a new directory. The [sample command](../app/bw/samples/ellipses.blood) audits references and edge uses, reopens each STEP, checks one body and one through-hole, and integrates the true faces before and after transfer.

```sh
blood test --release -k "ellipse trim"
blood run bw.samples.ellipses.main --release -- target/ellipses
```

| File | Support in mm | Translation in mm | Cap sections | OCCT volume in mm³ |
| --- | --- | --- | --- | ---: |
| plate.step | 16 × 16 | (3, 0, 4) | 5 × 4 semi-axes | 772.6725877128167 |
| down.step | 16 × 16 | (−3, 0, −4) | 5 × 4 semi-axes | 772.6725877128167 |
| round.step | 16 × 20 | (0, 0, 4) | radius 5 | 965.8407346410208 |

For the last row the same UV opening maps to a circle and the formula becomes 4(320 − 25π) mm³. Open CASCADE 7.9.3.1 read each export with no warnings or faulty faces. Each had one valid shell, seven faces, nine loops, 15 edges including the seam, and ten vertices. Retracing the imported solid gives 14 physical edges.
