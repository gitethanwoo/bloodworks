# A relieved output flange for the actuator

**Test only. Fabrication remains on hold.** Both trial hubs reach the full 6.400 mm of straight bore on both inner rings. The new flange contacts only the front inner ring at its bearing end. The dowels can still bind, and the loaded journal can still open at a low fit. The [production stack](actuator-fit.md) and its fit checks are unchanged.

## The 18-part trial

The [posed subassembly](../app/actuator/axial/relieved_tests.blood) uses the default 6808 and the four-screw 6807 with 8 mm output planets. All dimensions are in mm. Take Z = 0 here at the front inner ring face. Its assembly Z is 61.1 or 57.1 respectively. R is half the nominal bore, 20 or 17.5.

- Extend the carrier journal by 0.500 to Z = 0. Add a 0.150 × 45° lead. The cylinder ends 0.150 past the straight bore. At nominal 0.005 radial interference each ring overlaps by 6.410 axially including the two bevels.
- Recess the flange underside by 0.500 to radius R + 0.200. Retain the original outer step and load face. The annulus bears from R + 0.300 to R + 1.400, leaving 0.100 to the estimated shield boundary. Areas remain 144.105 and 126.826 mm². The old flat flange would also seat against the hub, bypassing the rings.
- Keep the two Ø5 × 14 dowels on their existing pitch circle. Model flat hole bottoms at −7.800 and +6.800. Set the tips at +6.375, giving 7.625 hub and 5.875 flange engagement. The four M4 × 16 screws reach 10.000 into the hub with 2.500 to the floors. Check real drills, usable thread and pin chamfers separately.

The assembly test starts with both bearings, spacers and retainer in the front housing. A sleeve from R + 0.4 to R + 1.2 backs the front inner ring. A rear ram from R10 to R14 reaches the carrier plate between the small bearing and the three pins. The carrier group enters from behind. After tool removal the two dowels, flange and screws enter from the front. Least modeled driver clearance was 2.168. Fixtures, press force, retainer fasteners and downstream assembly lie outside this trial.

Open CASCADE 7.9.3.1 read 18 valid solids per STEP. Across 153 pairs per size, only the two journal fits, three planet pins and four modeled threads gave positive intersection volumes. The nearest carrier-to-flange gap was 0.2460 at the lead, the housing-to-flange gap 0.500 and the inner spacer radial gap 0.045. A 0.001 axial plunge into the bearing gave the expected annular volume including the bevel. A sideways dowel shift of 0.002 cleared its hole and 0.004 cut it. These are nominal cylinders with Ø5.000 pins in Ø5.006 holes.

## Where assembly can fail

The [corner checks](../app/actuator/axial/relieved_stack_tests.blood) use the existing estimated 0–0.120 width losses, ±0.010 spacer and ±0.015 hub. Try ±0.015 separately on lead, relief, blind depths from the stated faces, pin length, tip setting and underhead level. These are sensitivity inputs. The two spacers still need matching.

| Quantity | Adverse result |
| --- | ---: |
| Front ring projection beyond hub | −0.265 to +0.025 |
| Gap to relief floor | 0.220 to 0.540 |
| Journal beyond straight bore, fixed 0.300 bevel | 0.110 minimum |
| Remaining after 0.015 radial fit reaches under bevel | 0.095 minimum |
| Each dowel floor clearance | 0.130 minimum |
| Dowel in flange | 5.820 minimum |

Keeping the original 6.000 flange engagement would leave just 0.005 at the flange floor in this trial. Measure actual projection and usable blind depths before any fit decision. With ±0.015 radial size error and 0.030 total eccentricity the pocket clears the largest k6 shaft by 0.146 radially. Only 0.049 remains to the estimated start of the ring flat at the smallest bore. The flange-to-housing allowance is 0.435 before relative axial displacement of the inner and outer ring faces. Measure actual shoulders, edge breaks, runout and ring offset under preload.

**The slide-on sequence is conditional.** Ø5 H7/m6 permits 0.012 diametral interference through 0.008 play. Opposite ±0.015 location errors can give 0.060 pitch mismatch. Even adding rigid pin tilt across the gap, the two pins accommodate less than 0.018 at maximum play with parallel hole axes. Gauge both installed hole pairs, coaxiality and the selected pins. Confirm retention, pin bending, bearing pressure and [reversal](motor-reversal.md) with the shorter flange engagement.

## Under the 200 N lateral load

The [brick comparison](../app/actuator/axial/relieved_load_tests.blood) uses the [same smooth annuli and loads](seat-6807.md). End the idealized hub at the last opposed node, 0.300 behind its actual tip, and transfer 200 N plus 2,160 N·mm there. The short control needs 2,200 N·mm. Neither model includes the actual nose, screw holes or axial clamp. Pressure floors with midplane reactions fall from 1.893 to 1.776 MPa on 6808 and 2.163 to 2.029 on 6807.

| Distributed load, n = 12, 96 sectors | Front mean at 5 µm, MPa | Weakest line at 1 µm, mm | Largest gap at 1 µm, nm |
| --- | ---: | ---: | ---: |
| 6808 short | 3.667 | 6.150–6.158 | 0.437 |
| 6808 relieved | 3.577 | 6.300–6.308 | 0.829 |
| 6807 short | 4.686 | 6.167–6.175 | 0.336 |
| 6807 relieved | 4.570 | 6.325–6.333 | 0.735 |

Ranges count intervals with either or both ends open. Refining n from 8 to 12 at 96 sectors moved the relieved means by less than 0.002 MPa. At 5 and 15 µm radial fit all opposed nodes compressed under distributed and centre-plane loading. At 15 µm the relieved distributed means reached 9.576 and 12.388 MPa. These subnanometre gaps indicate numerical sensitivity. They cannot resolve real contact or bound peak pressure.

Separately, keep the [load-share](seat-loadshare.md) spring constants for equal stiffness ratios 4 or 40, nominal fit, preload scales 0 or 4 and a single shear reaction at Z +0.500 or +6.375. The largest estimated approaches to the pocket floor were 0.096 and 0.075. Two of eight solutions per size exceeded the necessary 0.603 mrad tilt limit for a rigid pin with 0.002 diametral play. Check installed screw tensions, dowel reactions, loaded clearances and actual contact before relying on either model.

Run `blood test --release -k 'relieved seat' --show-output`. For the additional grids use `BW_RELIEVED_FINE=1 blood test --release -k 'relieved seat radial' --show-output --timeout 100`. With `BW_RELIEVED_STEP=6807` or `6808` on the geometry test, extract the single ISO-10303-21 block from the test output for independent measurement.
