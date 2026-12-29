# Intersect two freeform surfaces

Use `a.intersections(b, tolerance)?` to find the curves along which two regular, untrimmed [NURBS surfaces](freeform.md) cross. Use `Solid.common` instead when you need the material shared by two solids. This surface operation is experimental.

## Trim with a closed loop

Inside `bw.solid`, given two surfaces `a` and `b` that meet in one closed loop, the same curve can define a trim in either parameter plane.

```blood
let curves = a.intersections(b, 0.01)?
if curves.len() == 1 && curves[0].closed {
    let cap = a.trim(curves[0].outline(.First)?)?
    let disk = b.trim(curves[0].outline(.Second)?)?
    let panel = disk.extrude(v3(0.0,0.0,2.0))?
    let health = panel.inspect()
}
```

Use a tasks context for solid inspection. The [complete example](../pkg/step/intersection_tests.blood) intersects a paraboloid with a plane 1 mm above its vertex. The cut is a circle of radius 2 mm. The test trims both faces, extrudes the disk 2 mm, then checks that one sound body comes back from STEP with volume within 0.1 mm³ of 8π mm³. This uses the Bloodworks STEP reader.

- Each `Crossing` has a position `p` in mm, `u,v` on the first surface and `s,t` on the second. Both parameter pairs use the original knot domains. Curve order and direction carry no inside/outside meaning.
- A closed path repeats its starting point. `closed` requires closure on both parameter planes. Check `closed_on(.Second)` when a cut crosses a seam on the first face. It can make a closed disk on the second while its first parameter runs from 0 to 1.
- `outline` builds a polygonal UV sketch. Supply it to [trim](trimming.md) to keep the inside, or to `Sketch.hole` on an enclosing outline to remove the inside. Open paths need additional boundary edges. Segments below 0.0001 parameter units can exceed sketch resolution.
- No detected crossing gives an empty list. A failed search, ambiguous contact or singular correction returns an error. Never turn that error into an empty list.

## Accuracy and scope

The default tolerance is 0.02 mm, with a supported range of 0.0001 to 10 mm. Start with an engineering tolerance smaller than the feature of interest. Repeat with finer tolerances and check the number of branches, endpoints, closure and material retained.

1. The [search](../pkg/solid/intersect/find.blood) builds triangle grids on the knot spans. A bicubic fit and curvature bounds set the spacing. Bounding boxes prune distant pairs. The [plane-side test](../pkg/solid/intersect/side.blood) uses signed volumes and expands products when cancellation makes the sign uncertain. This keeps nearby rows on opposite sides of a shallow cut.
2. For each intersecting or sufficiently close triangle pair, the [slope check](../pkg/solid/intersect/turn.blood) uses the original rational Bézier controls over each cell. It bounds changes in the two surface normals and checks the direction of any nearby domain edge against the opposite surface. This matters when an extra arc can enter and leave along one border, even if the surfaces cross transversely. A nearby crossing alone cannot clear a possible tangency. The check also recognizes a straight rim shared by two faces and a curved rim whose controls lie in a fixed plane.
3. Uncertain angles, distances and unexplained close approaches trigger up to five finer searches. Each reduces the positional budget eightfold. If a possible tangency, overlap or unresolved approach remains, the whole call returns `Error.Stuck` with the reason and an approximate location in mm. An error can also mean that a resource limit was reached. Split the surfaces near the contact or try a finer tolerance if the grid budget allows.
4. The [topology pass](../pkg/solid/intersect/intersect.blood) joins endpoints within 10⁻⁸ mm only when all four parameters agree to 10⁻⁸ of their domain widths. If a tiny segment ends at a mesh corner, the join keeps the domain constraints of its endpoint. Conflicting constraints, an isolated collapsed segment, junctions and unexplained interior ends stop the trace.
5. The [corrector](../pkg/solid/intersect/refine.blood) iterates on both rational surfaces using their tangent planes. It constrains boundary hits and refuses ambiguous exits. A short UV edge can be removed when the middle sample stays within a quarter of the tolerance of the replacement chord and both UV traces, or the samples coincide within the joining resolution. The resulting spans still get midpoint correction and checks against both interpolated parameter traces at ¼, ½ and ¾, using half the tolerance.

The slope checks are conservative and use floating-point arithmetic. A regular cut can be refused when the bounds are too broad. Chord checks are sampled. The method does not certify maximum error or guarantee discovery of every sub-grid feature. Tangencies, coincident regions, branch points, singular patches, general trimmed inputs and arbitrary seam joining remain outside the supported workflow. Split at creases before searching. A search is limited to 300,000 grid vertices per surface, five million candidate triangle pairs, 100,000 raw segments and 500,000 final samples.

## Regression cases

Run `blood test --release -k intersection`. The [analytic sections](../pkg/solid/intersect/challenge_tests.blood) include a rational cylinder, disconnected branches, interior loops and a periodic seam. The [topology cases](../pkg/solid/intersect/topology_tests.blood) check the following changes.

- The sheet z = 0.001 x ((x − 0.137)² − 0.25) meets z = 0 at x = −0.363, 0 and 0.637 mm. Tests require all three complete lines at 0.04, 0.01, 0.0025 and 0.000625 mm, including inserted knots and reversed input order. A second test changes the rational weights and degree while preserving the surface.
- Replacing 0.25 by zero adds a line of tangency beside a regular cut. Returning just the regular cut fails the test. Another case checks a second arc entering and leaving a single domain edge and the limiting case where that arc shrinks to a point.
- The off-centre circle of radius 1.17 mm must produce usable trims on both faces down to 0.0005 mm. Tests check winding, chord errors and containment just inside and outside the circle.

The [predicate cases](../pkg/solid/intersect/bounds_tests.blood) cover cancellation in signed volumes, a hidden fold whose corner slopes match the chord and a corner arc shorter than the joining resolution. The [STEP regression](../pkg/step/intersection_tests.blood) checks the trimmed solid with the Bloodworks reader.
