# Freeform surfaces

Use `bw.solid.Nurbs` to design a fairing, cover or sculpted face by its control points. Keep the definition with the design. Move a control, add a row of controls, or divide the surface into pieces before making solids. The same project can use sketches, analytic primitives, B-splines and booleans together. No setting or new dependency is required.

For a drilled plate, bearing seat or other shape with a simple exact construction, start with the corresponding primitive or sketch. For an organic outline with a regular cross section, try a sweep or a loft. Reach for a control net when the shape needs independent control in two directions.

For a single [elliptical opening](ellipse-trim.md) on a flat rectangular patch, supply a rational trim in surface coordinates. An oblique cut can give a circular bore when viewed down its axis.

| Goal | Start here |
| --- | --- |
| Add controls while keeping the shape | [Degree elevation and knot insertion](degree.md) |
| Wrap a profile around a bore or make a closed ring | [Periodic curves and surfaces](periodic.md) |
| Find the common curves of two surfaces | [Experimental intersections and trim outlines](intersections.md) |
| Keep an irregular boundary or cut holes in parameter space | [Trim and untrim](trimming.md) |
| Read or write standalone Rhino curves or surfaces | [3DM exchange](rhino.md) |

## A bowed panel

Within `bw.solid` the short names below work directly. In a design program, prefix the types and `v3` with `bw.solid.`.

```blood
let k = Knots.uniform(2, 3)?
let panel = Nurbs { u: k.clone(), v: k, net: [
    v3(0.0, 0.0, 0.0),  v3(0.0, 3.0, 0.0),  v3(0.0, 6.0, 0.0)
    v3(5.0, 0.0, 0.0),  v3(5.0, 3.0, 5.0),  v3(5.0, 6.0, 0.0)
    v3(10.0, 0.0, 0.0), v3(10.0, 3.0, 0.0), v3(10.0, 6.0, 0.0)
] }
let centre = panel.at(0.5, 0.5)?
let refined = panel.insert(.U, 0.4)?
let changed = refined.edited(1, 1, v3(2.0, 3.0, 2.5))?
let part = changed.extrude(V3.Z.scale(2.0), 0.02, "cover")?
```

The centre of the original quadratic panel is at (5, 3, 1.25) mm. The middle control point pulls the surface towards z = 5. Each operation returns a new value. `extrude` translates the face by a vector, so the wall measures 2 mm **along Z** in this example. A constant thickness normal to a curved surface would require an offset. The solid has six named faces, `cover start`, `cover end`, `cover u0`, `cover u1`, `cover v0`, `cover v1`. Each side shares the exact cubic boundary controls of the cap. Check `part.inspect()` and `bw.step.trace(part)` in a tasks context.

## Geometry and editing

- Use a rectangular control net in mm, with v varying fastest. `weights` defaults to all ones. To draw a circular quadrant, use three quadratic controls at the ends and the intersection of the tangent lines, with weights 1, √½, 1. Repeat each weight down its row for a straight cylindrical surface.
- `Knots.uniform(degree, count)` generates a clamped vector spanning 0 to 1. For nonuniform spacing supply `Knots { degree: 2, values: [0.0, 0.0, 0.0, 0.3, 1.0, 1.0, 1.0] }` for four controls. Bloodworks uses the full vector of length count + degree + 1. Converting a clamped Rhino knot list requires one extra copy of the first and last entries. [McNeel explains the difference in conventions.](https://www.rhino3d.com/en/features/nurbs/)
- `check()` validates the domain, multiplicities, points and positive weights. `at(u, v)` gives the exact rational point, `du` and `dv`, with right derivatives at interior knots. `du.cross(dv)` gives the normal direction on a regular surface. The order is relevant when matching faces.
- `insert(.V, t)` refines the net in homogeneous coordinates while preserving shape. `edited(i, j, point, .Some(weight))` changes a point and its influence. `split(.V, t)` returns two patches in their original parameter ranges, each including the cut row. These are complete rectangular pieces. Use [UV trimming](trimming.md) for an outline with holes. [McNeel's surface overview](https://www.rhino3d.com/kb/rhino-nurbssurfaces/) illustrates how trimmed surfaces differ from their control nets.

## What reaches a STEP file

The mathematical surface stays rational until `patch()` or conversion into a solid. The solid kernel and STEP writer work with piecewise bicubic B-splines. Polynomial spans through degree three in each direction convert exactly up to roundoff. For higher degrees or varying weights, Bloodworks fits bicubics with matching endpoint positions, slopes and twists, subdividing until a Bernstein bound on the positional error is at most 0.000001 mm by default. For a homogeneous numerator X, denominator W and candidate patch P, this bounds the control coefficients of X − WP divided by the corresponding positive coefficients of W, all expressed at bidegree (p+3,q+3) for a surface of bidegree (p,q). The bound concerns position in exact arithmetic. It does not certify curvature or include STEP text rounding. The original rational controls and weights stay in the Blood source.

The STEP path assumes continuous first derivatives within each face. At a crease or a jump in parameter speed, split at the reported knot first. Extrusion requires a regular projection along the supplied vector. Conservative derivative checks can reject a valid shape. Inserting knots or splitting into smaller pieces may help. `extrude` uses a separate mesh tolerance in mm, default 0.02, and checks the resulting triangles for crossings.

Run `blood test --release -k NURBS` for the exact circle and curvature, knot refinement and splits, malformed nets, closed panel volume, and the rational quarter-cylinder panel traced to six faces and twelve shared edges and read back from STEP. The reference is a right-angle sweep in the xy plane of radius 10 mm, length 6 mm translated by (1, 1, 0) mm. Its projected volume is 120 mm³. This round trip uses the Bloodworks reader.

## Loft and reuse a boundary

`bw.solid.Spline` is a 3D profile with a knot vector, Cartesian points and optional weights. A loft through two curves is ruled. Three or four curves give a quadratic or cubic interpolant through equally spaced stations in v. Use the same u knot vector and curve direction in all profiles. The interpolation is in homogeneous coordinates and can overshoot. If any resulting weight is nonpositive the operation fails.

```blood
let a = panel.isocurve(.V, 0.0)?
let b = panel.isocurve(.V, 0.5)?
let c = panel.isocurve(.V, 1.0)?
let skin = Nurbs.loft([a, b, c])?
let (left, right) = skin.split(.U, 0.45)?
let seam = left.continuity(.UMax, right, .UMin)?
```

An isocurve fixes one parameter. For example, fixing v leaves u varying. The first and last values of the fixed parameter give the two boundary curves. Interpolating the three sections above reconstructs the quadratic panel.

## Check a seam

Following [Rhino's EdgeContinuity workflow](https://docs.mcneel.com/rhino/8/help/en-us/commands/edgecontinuity.htm), compare the following quantities in order. The design sets the tolerances.

| Order | Output | Interpretation |
| --- | --- | --- |
| G0 | `gap_mm` | Distance between corresponding points |
| G1 | `angle_deg` | Larger of the turns of the oriented normal and edge tangent. A folded-back seam gives 180° |
| G2 | `curvature_per_mm` | Largest absolute difference of normal curvature over tangent directions, evaluated in orthonormal seam frames |

Each output includes the worst sampled location as a fraction of the first edge. The default samples eight divisions per span, including both sides of each interior knot. This detects steps and kinks, with no guarantee of a global maximum. The computation uses exact rational derivatives. It aligns opposite directions by endpoints and compares equal normalized parameter fractions. Two copies of the same curve traced at different speeds may therefore fail the check. Interpret G2 only after G0 and G1 pass. Sharp boundaries can be intentional.

## Sew a closed shell

Give `bw.solid.surface_edges(faces)?` a vector of unique names paired with NURBS surfaces. Each reported edge identifies the face by its input index and the border by `.UMin`, `.UMax`, `.VMin` or `.VMax`. Use `naked` to find missing neighbours, `ambiguous` for multiple candidate neighbours and `joins` to inspect matched edges and reversals. See [McNeel's edge diagnostics](https://docs.mcneel.com/rhino/8mac/help/en-us/commands/showedges.htm).

When the surface set encloses one volume, call `bw.solid.sew(faces)?` in a tasks context. The result is an ordinary named solid for booleans, inspection and STEP. Sewing compares entire piecewise cubic edges, using a Bernstein bound on the gap within each common interval. Each pair must agree within 0.00001 mm after conversion to cubic patches. The default mesh tolerance is 0.02 mm. Edge matching remains strict when the mesh is coarse. Face orientations are propagated across the shell and seam vertices are shared. The mesh must pass solid inspection.

This first implementation handles complete rectangular faces meeting one-to-one. Different knot counts, opposite directions and rescaled domains are supported. Split surfaces to line up their boundaries first. T-junctions, self-seams, arbitrary trim loops as inputs and collapsed edges are outside this workflow. A common subdivision grid keeps every edge conforming but can be costly. The limits are 256 faces and 500,000 mesh points before joining. Intersection checks operate on the resulting facets.

[The arched cover example](../pkg/step/sew_tests.blood) joins six faces with different parameter directions and knots. It checks twelve shared edges, eight corners and 340 mm³ volume. A second check cuts a cylindrical bore through the roof, verifies both loops of the trimmed roof and reads back the STEP with one through-hole. Run `blood test --release -k sew` to include missing, bowed and duplicate edge checks.
