# A round bore through curved Bézier caps

Use `Nurbs.trim_bore(hole, by)` for a curved plate whose two caps differ by a translation along the drill axis. Viewed down that axis, the cap must be an affine image of the whole parameter rectangle. Its height may vary in both directions. The opening in this view is a disk, even when its lip rises and falls around the cylinder.

## A 10 mm through hole

This example uses a biquadratic surface S(u,v) = (16u, 20v, 2u² + 2uv + 3v²) in mm. Drilling parallel to Z at (7, 10) gives an ellipse in UV. The two pairs of opposite extrema have height sums differing by 1/64 mm, so the lip is nonplanar.

```blood
let k = bw.solid.Knots.uniform(2, 3)?
let s = bw.solid.Nurbs { u: k.clone(), v: k, net: [
    bw.solid.v3(0.0, 0.0, 0.0),  bw.solid.v3(0.0, 10.0, 0.0),  bw.solid.v3(0.0, 20.0, 3.0),
    bw.solid.v3(8.0, 0.0, 0.0),  bw.solid.v3(8.0, 10.0, 0.5),  bw.solid.v3(8.0, 20.0, 4.0),
    bw.solid.v3(16.0, 0.0, 2.0), bw.solid.v3(16.0, 10.0, 3.0), bw.solid.v3(16.0, 20.0, 7.0)
] }
let hole = bw.solid.Spline.ellipse_uv((0.4375, 0.5), (0.3125, 0.25))?
let trim = s.trim_bore(hole, bw.solid.v3(0.0, 0.0, 5.0))?
let solid = trim.solid(0.005, "graph")?
let file = bw.step.bore_plate(trim, 0.005, "graph")?.step("graph")
```

The last call needs a tasks context and constructs the solid internally. Omit the preceding line when you only need STEP. Use `Spline.circle_uv((0.5, 0.5), 0.25)?` on a square projection with the same scale in U and V.

- `opening()` and `untrim()` return the original weighted curve and surface. `radius()` is the physical radius in mm. `translation()` retains the signed vector.
- `contains(u,v)` and `at(u,v)?` work in the original knot domain of the first cap. The boundary belongs to the face, with a normalized radial allowance of 10⁻¹². The open hole gives `.None`.
- `mesh(tolerance)?` triangulates the first cap. `solid(tolerance,name)?` retains the two cap supports, four planar walls and a cylinder. Both caps and walls share mesh vertices along each rim.

## Why the hole goes all the way through

For degrees n and m, write Cᵢⱼ = (Pᵢⱼ − P₀₀) × d, where d is the translation. For an axis-aligned UV loop starting at positive U, the [projection check](../pkg/solid/trim/bore_projection.blood) takes A = Cₙ₀ and B = C₀ₘ and requires

```text
nm Cᵢⱼ = mi A + nj B                 at every control
A · B = 0
|A|² rᵤ² Δv² = |B|² rᵥ² Δu²
```

Here Δu and Δv are the full parameter spans and rᵤ and rᵥ are the two UV radii. The first identity is the Bernstein control grid of an affine map. Crossing with d removes height, rotates the projected plane and scales it by |d|. The last two identities make the projected semi-axes perpendicular and of equal length. Their common radius |A| rᵤ / (|d| Δu) must exceed 10⁻⁶ mm.

Consequently the projection is one-to-one with independent derivatives everywhere. Each retained projected point has exactly one segment S(u,v) + t d for 0 ≤ t ≤ 1. Its endpoints are distinct and no two such segments meet. The four outer sides sweep planes. The interior loop sweeps the cylinder once and stays more than 10⁻⁶ mm from each outer wall in projection. The resulting solid has one body and one through hole. Its volume is **|d| (projected rectangle area − π radius²)** regardless of the height polynomial.

## Scope and numerical checks

Use one unweighted clamped Bézier cell of degree 1–3 in each direction. Supply one clockwise loop of four rational quadratic quadrants. The [quadrant and weight checks](ellipse-trim.md#which-splines-qualify) also apply here, with equal radii allowed. For a skew projection or a different starting phase on a curved cap, see [rotated UV bores](skew-bore.md). More holes, non-affine projections and unrelated upper surfaces are outside this construction.

Expansion arithmetic tests the identities on the supplied binary numbers before normalization. Nonzero control coordinates, direction components, radii and spans must have magnitudes from 10⁻¹⁶ to 10¹⁰. The spans must be exactly representable and the usual part and sketch limits still apply. Rounded rotations can violate an exact identity. Use an exactly representable tilted frame, or rotate the finished solid.

For the aligned loop, the [mesher](../pkg/solid/trim/bore.blood) uses a second chart with a unit circle. For each proposed chord it composes the rational arc with the bicubic representation of the cap. All 13 positive-weight controls must lie inside the tube of the requested tolerance around the segment, reserving 10⁻⁶ mm for the surface. Convexity bounds the entire arc. Continuity between the endpoints covers every position along the chord in projection. Up to two finer trials are allowed, within the existing 0.0001–10 mm mesh limits and work budgets. Wall vertices must agree with their supports to 10⁻⁸ mm.

The [STEP helper](../pkg/step/seams/bore_plate.blood) requires a closed cubic spline rim on each curved cap. These are fitted space curves. The original weighted UV loop remains available from the trim. The helper checks the whole cubic chains against the caps and cylinder with the existing 10⁻⁵ mm fit budget. It requires opposite uses, a single winding of each rim, separated axial ranges and matching starts a full translation apart. One straight generator runs both ways in the cylinder loop. A sound short plate can fail this conservative separation check. For planar sections on a flat plate use [ellipse_plate](ellipse-trim.md).

## Reproduction

For the corresponding [trimmed 3DM files](graph-bore-rhino.md), check the cap degrees, rim curves and orientation before writing. The five test solids passed the native STEP replay after McNeel V3 and V8 resaves.

Choose a new output directory. The [five examples](../app/bw/samples/bores.blood) check the STEP text, reopen each file without notes, retrace one sound body with one hole, and compare true-face volumes before and after transfer with the formula above to relative error below 10⁻⁹.

```sh
blood test --release -k "graph bore"
blood run bw.samples.bores.main --release -- target/graph-bores
```

| File | Projected area before drilling (mm²) | Length (mm) | Radius (mm) | Analytic volume (mm³) | OCCT volume (mm³) |
| --- | ---: | ---: | ---: | ---: | ---: |
| graph.step | 320 | 5 | 5 | 1207.300918301 | 1207.300918754 |
| round.step | 256 | 5 | 4 | 1028.672587713 | 1028.672588011 |
| oblique.step | 204.8 | 10 | 4 | 1545.345175426 | 1545.345175481 |
| tilted.step | 500 | 6.25 | 6.25 | 2358.009606057 | 2358.009617852 |
| back.step | 500 | 6.25 | 6.25 | 2358.009606057 | 2358.009617852 |

Open CASCADE 7.9.3.1 imported all five files without warnings, errors or faulty faces. Each had one valid shell with seven faces, nine loops, fifteen edges and ten vertices. Native retracing gives fourteen physical edges after removing the periodic seam. The [independent STEP replay](step-oracle.md) passed on each file. Each has a single component, so there are no interference pairs.
