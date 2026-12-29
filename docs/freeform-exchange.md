# From a surface intersection to a checked part

Build two small geometric references and convert a Rhino solid into STEP. These commands use only Blood. Choose a directory and output file that do not already exist.

```sh
blood build bw.main --release -o target/bw
blood run bw.samples.main --release -- target/parts
./target/bw rhino target/parts/saddle.3dm --controls --json
./target/bw rhino target/parts/saddle.3dm --step target/parts/converted.step
./target/bw inspect target/parts/converted.step --all --json
blood test --release -k 3DM
```

## What the two cuts exercise

The [source](../app/bw/samples/main.blood) uses millimetres. In the equations below, Z is the coordinate normal to the reference plane. The archive and STEP use the [usual CAD coordinates](rhino.md).

**Open cuts.** A saddle at z = 2 + xy/24 sits over an 8 × 6 rectangle. A 2 × 2 square cuts through the centre. The base and the saddle start larger than the outline. Each of eight vertical walls crosses both surfaces. The code checks there is one open branch per crossing, splits the wall twice, and keeps the region containing a point halfway along the wall at z = 1. Reversing the cutting direction still selects the same material.

Each wall has constant x or y, so each cap edge is straight in 3D. The [wall routine](../app/bw/samples/ruled.blood) verifies every cut sample before retaining the four corners. This simplification is specific to this construction. The example writes the ten faces as a 3DM, reads that archive and [sews the faces](trim-sew.md) before STEP export. The xy term integrates to zero over both centred rectangles. The material volume is 2 × (48 − 4) = **88 mm³**.

**Closed cut.** A paraboloid at z = (x² + y²)/4 intersects the plane z = 1 in a circle of radius 2. The code [fits a circular outline](circular-outline.md) to the computed loop in the plane. The plane spans 8 mm per parameter unit, so the fitting limit is 0.001/8 in UV. This bound applies to the sampled loop. The original intersection has its own 0.001 mm tolerance. Extruding the trimmed plane 2 mm gives two planes and one cylindrical wall, with an expected volume of **8π mm³**.

## Use a different part

For a polygon-trimmed NURBS face call `bw.io.RhinoFace.from_trimmed(face, reversed)?`. The flag reverses its normal. A curved trim is refused, so no arc silently becomes a chord. Create a `bw.io.RhinoItem.Brep` from the faces or select one from `bw.io.read_3dm`. In a tasks context, `item.sew()?` checks incidence, orientation and shared edges and returns a solid suitable for further modeling.

`bw rhino FILE.3dm --step NEW.step` takes one closed B-rep. It rejects a single open face, multiple objects, conflicting output flags and existing destinations. Unsupported object classes prevent output. See the [reader limits](rhino.md) for the supported subset. The 0.001 mm meshing tolerance does not relax the boundary agreement required for sewing.

The command rereads the generated STEP at the same resolution. It checks for a single sound body with no point contacts and unchanged through-holes and cavities. It integrates the traced faces before and after transfer and requires the absolute volume difference plus both estimated errors to be less than 0.0001 times the original volume. A success includes `step_volume_mm3` in JSON. This check can catch a loss inside the conversion. It cannot detect every wrong shape of equal volume or prove that another reader interprets the file correctly.

## Independent checks

McNeel rhino3dm 8.35.0 read the Bloodworks archive as one valid, manifold solid in millimetres with 10 faces, 24 edges and 16 vertices. McNeel then wrote a version 8 archive. The Bloodworks command above converted that file to STEP. Open CASCADE 7.9.3.1 independently read the actual STEP files with no transfer warnings or faulty faces.

| STEP source | Volume in mm³ | Relative error against the formula |
| --- | ---: | ---: |
| Saddle via the original 3DM | 87.99999999999993 | < 10⁻¹⁴ |
| Saddle via McNeel version 8 | 87.99999999999993 | < 10⁻¹⁴ |
| Extruded closed cut | 25.132239969853096 | 1.994 × 10⁻⁵ |

For both plate files the independent topology was one shell, 10 faces, 12 loops, 24 edges and 16 vertices. Use [STEP replay](step-oracle.md) with measurements taken from the same bytes for a new export. These tests cover the examples above. SOLIDWORKS and physical inspection are separate checks.
