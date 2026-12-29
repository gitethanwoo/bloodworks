# Rounding a four-way saddle

A step with three sharp edges already rounds by taking the odd turn first. A saddle has **four straight edges** meeting in a ring of four planes. Two opposite edges are outer ridges and the other two are inner valleys. Select all four together. Use `bw.blend.fillet` for one radius, or `bw.blend.fillet_sized` for a constant ridge radius and a different constant valley radius. On the symmetric saddle below, opposite edges must agree exactly. For a pair of [unequal slopes](blend-offset.md), choose two radii that give the same contact width.

The example in [saddle_tests.blood](../pkg/blend/saddle_tests.blood) has a flat base at zero and a roof at `z = 14 + 0.75|x| − 0.5|y|` mm. Each roof quadrant is named by its two signs, with 0 for negative and 1 for positive. Given that solid as `roof`, round the middle of its roof with

```blood
let part = bw.blend.fillet(roof, edges: [
    ("slope 00", "slope 01"), ("slope 10", "slope 11"),
    ("slope 10", "slope 00"), ("slope 11", "slope 01")
], radius: 1.0, tolerance: 0.002)?
```

The first two pairs select the ridges and the last two the valleys. The same construction works inside a recess, with the roles of the pairs exchanged. When the projected axes are oblique and both pairs have unequal slopes, see [fully skew saddles](blend-skew.md). A partial ring, nonalternating turns, curved supports and a radius changing along an edge are outside these constructions. [Setbacks](blend-junctions.md) require a spherical corner.

## How the rounds meet

Take the vertex as the origin. In an orthonormal frame the four planes must have the form `z = a|x| − b|y|`, with positive slopes `a` and `b` and material below. The edge directions determine the frame, and all four outward normals must agree with the graph. The slopes may differ. Let `R` and `V` be the ridge and valley radii. Define

```text
cx = √(1+a²)       cy = √(1+b²)       D = √(1+a²+b²)
α  = atan(a/cy)    β  = atan(b/cx)
```

The rounded height is the difference of two profiles, `F(x) − G(y)`. A circular section normal to a tilted edge becomes an ellipse in a vertical section.

```text
F(x) = D V − cy √(V²−x²)    for |x| ≤ V a / D,    otherwise a|x|
G(y) = D R − cx √(R²−y²)    for |y| ≤ R b / D,    otherwise b|y|
```

Each arc meets its two straight rays with matching position and slope. Where both profiles curve, their difference gives one patch tangent to the four cylinders. Each ellipse is a rational quadratic whose middle control lies at the intersection of its tangent rays. Adding the controls and multiplying the weights gives the exact tensor product. The existing NURBS conversion bounds the bicubic position error by 0.0000002 mm. Projected control differences along each parameter must point forward and exceed their transverse components in magnitude, excluding folds.

The cylinders and patch share mesh vertices. An even number of angular steps includes both ends and the middle of every seam, where the projections along each sharp edge attain their extrema. Each projection must clear both ends of the finite edge by more than 0.000001 mm. For unit slopes the first valley contact is `(2R−V)/√6` along the edge. With `R = 1`, a valley radius of 2 mm consumes this clearance. A radius of 1.99999 mm passes on the test roof.

The mesh must pass inspection. Very small or shallow rounds can trigger the existing proximity check. The trace must recover a single patch with four distinct cylinder neighbors of the expected radius, direction and material side. It checks position and directed normals on both surfaces at each seam's ends and midpoint.

## Checking the result

Run `blood test --release -k saddle`. The test roof spans `−12 ≤ x ≤ 12` and `−8 ≤ y ≤ 8`. Integrating the two profiles independently gives its volume in mm³, with angles in radians.

```text
24 × 16 × (14 + 6a − 4b) + 16 cy V² (a/cy − α) − 24 cx R² (b/cx − β)
```

For a recess, subtract this from the volume of the enclosing 36 × 32 × 30 mm block. The tests compare the faceted volumes using the projected strip areas and mesh tolerances. They check the surface against the graph, inspect the four seams, then read and retrace STEP at 0.0005 mm. The cases include reversed selection order, rotation, reflection and translation.

Open CASCADE 7.9.3.1 read 35 checked STEP files, including the 21 round trips above and 14 further trials at slope, radius and clearance extremes. Each transferred as one valid solid with one shell, no warnings, errors or faulty faces. The largest absolute volume difference from the formula was 0.000000221 mm³ or less, on a unit-slope roof with both radii 11 mm. This figure compares the transferred surfaces with the analytic formula. The faceted volumes depend on mesh tolerance.

| Shape | Files | Faces | Loops | Edges | Vertices |
| --- | ---: | ---: | ---: | ---: | ---: |
| Roof | 32 | 14 | 14 | 32 | 20 |
| Recess | 3 | 19 | 20 | 44 | 28 |
