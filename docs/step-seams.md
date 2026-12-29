# How STEP closes a periodic face

The [writer](../pkg/step/write_seam.blood) can cut a periodic face open for exchange. A single boundary then follows the first rim, the cut, the opposite rim and the same cut backwards. The traced solid keeps its original corners, edges and faces. The [text audit](../pkg/io/step_audit.blood) accepts the extra edge only after checking its uses and its position in the boundary.

| Edge label | When the writer uses it |
| --- | --- |
| `seam` | A straight generator joins two complete parallels on a cylinder or cone. A chain of adjoining bands can carry a fixed start to a flat end. |
| `rim seam` | One end of a cylinder is a full circle next to a plane. The other is a closed walk of coaxial arcs and axial steps. The arcs turn once in one direction. The nearest existing corner gives a clear path to the full circle. Only the start of that full circle can move. |
| `arc seam` | Two complete parallels on a ring torus already start on the same meridian. The face orientation selects a circular arc of the minor radius up to a quarter turn. Both starts stay fixed. |
| `tip seam` | A cone has one complete rim and an isolated apex. The file adds a vertex at the analytic apex. The generator returns immediately from that point, so no second rim is needed. Only this generator can use the new vertex. |

For a cone tip the writer checks clearance from every existing corner and other supporting surface. A freeform neighbour anywhere on that solid prevents this cut. A bore crossing the cone or touching the tip also prevents it. Unsupported shapes retain their original bounds and may still need a seam on import. See [touching boundaries](step-contacts.md) for the separate handling of pinches.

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

The [round-trip tests](../pkg/step/write_tests.blood) cover a slotted tube, tilted fillets, shallow and sharp cones, a reversed cone and a cross-hole at three distances from a drill tip. The [audit tests](../pkg/io/io_tests.blood) include scrambled rim uses, a false curve label and a second edge using an apex. Run them with `blood test --release -k 'STEP'`.
