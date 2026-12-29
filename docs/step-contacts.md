# STEP boundaries that meet at a point

Use `bw.step.trace` before writing a solid. A failed trace names the problem and its location. Moving the surfaces apart or giving them definite overlap often makes the design unambiguous. If a manually edited boundary representation cannot pass the contact checks, `Brep.step` and `assembly` return a diagnostic beginning with `STEP export failed` and discard any partial STEP text.

## Closed surfaces

A reader can choose a seam through a corner where two boundaries meet and lose part of the surface. The [writer](../pkg/step/write.blood) uses the following geometry.

- On a sphere, two independent contact radii define an equator. The seam avoids both contacts. For a single circular trim, the cut becomes a latitude and the seam goes through its existing endpoint. For two perpendicular circular cuts the larger circle becomes a latitude.
- On a torus cut by a sphere, pinched loops that run around the tube in opposite directions form one boundary walk through the corner twice. Loops that run along the ring stay separate. This rule does not apply to a torus cut by another torus.
- A sphere can cover all but a band around a ring while just touching its outside. The [contact check](../pkg/step/check/ring_band.blood) uses the distance between centers in an axial section and a lower bound on overlap in every section. It requires two closed edges at the same true corner. A small gap between facets at that corner must not create two separate vertices.
- At a crossing with parallel normals, the [spline fitter](../pkg/step/curve.blood) solves for directions of equal normal curvature and chooses the tangent at each end independently. At a pinch one closed edge can leave and return on different branches. Its fit uses the tighter analytic surface tolerance. Checking samples does not certify the maximum deviation along the whole curve.

## Two rims around a torus tube

For an ordinary ring torus, take the cross-section nearest the center of the cutting ball. Suppose the ball contains that whole circular section and touches it internally at one point. If the opposite section lies wholly outside the ball, each rim must go once around the tube. To see why, turn any point of the near circle through angle θ about the torus axis. Its squared distance to the ball center increases by 2dρ(1 − cos θ), where d and ρ are their distances from that axis. Both are positive. Except at the contact itself, the point must cross the sphere once in each direction before reaching the far side.

The [tracer](../pkg/step/check/ring_band.blood) checks this case for a ball center offset from the axis by less than the major radius. It runs the contact search even if a single smooth-looking edge fits the facets. The two rims must share one vertex at the calculated point and wind in opposite directions. This test allows several edges per rim. A second tangency at the far section is outside the argument.

The facets can form a single closed walk that passes the pinch twice. Its arbitrary start may also look like a contact. If both true passes are found on different sides of the same walk, the tracer keeps a separately settled start in place when moving it to the pinch would exceed the allowed distance. A start shared with another edge is ineligible.

An independent [oblique cut](../pkg/step/contact_tube_tests.blood) uses a ring of major radius 5 and tube radius 2, and a ball of radius 3.25 centered at (4, 0, ±0.75) mm. The calculated pinch is (6.6, 0, ∓1.2) mm. At height z, subtract the ball section’s overlap with the inner disk of the ring from its overlap with the outer disk. Integrating with z = 2 sin θ and 16,384 and 32,768 Simpson intervals gave 72.0890314446 mm³. Both the source and the imported solid agreed at that precision in three faceting modes, before and after rigid motion.

In the original `torus-tube-over-spin-0.step`, a single spline missed the contact by about 0.00593 mm on both passes. The corrected export has three faces, three edges and two vertices. The extra vertex starts a rim away from the pinch. This was the only changed STEP file in a comparison with the 179 original files using the same writer.

For the corrected file with SHA-256 `88fee2506d7bf1f807fe9b83818ee6d403ba9fc4f2558f8fa657e80059d0f5f4`, Open CASCADE read one solid, one shell and three faces with zero faulty faces. It added a missing seam edge on face `#736`. It measured 66.44207301953013 mm³ against the section integral of 66.4420730604699 mm³.

## A spline hole touching a flat rim

When a single closed spline hole touches the outside loop of a flat, some readers reverse the hole or reject the face. The [planar split](../pkg/step/check/planar_cut.blood) finds an existing spline knot and an outer vertex. A supporting line through that knot must separate the connector from all the spline control points. The connector must also stay inside every line, circle or ellipse supporting the outer rim. A concave arc, missing target vertex or uncertain clearance can stop export.

The writer divides the cubic chain at that knot and updates both uses of the edge. Two planar faces retain the old surface name, orientation and shell. They share a straight edge named `split` in opposite directions. The added spline segment is named `split rim`. This changes only the file. Each division adds one face, two edges and one vertex. The traced solid retains its facet ownership and counts. This construction covers the two-loop case and makes no general guarantee for several tangent holes on one face.

## Two disks meeting between shells

When a single planar cut divides two touching balls, the traced disks may be separate while the original mesh still joins them. The triangles assigned to each shell can then form an open group. Summing signed tetrahedron volumes from the world origin can give a different sign after translating the part.

The [tracer](../pkg/step/weave.blood) checks adjacent facets assigned to different shells on the same plane. Where each planar face is bounded by one whole circle and the center distance equals the sum of the two radii, it can recover the contact even when neither circle starts there. Measuring from that point on the common flat makes the flat triangles contribute zero to both volumes. A two-face spherical cap must also have the correct orientation for its role as an outer shell or a hollow. A disagreement stops the trace.

The two caps of `Case.found(1361)` occupy 183.650748 mm³. Subtracting them inside a 30 mm cube must leave one body with two cavities and volume 26816.349252 mm³. Six of nine rigid placements previously produced a spurious second body. All nine now retain both cavities under separate Open CASCADE checks.

## Reproduce the 179 measured exports

From the workspace root, give the [fixture generator](../app/bw/contact_samples/main.blood) a new directory under an existing parent.

```sh
blood run bw.contact_samples.main --release -- target/contact-samples
```

The command writes 179 STEP files and reads each back at 0.01 mm. It checks the body count, tries to recover a second exact volume from the imported facets, then writes `manifest.csv` last. Existing destinations, failed exports or body-count changes cause a nonzero exit. A partial run has no manifest. The command prints the manifest's SHA-256.

The first six columns of the [original measurements](step-contact-results.csv) preserve the manifest from the writer at `74b47b9`. Its SHA-256 was `c9d7b878c8dc5d34dcf0e32c01f29013e9ce9de7a0e622ae020b78b462a639b9`. Compare the first five columns for the file bytes and body and shell counts. The sixth column can change when tracing improves, even with identical STEP files. The command runs Bloodworks only. A changed STEP hash needs a fresh external measurement.

The set includes [43 fixed historical placements](../app/bw/contact_samples/placements.blood), analytic controls, short corners and deliberate rigid motions. It covers the successful exports. The original search also recorded 14 historical and seven offset cases that stopped before export. These are outside the 179.

- Open CASCADE 7.9.3.1 read all 179 with the expected body and shell counts and no faulty faces. Across 135 files it reported 159 added seam edges, 44 faces given natural bounds and 12 surfaces made periodic.
- In 23 files the optional second exact measurement was unavailable. The `read_brep_available` column records this. For example, tracing an imported cavity can stop where a circular rim touches the other sphere.
- The comparison uses 54 closed formulas and 87 numerical section integrals. For the other 38 cases, `source_brep` compares the external result with the original traced volume. All volumes are in mm³.
- The CSV retains the original Gauss integration results. For the pinched cylinder and cone these differ from the section integrals by about 0.034% and 0.031%. A separate Gauss–Kronrod check at 10⁻⁹ on the same Under files recovered 91.068308615 and 205.050579044 mm³. Cases 28, 29 and 35 also showed integration sensitivity.

### Rerun with explicit sphere bounds

The [current measurements](step-contact-rerun.csv) use the fixture generator at `a341954`, with manifest SHA-256 `79d375308584f1ba40394bbf5f06cc58114532082d811eb268921e8a08170251`. Fourteen STEP files changed since `74b47b9`. The first six CSV columns reproduce the new manifest in order. The reference volumes and their source classifications are unchanged.

| Open CASCADE 7.9.3.1 | Original | Rerun |
| --- | ---: | ---: |
| Imported with expected bodies and shells | 179 | 179 |
| Faulty faces | 0 | 0 |
| Files with transfer warnings | 135 | 124 |
| Added seams / natural bounds / periodic surfaces | 159 / 44 / 12 | 158 / 34 / 11 |
| Bloodworks exact second measurement unavailable | 23 | 11 |

The latest imports contain 204 bodies, 231 shells and 879 faces. All passed the independent shape validity check. A successful import can still contain a [zero wall between cavities](cavity-walls.md) or a [cut that just reaches the outside](cut-walls.md). The DFM checks now report those defects separately.

The CSV records the primary Gauss volume for every file. In seven cases its relative error reached 10⁻⁴. The three cone bands, three cylinder bands and [`case-29`](step-case29.md) were also integrated with Gauss–Kronrod at requested precision 10⁻⁹. The largest relative difference from the reference fell from 3.42 × 10⁻⁴ to 2.41 × 10⁻⁸ in this subset. Repeating at 10⁻¹² changed each secondary result by less than 10⁻⁸ relative. Blank entries mean the second integration was not needed. Keep the original discrepancies when assessing the reader.

## Measuring an imported solid a second time

Each STEP face can declare its own sphere. When two patches of the same sphere meet a cone or a torus, their rims lie on the same intersection curve. Treating the two declarations as independent constraints let the tracer insert corners anywhere along that curve. The [contact search](../pkg/step/touching.blood) now requires exact equality of all three center coordinates and the radius to recognize a repeated sphere. It looks for self-crossings on both rims and keeps the separate faces.

With the same 179 STEP files, this recovered 12 of the original 23 missing measurements at 0.01 mm. Three cone cuts, five rotated tube cuts and four placements of `Case.of(22)` also traced at 0.02, 0.005, 0.002 and 0.001 mm. Each volume agreed with its stored numerical section integral within 10⁻⁹ mm³. This comparison checks those fixtures and the reported digits of the integrals.

The [wall check](../pkg/step/walls.blood) still stops 11 traces at 0.01 mm. In six placements of the two cavities, a circular rim touches the other spherical wall. The other five files have a corner of the cutting block on a curved face away from its edges (`found-693`, `1407`, `1838`, `3226` and `3560`). An imported mesh can have the expected body count even where such a contact leaves zero wall thickness. Detection can depend on the placement of the facets.

## Regression checks

Run `blood test --release -k 'STEP contact'` for the [writer](../pkg/step/contact_write_tests.blood), [tube](../pkg/step/contact_tube_tests.blood) and [readback](../pkg/step/contact_read_tests.blood) checks. They inspect the actual file frames and edge uses, compare split curves with the original and read the results back. External measurements are a separate check.

The original 104-file list is unavailable. Among 69 baseline exports reconstructed from [seeded shapes](../pkg/step/touching_random_tests.blood), [pinched bands](../pkg/step/write_tests.blood) and short-edge controls, Open CASCADE 7.9.3.1 rejected eight or reported invalid faces. The same 69 inputs passed its validity and body-count checks after these changes. A reader may still insert periodic seams or natural bounds. Check the retained volume as well as validity.

| Construction | Independent volume in mm³ | Before export changes |
| --- | ---: | --- |
| Radius 5 ball less caps of heights 1, 1, 1 and 2 | 406π/3 ≈ 425.162206 | One rotated copy gave about 369.048 |
| `Case.of(22)` and `Case.of(27)`, sphere and ring | 176.446081 and 116.602895 | A split shell and no positive solid respectively |
| `Case.found(3396)`, a plane cutting a cylinder and a toroidal cavity | 683.574275 | Invalid plane, about 747.730 |
| `Case.of(21)`, perpendicular planes clipping a ball | 140.040804 | Valid but measured 139.976692 |

The sphere and ring reference integrates disk intersection areas over the torus height, subtracting the overlap with the inner disk. For the saw cut, integrate circular segments on the cylinder and subtract the corresponding annular segments on the torus. For the clipped ball, integrate disk segments between the nearer plane and the pole. The CSV rows marked `slice_integral` used Simpson integrations with 16,384 and 32,768 subintervals. Those marked `sections` used 65,536 and 131,072. The agreement between resolutions is a convergence check.
