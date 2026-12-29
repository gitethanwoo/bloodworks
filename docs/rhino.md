# Rhino geometry exchange

Use `bw rhino` when a design starts with standalone curves or surfaces from a Rhino 3DM file. Bloodworks reads the object table directly. The ordinary build and runtime use only Blood. Keep the source archive for its original layers, object names, history, rendering data and other document information.

```sh
./target/bw rhino hull.3dm
./target/bw rhino hull.3dm --json --controls
./target/bw rhino hull.3dm --out hull-geometry.3dm
```

Start with the summary. Request controls when you need the full knot vectors, Cartesian controls and optional weights. The surface layout has v varying fastest. Coordinates use the Bloodworks CAD frame in millimetres. Rhino (x,y,z) becomes (x,z,−y), followed by the unit scale. Export uses the inverse rotation and writes millimetres.

A complete read returns 0. Unsupported object classes appear in the list by UUID, give exit code 3 and prevent any output file. A malformed file, unsupported spline representation or unspecified scale gives 4. Check the units in Rhino and save in millimetres when the units are missing or custom. The output path must be new. An empty object table gives an empty result.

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

## Scope

- The reader understands the narrow and wide chunk layouts of versions 2 through 8. It checks record boundaries, file length and CRCs on the geometry leaves it decodes. It does not validate all ancillary data. The writer creates version 3 geometry archives.
- Standalone 3D NURBS curves and surfaces use positive weights and degrees 1–11. The reader limits each axis to 100,000 controls and each object to a million. The normal kernel size limits apply. Nonclamped domains, including periodic geometry, become clamped through exact knot insertion. The control layout can change and the imported seam can be edited independently on either side.
- Lines become degree-one splines. Arcs and circles become rational quadratic spans with the same locus and domain. The parameter within a span is nonlinear in angle.
- Meshes, polycurves, block instances and B-reps, including trimmed faces, remain unsupported. No underlying face is silently substituted for a B-rep. Use [UV trimming](trimming.md) inside Bloodworks and STEP for finished solids. The 3DM writer accepts curves and untrimmed surfaces.

## Independent verification

`blood test --release -k 3DM` runs the in-tree tests. For an external check, the [McNeel openNURBS examples](https://github.com/mcneel/opennurbs/tree/eb92af3ba1806b0a34a99aba0d3bda83e3d46083/example_files) supplied the curves, surfaces and trimmed surface files for V2, V3, V5, V6 and V7. A separate [rhino3dm 8.35.0](https://pypi.org/project/rhino3dm/8.35.0/) process read the input and Bloodworks output. It checked object counts, valid geometry and millimetre units. For each input curve it compared 101 uniformly spaced parameter samples, using McNeel’s own NURBS conversion for arcs. For each surface it compared a 21 × 21 parameter grid. Inch coordinates were multiplied by 25.4.

The same check included a V8 periodic cubic curve and a rational degree 11 × 3 surface with a periodic v axis written in V4 and V8. The largest Euclidean difference over 4,326 samples was below 6 × 10⁻¹⁴ mm. The V6 example surface file was empty in both readers. The two unitless V5 examples were rejected. Four other trimmed files reported an unsupported B-rep. These are sampled geometry checks with McNeel’s library. The Rhino desktop application and arbitrary production files remain untested.
