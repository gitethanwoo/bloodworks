# STEP seams on cylinders with fitted slots

The [writer](../pkg/step/seams/slot_seam.blood) handles two kinds of outward-facing cylinder. Each slot alternates short circular arcs with open cubic sides between two heights.

* **An interrupted end** uses one complete circle next to a plane. Its opposite rim winds once in the opposite direction. The writer moves the circle start onto a generator through an existing corner at the nearest height. Every other arc at that level must miss the generator. The resulting boundary uses the same `rim seam` edge twice.
* **Windows between two circles** each have four sides and zero net winding. One complete circle meets a plane, the other a short toroidal fillet leading to another plane. The writer tries generators midway between adjacent corner directions. All cubic controls and the triangles enclosing the arcs must lie strictly behind the tangent plane at the chosen generator. The writer rotates the three isolated circle starts together and rechecks the fillet arc. The new `seam` joins the two main circles. Each window retains its own boundary.

The [curve checks](../pkg/step/seams/slot.blood) reconstruct the shared cubic endpoints from the handles and knot intervals used in STEP. Increasing or decreasing control heights keep the entire side between its ends. An open half-plane through the axis fixes the signed angle of each side. The seven Bernstein coefficients of squared radius bound the radial error across each span within the existing 0.00001 mm fit tolerance. An inconclusive bound, a fixed start or a blocked generator leaves the original loops intact.

## Desk fan check

Run `blood test --release -k "slot seam"` for a [tilted window](../pkg/step/seams/slot_tests.blood) and the [fan cases](../app/fan/slot_tests.blood). The default fan and a second build with `--set blade_turn=48` each passed all 201 application checks. The steeper twist covers every possible generator. Its rotor file stayed byte-identical and Open CASCADE still reported adding a seam on import.

For the default individual parts, Open CASCADE 7.9.3.1 imported one valid body each, with zero faulty faces. Both [replays](step-oracle.md) passed. The component comparisons used the same volume integration settings before and after the change.

| Part | Import warnings before | After | Faces | Change in volume (mm³) |
| --- | ---: | ---: | ---: | ---: |
| Rotor | 1 | 0 | 58 | +0.00000249 |
| Stator | 1 | 0 | 69 | −0.00000114 |

Open CASCADE originally imported the rotor wall as six four-edge holes and a twelve-edge outer loop. With the explicit cut, all seven windows stay separate. The outer loop has four edges, including opposite uses of one 23.6 mm generator. The stator rim uses a 4 mm generator. Each wall's imported area changed by less than 2 × 10⁻¹¹ mm².

The rotor cut is at 47.2143°. A separate check of the exported numbers found more than 0.00235 mm of clearance to the tangent plane for all 924 spline controls and all 14 arcs. The stator cut runs from 70 mm to an existing corner at 66 mm. The largest radial error bounds from the written cubic spans were 0.000000434 mm and 0.00000103 mm respectively. The other 29 individual STEP files and all 179 contact cases stayed byte-identical.
