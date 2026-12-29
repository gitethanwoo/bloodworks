# How STEP closes a periodic face

The [writer](../pkg/step/write_seam.blood) can cut a periodic face open for exchange. A single boundary then follows the first rim, the cut, the opposite rim and the same cut backwards. The traced solid keeps its original corners, edges and faces. The [text audit](../pkg/io/step_audit.blood) accepts the extra edge only after checking its uses and its position in the boundary.

| Edge label | When the writer uses it |
| --- | --- |
| `seam` | A straight generator joins two complete parallels on a cylinder or cone. A chain of adjoining bands can carry a fixed start to a flat end. |
| `rim seam` | One end of a cylinder is a full circle next to a plane. The other is a closed walk of coaxial arcs and axial steps. The arcs turn once in one direction. The nearest existing corner gives a clear path to the full circle. Only the start of that full circle can move. |
| `arc seam` | A circular arc joins two full parallels of a toroidal fillet, two opposite parallels of a semicircular lip, or two meridians of a rounded pipe bend. |
| `tip seam` | A cone has one complete rim and an isolated apex. The file adds a vertex at the analytic apex. The generator returns immediately from that point, so no second rim is needed. Only this generator can use the new vertex. |
| `profile seam` | The same cubic curve defines a surface of revolution and the cut between its two full circular rims. |
| `profile tip` | The last endpoint of a cubic meridian is on the axis. The file adds one isolated pole. The cut runs to the pole and back along that meridian. |
| `bore seam` | A cylinder with cross holes gets one generator between its end rims. Each opening remains a separate loop on the same face. |
| `ribbon seam` | An exact torus meridian joins two [fitted rims](step-ribbons.md) whose starts share the same half-plane through the axis. |
| `cone ribbon` | Two fitted fillets meet a cone. A fixed generator joins their rims without changing either fitted boundary. |
| `patch seam` | A [closed bicubic wall](step-patch-seam.md) can use a full row between a lower marker and an existing knot on the upper edge. The neighbouring face shares both resulting halves of the edge. |
| `panel seam` and `panel divide` | Two [open bicubic panels](step-panels.md) preserve a C0 join. The second cut follows an interior knot and its adjoining edges split on the same points. |
| `cone window` | Two circular rims of a cone already start on one generator. Each opening is a closed spline shared with a checked bore and clear of the line. |
| `mouth seam` | A smaller bore ends at a closed spline on a crossing cylinder. The line through its fixed start reaches a planar section or an already aligned spline at the other end. |
| `bore turn` | When the two closed splines start at different angles, two straight generators meet a short circular arc inside a clear section of the bore. |
| `torus meridian` and `torus parallel` | A [whole ring torus](step-tori.md) uses two closed circles sharing one new vertex. A [whole sphere](step-spheres.md) needs only a pole. |
| `sweep seam` and `sweep divide` | A complete circular cubic sweep with matching named planar caps can split at an existing knot. Each half spans a regular patch, with opposite uses of both shared curves. |

The same labels also cover [fitted slots on a cylinder](step-slot-seams.md), [an inward cone with a stepped rim](step-ribbons.md#an-inside-cone-with-a-stepped-rim) and [a cylindrical wall between a fitted end and a transverse bore](step-column-seam.md). Each has a separate clearance test.

For a cone tip the writer checks clearance from every existing corner and other supporting surface. A freeform neighbour anywhere on that solid prevents this cut. A bore crossing the cone or touching the tip also prevents it. Unsupported shapes retain their original bounds and may still need a seam on import. See [touching boundaries](step-contacts.md) for the separate handling of pinches.

## Cones with side openings

The [writer](../pkg/step/seams/cone_window.blood) keeps both circle starts fixed. Each opening must form one end of a cylindrical bore that already qualified for a straight or three-edge cut. The [bore checks](../pkg/step/seams/cross_cone.blood) bound the fitted curve against both surfaces over every cubic span. The cone checks the sense of the opening and requires its entire control hull to lie between the rim planes and behind the plane tangent along the proposed generator. A shared start, a blocked line or an inconclusive bound leaves the original loops in place.

The [audit](../pkg/io/step_cross.blood) requires both uses of the line on one conical face, a complete circle at each end, and a checked bore on the other side of each spline. Run `blood test --release -k 'cone window'` and `blood test --release -k 'passage'`. On the desk fan stand, Open CASCADE 7.9.3.1 no longer added a seam to the hollow roof. It measured 269255.64708570956 mm³ before and after the change, with identical bounds and zero faulty faces.

The tilted blind and through bores both went from one warning to zero. The larger relative change in measured volume was 2.76 × 10⁻⁷. In that comparison the hollow vessel retained two warnings on its outer freeform wall and the stand retained three on the neck and column. See [the later panel trial](step-panels.md) for the updated stand.

## Turned profiles

For a rolled lip whose two parallels are opposite on a meridian, the first oriented rim selects the half-circle. A cross product of the two meridian radii cannot determine its sign. The writer aligns adjacent straight bands when possible, then checks that both ends are still on the same diameter before emitting the arc.

An eligible [cubic turn](../pkg/step/seams/turn.blood) uses one planar profile and 24 equal angular spans. Compare every control to the reconstructed product net, including the interior, and check the derivatives across profile knots. A circular silhouette alone gives insufficient evidence. The two end circles must agree with the profile and face orientation. A moved marker at a different longitude, a hole in the wall or a twisted loft leaves the original spline surface in the file.

The reader recovers the profile from a clamped, unweighted cubic with double interior knots. Only the angular direction needs fitting. For a unit 15° circular cubic, the squared radial error polynomial `|b(t)|² − 1` is proportional to `t² (t − 1/2)² (t − 1)²`. The maximum of this product is 1/432. The resulting outward error stays below 5.83 × 10⁻⁹ times the largest control radius. Require that bound to be less than half of the 0.00001 mm fitting budget. Other input curves still use the general swept surface reader.

The shade, beaded collar and flared cup in the sconce all imported into Open CASCADE 7.9.3.1 without warnings or faulty faces. For the glass alone, this reduced the STEP file to 36 kB. The first independent volume was 313009.07 mm³ against 313017.32 mm³ on readback, a relative difference of 2.64 × 10⁻⁵. The independent integral is sensitive to the quadrature. Gauss–Kronrod at 10⁻⁹ and 10⁻¹² gave 313016.37 mm³. The original result stays in the comparison.

## Intersecting cylinders

The [cross-bore writer](../pkg/step/seams/cross_seam.blood) checks every control point of each opening. The entire spline must lie between the end rims, on one side of the bore axis and clear of the plane tangent to the proposed line. If the line is blocked and both full circles have free starts next to planes, the writer tries the direction perpendicular to both cylinder axes and repeats the clearance check. At a slotted end, the line runs to an existing corner. Each other arc must miss that direction or lie above the corner.

For a spline forming the whole end of the smaller bore, the writer checks that each cubic piece turns in the same direction, once around in total. It bounds the angular derivative using the controls and their differences. The ends must also have separate height ranges. Only a complete circle or ellipse shared with a plane can move its start.

Two closed spline ends always keep their original starts. If they miss the same generator, the writer looks for a clear circular section halfway between their height bounds. It checks the two straight segments and the sense of the shorter arc in that section. The boundary runs back along all three edges in reverse order. Starts too close to coincident or opposed for a reliable arc, and ends without sufficient separation, can still require an importer repair.

The [audit](../pkg/io/step_cross.blood) follows every directed edge through its loop and face bound. It requires the cut twice on the same cylinder in opposite directions and the other use of every opening on a different cylinder. The [tests](../pkg/io/step_cross_tests.blood) remove a bound while leaving the original edge uses intact.

## Rounded pipes

The [pipe writer](../pkg/step/seams/pipe_seam.blood) follows full circular sections around an open run. Each bend must be shorter than a half turn. It checks the circle against both supports, including where a tube meets a plane or another bend. An ambiguous direction, a fixed start in conflict, a puncture or a shared corner prevents the cut. Five [oblique and adjoining cases](../pkg/step/seams/pipe_seam_tests.blood) imported without warnings in Open CASCADE. This also removed 16 warnings on the three turntable wire runs.

## Capped cubic sweeps

The [sweep writer](../pkg/step/seams/sweep_write.blood) divides the complete circular wall and both cap rims without refitting the patches. This adds one face and four edges. The [reader](../pkg/step/seams/sweep_read.blood) rejoins them only after checking the names, knots, complete control rows, caps and oriented edge uses. Hollow, unnamed or trimmed cases keep the ordinary representation. The [independent audit](../pkg/io/step_sweep.blood) also checks geometry. The [mixed assembly test](../pkg/io/step_sweep_tests.blood) counts each kind of added edge separately and corrupts one label at a time.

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

### Cross-bore checks

In a separate comparison with the preceding seams already enabled, Open CASCADE warnings fell from 19 to 16 on the wall sconce, 19 to 16 on the turntable and 3 to 1 on the actuator. All 168 bodies were valid. Face and shell counts, bounds, poses and interference pairs stayed the same. The largest relative change in measured part volume was below 8 × 10⁻¹⁰.

The sconce arm alone went from three warnings to zero. It kept 96 faces and 110 loops with three fewer edges and vertices. The actuator's first sun kept 78 faces. Its loop count rose from 81 to 83, with a separate closed opening in each of the hub and shaft bore walls. The later three-edge cut removed the remaining repair on the screw bore. The spline records stayed byte-identical. Open CASCADE measured a relative volume change of 1.16 × 10⁻⁹ on the first sun, unchanged poses and bounds on all 100 bodies, and the same 35 positive-volume pairs. The [cross-bore tests](../pkg/step/seams/cross_seam_tests.blood) also cover two holes under a slotted rim, a cut blocked by an opening and a spline that turns back between endpoints. Run `blood test --release -k 'cross bore'`.
