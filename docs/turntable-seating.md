# STEP check of the raised 6001 register

**TEST ONLY, ON HOLD. Do not buy or machine.** Keep each spindle with its matching platter. Both [register trials](turntable-reserve.md) seat in the imported models. Swapping the depths can put the load on the wrong face without any solid overlap.

## What crossed parts do

At the common platter underside Z54.745, the 2.75 spindle clears the 3.00 pocket. Lowering the platter by 0.200 brings the relieved outer flange into contact over 1,536.46 mm². The intended boss end still has **0.050 mm of air**. Another 0.001 downward causes interference. In the opposite combination, the tall spindle and shallow pocket overlap by 389.43 mm³. Lifting the platter 0.250 to seat it reduces nominal screw penetration to 3.25 and spends 0.250 overhead.

Check the height from the relieved flange to the boss end minus the pocket depth. A matched pair gives 0.200 nominal and 0.125–0.275 over the specified tolerances. The crossed pairs give −0.125 to 0.025 or 0.375–0.525. Mark the depth on **both** parts. Check the actual seating pattern with the screws tightened.

## Measurements from the matched files

All lengths are in mm. Each file carries the stop notice and depth on every occurrence. OCCT 7.9.3.1 measured the axial planes, cylinders and their intersections independently. Both assemblies have coincident journal, housing bore, boss, pocket and platter axes. The Ø45.000 boss seats on the Ø45.040 pocket floor over 1,540.84 mm², excluding the edge break and D opening. The 0.020 radial and 0.200 outer axial clearances remain separate.

| Measurement | 2.75 pocket | 3.00 pocket |
| --- | ---: | ---: |
| Seat Z | 57.495 | 57.745 |
| Steel web / platter floor | 5.100 / 3.250 | 5.350 / 3.000 |
| Spindle volume, mm³ | 17,318.251646 | 17,710.499227 |
| Platter volume, mm³ | 131,039.504072 | 130,641.189079 |
| Overlap with original 1.30 pocket, mm³ | 3,929.735272 | 4,321.982853 |
| STEP SHA-256 prefix | `6b9ee1222c698742` | `d427694d6ecad0cd` |

- Shifting the platter ±0.019 left 0.001 radial room. At ±0.021 both bosses interfered. Pushing down 0.001 produced 1.541 mm³ of overlap in either pair.
- All three M3 screws seat at R26 with 4.50 grip, 3.50 penetration and 1.30 to the blind bottom. Rotating the platter **with its screws** ±0.43° cleared the shanks. At ±0.45° each shank overlapped by 0.007815 mm³. The nominal centre travel is `52 sin(|angle|/2)` against 0.20 radial clearance. Measure both patterns, actual shanks and holes before assigning a clocking tolerance. The modeled Ø3.02 tapped envelope cannot establish thread fit.
- Nominal radial bearing gaps are 0.010 at the journal and 0.0085 at the housing. Motor shaft to socket clearance is 0.160. Static tower, lip and height reserves are 0.625, 1.245 and 1.255 respectively. Verify [bearing flats and shield clearance](turntable-alternates.md), installed shifts, restraint, loaded gaps and runout separately. The bearing solids represent the full occupied envelopes.

## Evidence and repeatability

Run `BLOOD_THREADS=2 blood test --release --timeout 10 -k "6001 exchange"`. The [four tests](../app/turntable/reserve/exchange_tests.blood) read the STEP text back in memory and check the two volumes and the original-pocket overlap against independent section formulas.

The 2026-12-29 review exported each file twice from an isolated test copy. The bytes matched. Each assembly imported as 42 single solids without faults, warnings or errors. Bounds eliminated 765 of 861 pairs. The remaining 96 Boolean checks found no common solids and no unresolved pairs. All 218 [replay checks](step-oracle.md) passed per assembly. Maximum relative volume difference was 6.04 × 10⁻¹². Both original-pocket controls failed only on interference.

Local STEP files, SHA-256 records, blind imports, replay results, 62 interface checks per depth and displaced controls are under `target/seat-audit/results/` in the review worktree. The in-memory gate does not run OCCT.
