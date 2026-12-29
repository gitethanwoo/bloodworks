# Insert trial on the printed actuator

**Hold the front fixing change.** All six current bores are 0.10 mm smaller than the CNC Kitchen D2. The drawing-sized bores fit the housing, but their measured overlap fails the existing actuator check. The cap and retainer match the M3 drawing at nominal size. Neither joint has physical qualification.

Run the [six component tests](../app/actuator/insert_trial_tests.blood) with `BLOOD_THREADS=2 blood test --release -k "actuator insert trial"`. The tests use the default printed PETG-CF housing with the 6808 bearing. The proposed cut changes a copy of the front housing only. All dimensions are in mm. The [reviewed drawings](suppliers.md) provide two comparison rows, TC-M4x8.1 (Ø6.3 × 8.1, D2 5.7, W ≥ 2.1, depth ≥ 9.1) and TC-M3x5.7 (Ø4.6 × 5.7, D2 4.0, W ≥ 1.6, depth ≥ 6.7).

## What surrounds the hole

W runs from the straight bore to the nearest opposing face. The first W value comes from the nominal radii and the second from the worst pair of facets across the listed holes. The last two columns separate empty space under a flush insert from solid backing below the blind floor.

| Location | ØD2 × depth | Limiting surface | W nominal / measured | Empty | Backing |
| --- | --- | --- | ---: | ---: | ---: |
| Six front fixings, current | 5.6 × 10 | Housing outside | 2.7500 / 2.7410 | 1.90 | 21.60 |
| Same six, drawing cut | 5.7 × 10 | Housing outside | 2.7000 / 2.6909 | 1.90 | 21.60 |
| Four cap screws in rear housing | 4 × 8 | Outer rib | 1.9000 / 1.8804 | 2.30 | 71.10 |
| Four retainer screws in front housing | 4 × 7 | Rear bearing seat | 1.8925 / 1.8796 | 1.30 | 12.65 |

- The front pattern starts on +X at R37.95, spaced 60°, from Z63.10 toward −Z. Fixings 1 and 4 are closest to the R43.50 shell on the mesh.
- The cap and retainer start at 45°, spaced 90°, toward +Z. The cap starts at R32.40, Z−85.10 in R3.90 ribs. The retainer starts at R29.90, Z43.45. The modeled H7 seat radius of 26.0075 leaves 29.90 − 26.0075 − 2.00 = 1.8925 beside the bore.
- Measuring instead from the brass outside radius leaves nominal spans of 2.40 at the front, 1.60 at the cap and 1.5925 at the retainer. These describe the insert envelopes before accounting for material flow. W is specified from D2.

Each straight cylindrical wall starts on the mounting face. The tests check flush, aligned barrel coverage, gauge travel to the named floor and surrounding facets with no unresolved wall pairs. They allow up to 0.01 per faceted surface when comparing to nominal radii. To bound backing, the test projects every triangle behind the floor against a disk enclosing the whole bore and takes the nearest candidate vertex depth. An off-center Ø0.50 cut in a test copy leaves the cap floor intact but reduces its backing to 0.60.

All production mouths here are straight. A 45° edge break on the first cap rib reduces nominal W to 1.70 at 0.20 radial width and 1.50 at 0.40. The narrower case requires review. The wider one fails the conservative 1.60 wall screen at the mouth. The drawing gives no separate bevel allowance.

## Why enlarging only D2 fails the current check

The [intended fit](../app/actuator/fits.blood) uses half the example diameter difference, with a ±0.05 band. At Ø5.60 the nominal radial overlap is 0.35 and measured depth is about 0.3413. At Ø5.70 the nominal overlap is exactly the old lower bound of 0.30. All six measured depths fall near 0.2912. Even their upper bounds stay below 0.2924. This is a disagreement with the model check. Physical retention remains unknown. A candidate variant must use one reviewed insert specification for the bore, brass envelope and intended fit, then repeat the full design and process checks.

## Screw reach and mounting assumptions

All eight modeled M3 × 8 screws align with Ø3.4 clearance holes and bear on their plates. Holo-Krome 76012 head limits Ø5.32–5.68 leave 0.96 radial overlap at the hole using the smallest head and 1.06 to the outer edge using the largest. Shank coverage inside the insert is 4.00 at the cap and 4.65 at the retainer, above the [project minima](../app/actuator/threads.blood) of 3.60 and 4.20. Tip clearance to the floor is 4.00 and 2.35 respectively. Coverage counts coincident axial spans of smooth cylinders. Usable thread depends on lead, runout, insert seating and part tolerances.

The machine plate and front bolts are external. The [fixing calculation](../app/actuator/calculation.blood) uses the full Ø6.3 × 8.1 insert envelope for material support. The test assumes a **hypothetical 4 mm stack** under one head at fixing 1 to expose length sensitivity. A Ø7.22 × 4 maximum head clears the output flange by about 1.04. No plate geometry or tool access is assumed.

| Holo-Krome M4 test bolt | Inside barrel | Clearance to floor | Solid check |
| --- | ---: | ---: | --- |
| 76064 × 12 | 8.00 | +2.00 | Clear |
| 76066 × 14 | 8.10 | 0.00 | Bottoms |
| 76068 × 15 | 8.10 | −1.00 | Cuts into floor |

Resolve the actual mount stack, bolt and thread limits, position errors, tool clearance and output sweep before selecting hardware. Measure printed bores, wall and seat distortion, then test insertion, torque and pull-out on the intended material and process. These component tests leave production geometry, fit limits and purchasing unchanged. They do not run a full actuator solve or establish load capacity.
