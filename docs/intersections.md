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

1. The [search](../pkg/solid/intersect/find.blood) builds a triangle grid for each face and prunes pairs by bounding boxes. A bicubic fit and curvature bounds set grid spacing. Ambiguous proximity, shallow angles or uncertain distances trigger up to three finer searches. Each reduces the positional budget eightfold.
2. The [topology pass](../pkg/solid/intersect/intersect.blood) joins endpoints within 10⁻⁸ mm only when all four parameters agree to 10⁻⁸ of their domain widths. It removes duplicate edges and rejects branches and unexplained interior ends.
3. The [corrector](../pkg/solid/intersect/refine.blood) iterates on the original rational surfaces using both tangent planes. It constrains boundary hits and refuses ambiguous exits. Once corrected, the method tests the true intersection midpoint and both interpolated parameter traces at ¼, ½ and ¾ against half the tolerance. Short redundant samples are removed before these chord checks.

These tests sample the curves. They cannot certify the maximum error or prove every sub-grid feature was found. Tangencies, coincident regions, branch points, singular patches, general trimmed inputs and arbitrary seam joining are outside the supported workflow. Split at creases before searching. A search is limited to 300,000 grid vertices per surface, five million candidate triangle pairs, 100,000 raw segments and 500,000 final samples.

Run `blood test --release -k intersection`. The [analytical cases](../pkg/solid/intersect/challenge_tests.blood) include a rational cylinder, disconnected branches, hidden tangencies, a periodic seam, near-corner slivers and shallow polynomial surfaces where endpoint slopes alone miss crossings. Independent CAD import remains open.
