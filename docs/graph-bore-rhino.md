# Round bores in curved plates through Rhino 3DM

The [graph bore](graph-bore.md) models a plate with two translated Bézier caps and a cylindrical through hole. Use `RhinoItem.from_bore` to exchange the whole solid. It keeps both editable cap surfaces, the original rational trim in each cap’s UV domain and the eight ruled walls. The archive contains one closed B-rep with no cached meshes.

## Write and reopen

Start with `trim` from [the 10 mm through hole](graph-bore.md#a-10-mm-through-hole). The first two calls are sufficient for export.

```blood
let item = bw.io.RhinoItem.from_bore(trim)?
let bytes = bw.io.encode_3dm([item])?
let file = bw.io.read_3dm(bytes)?
let source = file.items[0].graph_bore()?
if source is .Some(t) {
    let original = t.untrim()
    let opening = t.opening()
    let solid = t.solid(0.005)?
}
```

For an ordinary B-rep, `graph_bore()` returns `.None`. On graph caps, `RhinoFace.bore_hole` contains the full quadratic spline. Use `graph_bore()` to query membership or mesh a cap. Calling `RhinoFace.trimmed()` on such a cap fails because that path cannot represent general UV ellipses. In a tasks context `file.items[0].sew(0.005)?` checks the complete shell and builds the solid.

Generate the five files in a new directory. The command checks one through hole and the analytic volume after reopening each archive. The [Rhino CLI](rhino.md) reports the spline in `bore_hole_uv` when controls are requested.

```sh
blood test --release -k "3DM graph bore"
blood run bw.samples.bores.main --release -- --3dm target/graph-bores
blood build bw.main -o target/bw
./target/bw rhino target/graph-bores/oblique.3dm --json --controls
./target/bw rhino target/graph-bores/oblique.3dm --step target/oblique.step
```

## The rim and its walls

Each clockwise quadrant is a rational degree-two 2D NURBS curve. Its three weights and parameter subinterval come directly from the supplied loop. Let the quadrant in normalized cap coordinates be (U/W, V/W), where U, V and W are quadratic polynomials. The [3D lift](../pkg/io/rhino_lift.blood) substitutes those two coordinates into the degree (n,m) tensor-product Bernstein basis. For pole (i,j), the numerator factor is

```text
C(n,i) Uⁱ (W−U)ⁿ⁻ⁱ × C(m,j) Vʲ (W−V)ᵐ⁻ʲ
```

The sum of the factors is Wⁿ⁺ᵐ. Multiplying the Bernstein coefficients with their binomial factors produces one rational 3D Bézier edge of degree **2(n+m)**. The four bore walls join each lifted edge to its translate with the same weights in both rows. This linearly interpolates the translation and follows the cylinder exactly in real arithmetic. The four exterior walls use the original cap isocurves. For translation d, the sign of (Sᵤ × Sᵥ) · d must agree at every cap corner with the exact orientation of the affine projection.

The [shell check](../pkg/io/rhino_bore.blood) requires the two ordered caps, then the four exterior walls and four bore walls in loop order. It checks the UV identity, cap translation, orientation, knots, degrees, weights, all wall controls, lifted edge agreement, opposite edge uses and closed vertex fans. For a rational wall coordinate x of weight w, the reader allows the precise round trip (x w)(1/w) within the existing edge tolerance. It reconstructs the original controls only after the entire shell agrees.

Use one [supported graph cell](graph-bore.md#scope-and-numerical-checks) with n + m ≤ 5. A bicubic cap would require a degree-twelve lift, above the degree-eleven limit. Translation differences and weighted UV controls must be exactly representable. Arbitrary face order, partial shells, other conic trims and edits that break the verified construction fall outside this path. STEP export additionally requires the [checked cylinder seam](graph-bore.md#scope-and-numerical-checks). A short plate can be a valid Rhino solid while failing STEP’s axial separation test.

## Independent checks

McNeel’s rhino3dm 8.35.0 read each original, wrote it to V3 and V8, and reopened both copies. All 15 archives gave one valid manifold solid with **10 faces, 12 loops, 24 edges and 16 vertices**. Each edge had two oppositely directed uses after face reversal. Each model had two degree (2,2) caps and four rational degree (8,1) bore walls.

A separate check evaluated 11 × 11 points and oriented normals per surface and 101 points per directed trim. It used the analytic height function, the rational quarter parameters and McNeel’s evaluations of the stored edges and surfaces. Projected diameter midpoints located the bore axis within 9 × 10⁻¹⁶ mm. The maximum radial error was below 2.4 × 10⁻¹⁴ mm, the largest edge-to-surface gap below 4 × 10⁻¹⁴ mm and the maximum difference between oriented unit normals below 2 × 10⁻¹⁴.

The signed volume check integrated the projected boundary of each cap with McNeel’s edge values and derivatives. Each oriented edge contributes ½ ∫ (p × p′) · d̂ dt, with d̂ the unit translation direction. The upper cap gives positive area and the lower cap negative area. Multiplying by the signed separation gives the volume. Both 24- and 36-point Gauss integration agreed with the [analytic volumes](graph-bore.md#reproduction) within 3 × 10⁻¹² mm³.

| File | Signed 3DM volume (mm³) | Volume after STEP transfer to OCCT (mm³) |
| --- | ---: | ---: |
| graph.3dm | 1207.300918301 | 1207.300918754 |
| round.3dm | 1028.672587713 | 1028.672588011 |
| oblique.3dm | 1545.345175426 | 1545.345175478 |
| tilted.3dm | 2358.009606057 | 2358.009613471 |
| back.3dm | 2358.009606057 | 2358.009613471 |

Native re-encoding of every original and resave reproduced the corresponding Bloodworks 3DM bytes. All three versions of each part produced identical STEP files. Open CASCADE 7.9.3.1 read the five distinct STEP exports with no warnings, errors or faulty faces. The independent STEP replays passed. The [regression tests](../pkg/io/rhino_bore_tests.blood) include changed control points with recomputed checksums and a reverse-oriented shell.
