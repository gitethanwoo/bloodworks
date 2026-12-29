# From a surface intersection to a checked part

Build four small geometric references and convert Rhino solids into STEP. These commands use only Blood. Choose a directory and output files that do not already exist.

```sh
blood build bw.main --release -o target/bw
blood run bw.samples.main --release -- target/parts
./target/bw rhino target/parts/saddle.3dm --controls --json
./target/bw rhino target/parts/saddle.3dm --step target/parts/converted.step
./target/bw rhino target/parts/drilled.3dm --controls --json
./target/bw rhino target/parts/warped.3dm --step target/parts/warped.step
./target/bw inspect target/parts/converted.step --all --json
blood test --release -k 3DM
```

## What the examples exercise

The [source](../app/bw/samples/main.blood) uses millimetres. In the equations below, Z is the coordinate normal to the reference plane. The archive and STEP use the [usual CAD coordinates](rhino.md).

**Open cuts.** A saddle at z = 2 + xy/24 sits over an 8 × 6 rectangle. A 2 × 2 square cuts through the centre. The base and the saddle start larger than the outline. Each of eight vertical walls crosses both surfaces. The code checks there is one open branch per crossing, splits the wall twice, and keeps the region containing a point halfway along the wall at z = 1. Reversing the cutting direction still selects the same material.

Each wall has constant x or y, so each cap edge is straight in 3D. The [wall routine](../app/bw/samples/ruled.blood) verifies every cut sample before retaining the four corners. This simplification is specific to this construction. The example writes the ten faces as a 3DM, reads that archive and [sews the faces](trim-sew.md) before STEP export. The xy term integrates to zero over both centred rectangles. The material volume is 2 × (48 − 4) = **88 mm³**.

**Closed cut.** A paraboloid at z = (x² + y²)/4 intersects the plane z = 1 in a circle of radius 2. The code [fits a circular outline](circular-outline.md) to the computed loop in the plane. The plane spans 8 mm per parameter unit, so the fitting limit is 0.001/8 in UV. This bound applies to the sampled loop. The original intersection has its own 0.001 mm tolerance. Extruding the trimmed plane 2 mm gives two planes and one cylindrical wall, with an expected volume of **8π mm³**.

**Drilled square.** A 6 × 6 mm plane with a radius 1 mm hole starts as a trimmed face. Bloodworks retains the hole as four [quarter arcs](rhino.md) in each cap and four rational walls. The thickness is 2 mm. The expected volume is **72 − 2π mm³**.

**Warped triangle.** A rational bilinear patch has a triangular opening and a triangular exterior. In normalized parameters its projected coordinates are x = 10u(1 + v)/(1 + uv) and y = 8v(1 + u)/(1 + uv). Extruding 2 mm in Z gives a volume integral with integrand 160(1 + u + v − uv)/(1 + uv)³. Integrate over the unit right triangle and subtract the triangle at (0.2, 0.25) with legs 0.1 and 0.125. Composite Simpson integration over both triangles with 512 and 1,024 intervals per direction agrees within 10⁻⁹ mm³ at **99.25660053 mm³**.

The highest point matters for an installation envelope. On the high cap z = 5 + 4uv/(1 + uv). The exterior limits u + v to 1, so uv reaches at most ¼. The midpoint of the long edge at (½, ½) reaches **5.8 mm**. The untrimmed corner at 7 mm is outside the part.

## Use a different part

For a trimmed NURBS face call `bw.io.RhinoFace.from_trimmed(face, reversed)?`. The flag reverses its normal. Use polygons for the exterior and holes. A square affine support also accepts complete clockwise circular holes. Other curved trims are refused. Create a `bw.io.RhinoItem.Brep` from the faces or select one from `bw.io.read_3dm`. In a tasks context, `item.sew()?` checks incidence, orientation and shared edges and returns a solid suitable for further modeling.

`bw rhino FILE.3dm --step NEW.step` takes one closed B-rep. It rejects a single open face, multiple objects, conflicting output flags and existing destinations. Unsupported object classes prevent output. See the [reader limits](rhino.md) for the supported subset. The 0.001 mm meshing tolerance does not relax the boundary agreement required for sewing.

The command rereads the generated STEP at the same resolution. It checks for a single sound body with no point contacts and unchanged through-holes and cavities. It integrates the traced faces before and after transfer and requires the absolute volume difference plus both estimated errors to be less than 0.0001 times the original volume. A success includes `step_volume_mm3` in JSON. This check can catch a loss inside the conversion. It cannot detect every wrong shape of equal volume or prove that another reader interprets the file correctly.

## Independent checks

McNeel rhino3dm 8.35.0 read each Bloodworks archive as one valid, manifold solid in millimetres. McNeel then wrote version 8 archives. The Bloodworks command above converted those files to STEP. Open CASCADE 7.9.3.1 independently read the STEP files with no transfer warnings or faulty faces.

| STEP source | Volume in mm³ | Relative error against the formula |
| --- | ---: | ---: |
| Saddle via the original 3DM | 87.99999999999993 | < 10⁻¹⁴ |
| Saddle via McNeel version 8 | 87.99999999999993 | < 10⁻¹⁴ |
| Extruded closed cut | 25.132741228760057 | 1.66 × 10⁻¹² |
| Drilled square via original and McNeel version 8 | 65.7168149608786 | 4.08 × 10⁻⁹ |
| Warped triangle via original and McNeel version 8 | 99.25660117185448 | 6.49 × 10⁻⁹ |

The saddle and drilled square each had one shell, 10 faces, 12 loops, 24 edges and 16 vertices. The disk retained three faces in a 4,004-byte file. The warped part had eight faces, 10 loops, 18 edges and 12 vertices.

**Independent bounds check.** On the warped export Open CASCADE's `BRepBndLib.AddOptimal` returned a conservative maximum of 7.0000001 mm. [STEP replay](step-oracle.md) correctly failed that comparison. A second measurement on the same bytes used `BRepExtrema_DistShapeShape` against six external planes and checked each closest point. It returned (0, 0, 3) to (10, 8, 5.8) mm, passing replay and matching the trimmed geometry. Keep both records. A conservative bounding box can include material removed by a trim.
