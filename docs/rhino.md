# Rhino geometry exchange

Use `bw rhino` when a design starts with curves, surfaces or trimmed B-reps from a Rhino 3DM file. Bloodworks reads the object table directly. The ordinary build and runtime use only Blood. Keep the source archive for its original layers, object names, history, rendering data and other document information.

```sh
./target/bw rhino hull.3dm
./target/bw rhino hull.3dm --json --controls
./target/bw rhino hull.3dm --out hull-geometry.3dm
./target/bw rhino part.3dm --step checked.step --json
```

Choose one output. `--step` requires exactly one closed, supported B-rep. It checks the sewn solid and rereads the generated STEP before writing a new file. The [worked exchange](freeform-exchange.md) includes measured results for a trimmed plate with a through-hole.

Start with the summary. For a B-rep, `--json` lists faces with their orientation and loop sizes. Add `--controls` for the ordered UV loops, full knot vectors, Cartesian controls and optional weights. The surface layout has v varying fastest. Coordinates use the Bloodworks CAD frame in millimetres. Rhino (x,y,z) becomes (x,z,−y), followed by the unit scale. UV loops keep their original parameter values. Export uses the inverse rotation and writes millimetres.

A complete read returns 0. Unsupported object classes appear in the list by UUID, give exit code 3 and prevent any output file. A malformed file, unsupported spline representation or unspecified scale gives 4. Check the units in Rhino and save in millimetres when the units are missing or custom. The output path must be new. An empty object table gives an empty result.

## Edit one standalone control point

First inspect the actual file. With `--json --controls`, look for `point_edit.available`. A false value comes with a `reason`. When available, select a control from `objects[OBJECT].points_mm[POINT]`. Both indices start at zero. For a surface, `POINT = uIndex * counts[1] + vIndex`. Use the displayed arrays even if the input came from a different control layout in Rhino.

```sh
./target/bw rhino open.3dm --json --controls
./target/bw rhino open.3dm --set-point 1,7,58.42,19.716,-17.78 --out raised.3dm --json
./target/bw rhino raised.3dm --json --controls
```

In this example the second object is a 4 × 3 surface. Its control at (2, 1) moves from approximately (58.42, 13.716, −17.78) to (58.42, 19.716, −17.78) mm. Give the **absolute** Cartesian position in Y-up mm even if the archive uses inches. The rational weight stays fixed. Moving a control changes the curve or surface over the support of its basis function. The geometry generally does not pass through the control.

The edit report still describes the input. Its `edited_point` gives `object_index`, `point_index`, `before_mm` and the verified `after_mm`. The new geometry-only file is named by `geometry_only_out`. Keep the original for its document information.

- Give one `--set-point` with one `--out`. The entire object table must consist of standalone open curves or surfaces. A B-rep, even a single trimmed face elsewhere in the file, blocks this operation. Open lines and arcs use the spline conversions described under [Scope](#scope).
- Clamped end controls interpolate the ends of a curve and the four corners of a surface. To protect closed and periodic geometry, the command rejects even one pair of ends or corners within 10⁻⁶ mm on any object before or after the edit. It also refuses moving the selected point within 10⁻⁶ mm of a neighbour along either control axis.
- Each coordinate must have magnitude below 100,000 mm. The move must exceed 10⁻⁹ mm. A malformed request, invalid index or blocked position returns 2. An unsupported edit on an otherwise readable closed object or B-rep returns 4. These checks cannot rule out every fold, self-intersection or loss of tangency.
- Before creating the output, the command decodes the candidate bytes. It checks object order and kind, every degree, knot and weight, and every Cartesian coordinate against the input except for the one requested change. Unweighted coordinates must match exactly. Rational coordinates allow four binary64 machine epsilons of relative error for multiplication by the weight and its reciprocal. The writer creates the new path exclusively and rereads it to check the saved bytes. Use the result only on exit 0. An interrupted disk write can leave a partial new file.

## Use the geometry directly

In a Blood program with file access, read the bytes, select a surface and use the usual [freeform tools](freeform.md). This example expects a standalone surface as the first object.

```blood
let model = bw.io.read_3dm(std.sys.Fs.read("hull.3dm")?)?
if !model.items.is_empty() && model.items[0] is .Surface { surface } {
    let u = (surface.u.low() + surface.u.high()) * 0.5
    let refined = surface.insert(.U, u)?
    let bytes = bw.io.encode_3dm([.Surface { surface: refined }])?
    std.sys.Fs.write_atomic("refined-face.3dm", bytes)?
}
```

The example writes just the selected face. Choose a knot strictly inside a span if the midpoint already has full multiplicity. To exchange all the supported objects use `bw.io.encode_3dm(model.items)?`. This call rejects unsupported entries. Pass a [periodic surface](periodic.md) through `clamped()?` to export one full period.

## Trimmed faces and closed shells

Draw straight segments in the surface’s parameter domain. Walk the outer loop counterclockwise and each hole clockwise. Omit the closing vertex. This example makes a 10 × 8 mm plate with a 4 × 2 mm opening. It writes the open face and a separate solid 2 mm thick.

```blood
let k = bw.solid.Knots.uniform(1,2)?
let surface = bw.solid.Nurbs { u: k.clone(), v: k, net: [
    bw.solid.v3(0.0,0.0,3.0), bw.solid.v3(0.0,8.0,3.0)
    bw.solid.v3(10.0,0.0,3.0), bw.solid.v3(10.0,8.0,3.0)
] }
let face = bw.io.RhinoFace { surface, loops: [
    [(0.0,0.0),(1.0,0.0),(1.0,1.0),(0.0,1.0)]
    [(0.3,0.375),(0.3,0.625),(0.7,0.625),(0.7,0.375)]
] }
let sheet = bw.io.encode_3dm([.Brep { faces: [face.clone()] }])?
let plate = bw.io.encode_3dm([face.extruded(bw.solid.V3.Z.scale(2.0))?])?
std.sys.Fs.write_atomic("sheet.3dm",sheet)?
std.sys.Fs.write_atomic("plate.3dm",plate)?
```

For a read-back `.Brep { faces }` with polygon and circular trims, use `faces[i].trimmed()?` to recover the [kernel trim](trimming.md) and query membership, evaluate points or mesh the retained area. The trim follows the underlying surface normal. If `faces[i].reversed` is true, the outward face normal points the other way. Reversing a face leaves its UV winding unchanged.

For [curved plates pierced by round bores](graph-bore-rhino.md), use `RhinoItem.from_bore(trim)?` to write the complete shell and `item.graph_bore()?` to recover the verified trim. Each cap has a weighted UV spline in `bore_hole`. The CLI includes its controls under `bore_hole_uv` with `--json --controls`.

- `face.extruded(by)?` runs the kernel’s extrusion checks, then builds two rational caps and one ruled NURBS wall per trim. It keeps the original surfaces and shared 3D edge curves in the archive.
- For an existing solid with planar faces and straight edges, use `bw.io.RhinoItem.from_solid(part)?` in a tasks context. This traces the real face loops and refuses curved surfaces. Pass the returned item to `bw.io.encode_3dm([item])?`.
- For independently drawn faces, pass one connected, consistently oriented closed shell in `.Brep { faces }`. Adjacent trims must cover one another completely. Each shared edge requires two uses, opposite after face orientation, and each vertex needs a connected fan. Separate objects belong in separate items.

The [openNURBS layout](https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_brep_io.cpp) stores UV curves, 3D curves, underlying surfaces and their topology separately. Bloodworks reconstructs and checks both directions of the references. Isoparametric edges use exact subcurves. For a diagonal line the writer splits at crossed knots, then multiplies the two Bernstein bases on each span in homogeneous coordinates. The result has degree equal to the sum of the surface degrees. No tessellation sets the edge shape.

McNeel also validates an [isoparametric flag](https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_surface.cpp) for each trim. Near-horizontal and near-vertical lines use the [NURBS end spans](https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_nurbssurface.cpp) and [parameter tolerance](https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_math.cpp) for this flag only. The UV endpoints and lifted edge geometry stay unchanged.

### Circular holes

Use `circular_holes` for complete circles. Give the centre and radius in the original UV domain. Polygon holes can remain in `loops`. This example makes a 6 × 6 × 2 mm plate with a 2 mm diameter bore.

```blood
let k = bw.solid.Knots.uniform(1,2)?
let square = bw.solid.Nurbs { u: k.clone(), v: k, net: [
    bw.solid.v3(-3.0,-3.0,0.0), bw.solid.v3(-3.0,3.0,0.0)
    bw.solid.v3(3.0,-3.0,0.0), bw.solid.v3(3.0,3.0,0.0)
] }
let face = bw.io.RhinoFace {
    surface: square
    loops: [[(0.0,0.0),(1.0,0.0),(1.0,1.0),(0.0,1.0)]]
    circular_holes: [bw.io.RhinoCircle { centre: (0.5,0.5), radius: 1.0/6.0 }]
}
let bytes = bw.io.encode_3dm([face.extruded(bw.solid.V3.Z.scale(2.0))?])?
```

The support must be an unweighted 2 × 2 degree-one patch with equal parameter spans. Its controls must form an exact square. A slight warp, skew or unequal scale fails the check. Each UV radius must exceed 0.0001. Keep holes strictly inside the outline and clear of one another.

Each hole has four clockwise [UV arc records](https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_arccurve.cpp#L248-L262). They store the [centre and radius](https://github.com/mcneel/opennurbs/blob/8.x/opennurbs_archive.cpp#L1365-L1404) directly. Each arc runs from 0 to π/2 in a local frame whose axes point to successive cardinal directions. The corresponding 3D edge is a rational quadratic with weights 1, √½, 1. A normal extrusion gives four quarter-cylinder walls.

The reader checks all four arcs, the closed UV and 3D loops, and the lifted edge curves. A loop may start at any quadrant. The returned face lists polygon loops and circles separately. `face.trimmed()?` recovers a full sketch arc for each circle.

In `bw rhino FILE.3dm --json --controls`, `uv` holds the polygon loops and `circular_holes_uv` holds `[u, v, radius]` per circle. Each circle contributes a 4 to `loop_sizes`. From the modeler, `RhinoFace.from_trimmed` uses `Trimmed.polygon_and_circle_loops` to recover both types. `Trimmed.polygon_loops` still refuses any curved trim.

## Scope

- The reader understands the narrow and wide chunk layouts of versions 2 through 8. It checks record boundaries, file length and CRCs on the geometry leaves it decodes. It does not validate all ancillary data. The writer creates version 3 geometry archives.
- Standalone 3D NURBS curves and surfaces use positive weights and degrees 1–11. The reader limits each axis to 100,000 controls and each object to a million. The normal kernel size limits apply. Nonclamped domains, including periodic geometry, become clamped through exact knot insertion. The control layout can change. The modeler can edit the two sides of an imported seam independently. The CLI point edit refuses closed geometry.
- Lines become degree-one splines. Arcs and circles become rational quadratic spans with the same locus and domain. The parameter within a span is nonlinear in angle.
- A supported B-rep contains one trimmed face or one closed shell of at most 256 faces and 4,096 trims. UV edges must be longer than 0.0001 parameter units. The 3D edge degree must be at most 11. Large control nets combined with many trims or knot crossings can require splitting the object. Matching vertices and edge controls must agree within 10⁻⁸ mm. The edge comparison requires matching normalized knot layouts after degree elevation and proportional weights.
- The reader accepts NURBS and plane surfaces with straight UV trims, the four-arc holes described above and the four rational quadrants of a verified graph bore. It requires one surface per face and one full curve per trim or edge. Spatial edge parameters are normalized during exchange. Other curved UV trims, seams, singular trims, partial curve proxies, open multi-face shells and separate enclosed cavities are outside this path. Meshes, polycurves and block instances remain unsupported. The reader never substitutes the untrimmed surface for a B-rep.
- For supplied shells these are geometry and connectivity checks. They do not rule out every interior fold or global self-intersection. Check the physical solid separately before fabrication.

## Independent verification

`blood test --release -k 3DM` runs the in-tree tests. For an external check, the [McNeel openNURBS examples](https://github.com/mcneel/opennurbs/tree/eb92af3ba1806b0a34a99aba0d3bda83e3d46083/example_files) supplied the curves, surfaces and trimmed surface files for V2, V3, V5, V6 and V7. A separate [rhino3dm 8.35.0](https://pypi.org/project/rhino3dm/8.35.0/) process read the input and Bloodworks output. It checked object counts, valid geometry and millimetre units. For each input curve it compared 101 uniformly spaced parameter samples, using McNeel’s own NURBS conversion for arcs. For each surface it compared a 21 × 21 parameter grid. Inch coordinates were multiplied by 25.4.

The same check included a V8 periodic cubic curve and a rational degree 11 × 3 surface with a periodic v axis written in V4 and V8. The largest Euclidean difference over 4,326 standalone samples was below 6 × 10⁻¹⁴ mm. The V6 example surface file was empty in both readers. The two unitless V5 examples were rejected.

### Point edits

The [CLI tests](../app/bw/exchange/rhino_edit_tests.blood) check sample values from the rational basis functions, refusal of mixed topology and closed geometry, source protection and deliberately damaged readbacks. Run `blood test --release -k '3DM point edit'`.

For a separate check, McNeel’s rhino3dm 8.35.0 wrote a V8 inch file containing a rational quadratic curve with nonuniform knots, a rational 4 × 3 surface and a cubic curve with unit weights. Three runs changed one point apiece, including the surface example above. McNeel found all three objects valid in each millimetre output. Degrees, knot vectors and weights agreed exactly. The largest error was below 8 × 10⁻¹⁵ mm for a requested point and 3 × 10⁻¹⁴ mm across the 60 other controls.

For comparison, a second copy of the source geometry received the same edit directly in McNeel’s library. The reference control was stored as `(X, −Z, Y) × weight / 25.4` with its original weight. At 61 parameter values per curve and a 31 × 31 surface grid per run, the maximum distance from this reference over 3,249 samples was below 4.4 × 10⁻¹⁴ mm. Each edited object moved by more than 1 mm at a sampled point. Separate files containing a periodic cubic, a circle or an unsupported point object all blocked output.

### B-rep checks

The [Blood tests](../pkg/io/rhino_brep_tests.blood) cover trim membership, reversed faces, rational diagonals crossing knots, positive and negative extrusion, inch conversion and corrupt topology with repaired CRCs. The following checks ran separately in McNeel’s rhino3dm 8.35.0.

| Input | Independent result |
| --- | --- |
| McNeel’s `my_trimmed_surface` in V2, V3, V6 and V7 and `my_brep` in V2, V3, V5 and V7 | All eight files returned valid geometry. Counts, loop types, orientation, domains, manifold and solid status agreed. On 21 × 21 grids per surface and 101 points per directed trim, the maximum distance over 23,256 comparisons was below 3 × 10⁻¹⁵ mm. The separate V5 trimmed file had no units and was refused. |
| Perforated plate, open and closed, including McNeel V3 and V8 resaves | The open face had two loops and 72 mm² signed area. The closed manifold had 10 faces, 12 loops, 24 edges and 16 vertices. Integrating signed triangles from McNeel’s oriented trim vertices gave 240 mm² total area and 144 mm³ volume. Each hole had opposite winding to its outer loop. |
| [Square plate with a circular hole](../pkg/io/rhino_circle_tests.blood), open and closed, including McNeel V3 and V8 resaves | McNeel recognized every bore edge as a 90° arc of radius 1 mm. The solid had 10 faces, 12 loops, 24 edges and 16 vertices. Across 8,928 edge and wall samples the maximum combined radial and axial error was below 6 × 10⁻¹⁶ mm. |
| Tilted plate with a square opening and two off-centre bores, including a V8 resave | McNeel recovered the 0.5 and 0.55 mm radii. The solid had 18 faces, 48 edges and 32 vertices. The maximum error over 11,904 bore samples was below 3 × 10⁻¹⁵ mm. |
| Reversed rational triangular face with a triangular hole | McNeel read two loops and six edges. The largest error against the analytic surface and lifted trims was below 5 × 10⁻¹⁵ mm over 1,047 samples, including after a V8 resave and another exchange. |
| Same face extruded by +2 and −2 mm along Z | Both were valid manifold solids with 8 faces, 10 loops, 18 shared edges and 12 vertices. The largest error against the analytic caps and walls was below 6 × 10⁻¹⁵ mm across 7,056 samples. |
| McNeel-created 3 × 6 × 11 inch box in every version V2 through V8 | All seven exports returned valid six-face solids in millimetres. The signed volume was 3,244,638.672 mm³. |

To repeat the external comparison, take the [original example files](https://github.com/mcneel/opennurbs/tree/eb92af3ba1806b0a34a99aba0d3bda83e3d46083/example_files), run `bw rhino input.3dm --out returned.3dm`, then open both models independently. Follow each loop’s trims in order, sampling the referenced edge over its domain in reverse when the trim reverses it. This avoids depending on internal edge numbers. These are sampled checks in McNeel’s library. The Rhino desktop application and arbitrary production files remain untested.
