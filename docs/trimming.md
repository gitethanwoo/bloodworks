# Trim a freeform surface

Use `Nurbs.trim(sketch)?` to keep a region of an existing [NURBS surface](freeform.md). Draw the sketch in the surface’s **u and v parameters**. A circular sketch maps to a physical circle only when the parameterization preserves it. For a drilled cylindrical hole of a specified diameter, cut the finished solid with a cylinder.

This follows [McNeel’s distinction between a surface and a trimmed face](https://developer.rhino3d.com/en/guides/grasshopper/csharp-essentials/3-rhinocommon-geometry/). The rectangular rational surface survives. The sketch supplies its outer boundary and any holes, with the retained material on the left as you traverse each loop. Bloodworks sets the loop directions.

## A curved triangular panel with a through hole

Within `bw.solid` use the names below. Elsewhere prefix the types and `v3` with `bw.solid.`.

```blood
let k = Knots.uniform(1, 2)?
let skin = Nurbs { u: k.clone(), v: k, net: [
    v3(0.0, 0.0, 0.0),  v3(0.0, 10.0, 0.0)
    v3(10.0, 0.0, 0.0), v3(10.0, 10.0, 2.0)
] }
let mask = Sketch.start(0.0, 0.0).line(1.0, 0.0).line(0.0, 1.0)
    .hole(Sketch.circle(radius: 0.1, at: (0.25, 0.25)))
let face = skin.trim(mask)?
let point = face.at(0.6, 0.2)?
let sheet = face.mesh(0.02)?
let part = face.extrude(V3.Z.scale(2.0), 0.02, "panel")?
let original = face.untrim()
```

The surface is (10u, 10v, 2uv) mm. The retained point is (6, 2, 0.24) mm. Translation by 2 mm along Z gives a volume of 2 × (50 − π) mm³ because the projected triangle has area 50 mm² and the hole projects to a disk of radius 1 mm. The distance between faces along the local normal varies.

- `face.contains(u,v)` tests the sketch edges, including both outer and hole boundaries. `face.at(u,v)?` gives the exact rational position and partial derivatives there. It returns `.None` outside the face, including inside a hole.
- `face.mesh(tolerance)?` produces an open mesh oriented along du × dv. The tolerance is in mm. The default is 0.02 mm.
- `face.extrude(by,tolerance,name)?` makes a closed solid. Single, unweighted affine cells keep planar caps and straight-sided walls as planes. When the two directions form a square with equal parameter spans and the extrusion is normal, circular edges retain a cylindrical face. Other walls use ruled splines. In a tasks context, check `part.inspect()` and `bw.step.trace(part)?` before writing STEP. Named sketch edges label the walls.
- `face.untrim()` returns the original control net, knots and weights as a NURBS surface. Edit that surface and apply the sketch again. A split surface retains its original parameter range.

## Scope and checks

Use a single closed outline with disjoint interior holes. Lines, arcs, circles and through-point cubics are supported. Draw a shifted spline explicitly. Sketch resolution applies in parameter units, so avoid details near 0.0001 in u or v. Domain checks include extrema between sketch points. Loop validation uses chords within 0.00000025 parameter units. Make disconnected islands as separate faces.

The mesh uses constrained triangulation and shared midpoint subdivision. Interior triangles use [local derivative bounds](trim-mesh.md) on the bicubic knot cells they overlap. The mapped edges use adaptive cubic Hermite fits with quarter, half and three-quarter sample checks at 0.000001 mm. This sampling does not certify a maximum seam error. Tight or highly nonuniform spans may require splitting the surface. Extrusion checks the whole underlying patch for folds along the translation, including outside the trim. Split off an unused fold before trimming. For related workflows see [sewing independent trimmed faces](trim-sew.md), [projecting curves](projection.md) and [checked 3DM to STEP conversion](freeform-exchange.md).

Run `blood test --release -k trim`. The [geometry tests](../pkg/solid/shape/trim_tests.blood) check analytic projected area and volume, rational evaluation, refinement and invalid inputs. The [STEP tests](../pkg/step/trim_tests.blood) use the Bloodworks reader at 0.001 mm tolerance and verify volume and closure. A second case checks both through holes survive a round trip by tracing the loops on both caps again.
