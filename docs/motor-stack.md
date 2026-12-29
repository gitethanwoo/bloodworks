# One shaft from first sun to encoder

**Keep the PKP245D23B2 on hold.** The combined geometry admits a captive first sun, a relieved rear housing and a matched encoder cap. The stops limit axial drift independently of the screw. They cannot prevent rotational slip. The pilot face, drive strength, wiring and sensor operation still need physical evidence.

Run `BLOOD_THREADS=2 blood test --release --timeout 10 -k "PKP stack"`. The [seven tests](../app/actuator/mount_stack_tests.blood) read the same synthetic pair of parts at both ends. Measurements below come from the model. The trial changes no production part, purchase or acceptance threshold. All distances are in mm.

## Establish one datum

Measure from the seated motor face, positive Z toward the gears. The cable ridge points along −X. The [wider catalog limits](actuator-motor.md#mount-and-shafts) provide the long projections and the latest front flat transition for this case. The [front drive](motor-coupling.md) and [rear seat](encoder-trial.md) use one turning axis.

| Reading | Value in this fixture |
| --- | --- |
| Body and front / rear projections | 47 and 21 / 16 |
| Shaft, across flat, flat length | Ø5.000, 4.35, 14.75 |
| Pilot and rotor axis relative to the housing | Ø22 × 1.5 at (0, −0.050) |
| Sun bore and matched allowance | Ø5.008 and 0.040 |
| Clamped sun centre at assembly | (+0.004, −0.050) |
| Magnet and assumed bond | Ø6.10 × 2.55 and 0.10 |
| Depth to magnet face P and uncorrected package face C | 65.65 and 61.25 |
| Package centre relative to cap | (+0.21, +0.19) |
| Ring shoulder spacing P + 1 − C, offset and collar | 5.40, (−0.21, −0.24) and 2.00 |

The populated cap aligns with the rotor axis, independent of the sun bore offset. Moving the shaft, sun and magnet together by ±0.075 gives package gaps of 0.925–1.075. This sensitivity uses the magnitude of the [10 N axial play figure](motor-trial.md#what-moves). The actual travel, bond, flat clocking and [magnetic performance](encoder-clearance.md) remain open.

## Capture the sun

Turn an integral Ø19 / Ø12 skirt on the motor end of the hub, spanning Z1.70–6.50. Relieve the D bore to Ø6 over the first 0.25 of the hub so that the round shaft transition clears. Machine an inward lip with Ø16 opening in the mount from Z6.70 to 7.70. It passes over the teeth, hub and installed screw. The modeled steel sun gains 6.38 g.

With no screw credit the skirt touches the pilot at −0.20 travel and the lip at +0.20. Each modeled contact exceeds 75 mm². At 0.21 either way the solids overlap. The carrier is still 0.10 away at the forward stop. This geometry depends on a stationary, unobstructed pilot annulus over radii 6–9.5 plus eccentricity. Verify the actual face, bearing clearance, load path, speed, impact, wear and heating before considering these emergency stops. Sustained rubbing is a failure.

**Accept a geometric window only from a seated survey.** Measure the front and rear stop gaps over a full turn, including tilt, temperature and measurement uncertainty. Let F and B be maximum shaft motion toward the front and back from that datum. The tests require all four inequalities, refusing equality.

| Measured quantity | Required relation | Trial |
| --- | --- | --- |
| Least front gap | Greater than F | 0.20 > 0.075 |
| Least rear gap | Greater than B | 0.20 > 0.075 |
| Greatest front gap | Less than clearance to first carrier | 0.20 < 0.30 |
| Greatest rear gap plus F | Less than distance from shaft transition to D bore start | 0.275 < 0.50 |

The last check allows the shaft to move forward while a loose gear moves backward. The [gear estimate](../app/actuator/tolerances.blood) at the assembled sun offset of 0.05016 gives **29.408 arcmin** with the clamp locked. With the screw clear the D catches at 1.381° each way. Reversal adds 2.590 arcmin at 64∶1, reaching **31.998 against 30 allowed**. The [joint demand](motor-coupling.md#what-the-clamp-must-do) remains 0.64924 N·m with no verified preload or continuous motor rating.

## Assembly and access

1. Slide the sun onto the indexed front shaft. Fit and drive the reduced-tip M3 from +X, then withdraw the key. Lower the mount over the locked sun. Fitting the mount first blocks both the skirt and the driver. All four motor screws and drivers enter at the nominal 31 square with the axis shifted 0.050. The pilot has 0.050 radial room on the close side. Recheck the [actual hole pattern](motor-coupling.md#assembly-checks).
2. The original rear bore blocks the sharp 42 square bound. Open a 42.50 square from the flange end to 0.50 behind the motor back, leaving the rear register round. This gives 0.20 closest motor clearance here. Modeled flange contact with the mount falls from 3662.26 to 3646.67 mm². Check actual frame corners, cable origin, flange support and distortion.
3. Plan lead feeding before advancing the housing from behind. A rigid lead already crossing the new exit blocks that move. The six washers, body screws and drivers enter from the rear. Fit the indexed ring. Keep the surveyed PCB and cap together. The four board screws need access from the motor side before closing the cap. The four M3 × 16 cap screws enter from behind through the collars. Axial overlap is 4.40 in the board inserts and 4.60 at the cap.
4. Repeat the rotor survey and check for free motion. The tests omit powered gear motion, actual thread strength, strain relief, plug handling and assembly slack.

## Two wires cannot use the same gauge path

The [original cable check](../app/actuator/threads.blood) passes separate Ø4.50 gauges through the same opening. In the printed 5.10 square their centres can be at most √2 × (5.10 − 4.50) = 0.849 apart. They need 4.50 even without clearance. Measure both installed bundles before choosing exits.

The trial adds a second diamond 9.50 toward the motor, leaving 2.29 between tips. Both routes clear the ten main bodies and 36 local fastener parts with at least 0.20 radial reserve, including the arc approximation error. Their Z ranges diverge from the ports. The encoder gauge turns at R6 to 4 from the board edge. The motor gauge turns at R9 toward the motor side along X−24. R9 at the original X−30.45 and R12 at X−24 both hit material. These checks end short of actual terminations. Confirm lead locations, allowable bends, grommets and a threading sequence on an unpowered sample.
