# Recover a circular intersection outline

Use `curve.circular_outline(side, tolerance)?` when a [surface intersection](intersections.md) should form a circle in one face’s parameter plane. The result is a `Sketch.circle` with a single full arc. The operation is opt-in. `curve.outline(side)?` still builds the original polygonal sketch.

## A disk cut from a plane

The [reference test](../pkg/solid/intersect/circle_tests.blood) intersects the paraboloid z = (x² + y²)/4 with the plane z = 1 mm. The plane spans −4 to 4 mm on each axis over [0,1]². Its scale is 8 mm per parameter unit, so 0.001 mm on the plane corresponds to a UV tolerance of 0.000125.

```blood
let curves = bowl.intersections(plane,0.001)?
if curves.len() == 1 && curves[0].closed_on(.Second) {
    let circle = curves[0].circular_outline(.Second,0.001/8.0)?
    let disk = plane.trim(circle)?
}
```

The expected circle has centre (0.5, 0.5) and radius 0.25 in the plane’s parameters, giving a physical radius of 2 mm. The test checks both fitted values to within 10⁻¹⁰ parameter units.

## What the tolerance covers

The bound is the maximum distance **in both directions between the selected UV polyline and the returned circle**. Each point of either outline lies within tolerance of some point of the other. Budget separately for the original sampled intersection, any parameter-to-space scaling and subsequent meshing. A UV circle on an anisotropic or curved surface can map to a noncircular space curve. The fit has no surface data to verify the knot domain or certify the true intersection. Use `trim` to validate the outline on the intended face.

The [implementation](../pkg/solid/intersect/circle.blood) checks the following conditions.

1. The curve must satisfy `closed_on(side)`. This allows an open seam on the other face. Snapping the selected last point to the first moves any point on the final chord by at most the endpoint gap. Deduct that gap from the last chord’s tolerance and check the turn before and after snapping.
2. Fit one candidate by algebraic least squares on the vertices, counting the repeated endpoint once. Centre the coordinates and solve for the two components of the centre in |x|² = 2 c·x + k. Reject an ill-conditioned fit. The radius is the root mean square distance from the fitted centre.
3. Use coordinates relative to the centre. A chord’s largest radius is at an endpoint. For a lower bound, project both endpoints onto the direction of the closest point on the segment. The smaller projection bounds the entire chord from below because projection is linear and never exceeds the norm. Require the radial range of **every chord** to fit within the tolerance band. This catches coarse inscribed polygons even with all vertices exactly on the circle.
4. The signed cross products at the centre must all be strictly positive or all strictly negative. On a segment from a to b, the polar angle derivative has the sign of a × b everywhere. All upward crossings of the horizontal centre line therefore lie on the same ray. Count them with a half-open endpoint rule and require exactly one. This excludes reversals, stalls and multiple turns. Every ray then meets the snapped path, so the radial bound also covers each point of the circle.

The tolerance must be finite, positive and smaller than the fitted radius. The radius must exceed 10⁻⁶, and the vertices and circle must lie strictly within ±10⁵ in each selected coordinate. Calculations use double precision and reserve 64 machine epsilons times the radius from each chord’s budget. The solver can reject a near-limit fit or a curve that a different candidate could approximate. If it fails, refine the intersection or retain the polygonal sketch. No automatic fallback changes the requested geometry.

Run `blood test --release -k "intersection circular"` for the two-sided distance checks, seams, bad inputs, repeated turns, reversals and an asymmetric chord whose endpoints and midpoint all pass but whose minimum radius fails.
