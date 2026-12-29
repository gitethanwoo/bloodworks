# How STEP closes a periodic face

The [writer](../pkg/step/write_seam.blood) can cut a periodic face open for exchange. A single boundary then follows the first rim, the cut, the opposite rim and the same cut backwards. The traced solid keeps its original corners, edges and faces. The [text audit](../pkg/io/step_audit.blood) accepts the extra edge only after checking its uses and its position in the boundary.

| Edge label | When the writer uses it |
| --- | --- |
| `seam` | A straight generator joins two complete parallels on a cylinder or cone. A chain of adjoining bands can carry a fixed start to a flat end. |
| `rim seam` | One end of a cylinder is a full circle next to a plane. The other is a closed walk of coaxial arcs and axial steps. The arcs turn once in one direction. The nearest existing corner gives a clear path to the full circle. Only the start of that full circle can move. |
| `arc seam` | Two complete parallels on a ring torus already start on the same meridian. The face orientation selects a circular arc of the minor radius up to a quarter turn. Both starts stay fixed. |
| `tip seam` | A cone has one complete rim and an isolated apex. The file adds a vertex at the analytic apex. The generator returns immediately from that point, so no second rim is needed. Only this generator can use the new vertex. |
| `profile seam` | The same cubic curve defines a surface of revolution and the cut between its two full circular rims. |
| `profile tip` | The last endpoint of a cubic meridian is on the axis. The file adds one isolated pole. The cut runs to the pole and back along that meridian. |

For a cone tip the writer checks clearance from every existing corner and other supporting surface. A freeform neighbour anywhere on that solid prevents this cut. A bore crossing the cone or touching the tip also prevents it. Unsupported shapes retain their original bounds and may still need a seam on import. See [touching boundaries](step-contacts.md) for the separate handling of pinches.

## Turned profiles

For a rolled lip whose two parallels are opposite on a meridian, the first oriented rim selects the half-circle. A cross product of the two meridian radii cannot determine its sign. The writer aligns adjacent straight bands when possible, then checks that both ends are still on the same diameter before emitting the arc.

An eligible [cubic turn](../pkg/step/seams/turn.blood) uses one planar profile and 24 equal angular spans. Compare every control to the reconstructed product net, including the interior, and check the derivatives across profile knots. A circular silhouette alone gives insufficient evidence. The two end circles must agree with the profile and face orientation. A moved marker at a different longitude, a hole in the wall or a twisted loft leaves the original spline surface in the file.

The reader recovers the profile from a clamped, unweighted cubic with double interior knots. Only the angular direction needs fitting. For a unit 15° circular cubic, the squared radial error polynomial `|b(t)|² − 1` is proportional to `t² (t − 1/2)² (t − 1)²`. The maximum of this product is 1/432. The resulting outward error stays below 5.83 × 10⁻⁹ times the largest control radius. Require that bound to be less than half of the 0.00001 mm fitting budget. Other input curves still use the general swept surface reader.

The shade, beaded collar and flared cup in the sconce all imported into Open CASCADE 7.9.3.1 without warnings or faulty faces. For the glass alone, this reduced the STEP file to 36 kB. The first independent volume was 313009.07 mm³ against 313017.32 mm³ on readback, a relative difference of 2.64 × 10⁻⁵. The independent integral is sensitive to the quadrature. Gauss–Kronrod at 10⁻⁹ and 10⁻¹² gave 313016.37 mm³. The original result stays in the comparison.

## Independent checks

Open CASCADE 7.9.3.1 measured these assemblies before and after adding the stepped, circular and tip seams. The starting files already had straight seams on complete cylindrical and conical bands.

| Assembly | Bodies | Import warnings before | After | Interference pairs in both imports |
| --- | ---: | ---: | ---: | ---: |
| Wall sconce | 26 | 21 | 19 | 0 |
| Turntable | 42 | 20 | 19 | 0 |
| Printed enclosure | 24 | 8 | 0 | 10 |
| Milled enclosure | 12 | 16 | 0 | 10 |
| Planetary stage | 46 | 2 | 0 | 18 |
| Actuator | 100 | 8 | 3 | 35 |

All 250 bodies imported with zero faulty faces. Poses and interfering component pairs were unchanged. The largest relative change between the two volume measurements of one part was below 5 × 10⁻¹¹. The largest change in a bounding coordinate was below 1.1 × 10⁻⁷ mm. These figures measure the effect of writing the seams. The [replay checks](step-oracle.md) still report outstanding warnings and positive interference, even for declared fits.

Open CASCADE reported the same face, shell and loop counts throughout. Each stepped-rim seam ends on an existing corner. In those cases the imported shape had one fewer edge and one fewer vertex per seam. For example, the sleeve nut went from 36 edges and 24 vertices to 34 edges and 22 vertices.

The [round-trip tests](../pkg/step/write_tests.blood) cover a slotted tube, tilted fillets, shallow and sharp cones, a reversed cone and a cross-hole at three distances from a drill tip. The [profile tests](../pkg/step/seams/turn_tests.blood) cover an inclined axis, unequal spans, a rolled lip and disturbed controls. The [audit tests](../pkg/io/io_tests.blood) include scrambled rim uses, a false curve label and a second edge using an apex. Run them with `blood test --release -k 'STEP'`.
