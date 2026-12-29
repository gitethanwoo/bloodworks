# A matched encoder ring for the PKP245D23B2

**Keep the actuator on hold.** A ring between the rear housing and a modified cap can centre the AS5600 package on the turning axis and set a 1.00 mm trial gap in three synthetic assemblies. It preserves the motor mounting face, rear housing, posts and PCB screw pattern. The [motor corner conflict](motor-trial.md) and the [magnetic field questions](encoder-clearance.md) remain open. All dimensions below are in mm.

Run `BLOOD_THREADS=2 blood test --release -k "sensor seat"`. Only the tests build these parts.

## Match one housing, shaft and populated cap

Use the rear rim as the seating plane, its bore as the axis and the cable ridge as −X. Measure both sets of XY coordinates in the same orientation, looking from the same end. Keep the board clamped to the cap after measuring.

1. Record depth **P** from the seated motor mounting face to the installed magnet face, including retention hardware. Measure the turning axis **A** relative to the rear bore at the sensor plane.
2. Subtract the populated cap’s projection to the package face from the mount-to-rim depth to get **C**. Measure the package centre **B** relative to the cap spigot. Include PCB float and package placement.
3. Set the [ring](../app/actuator/sensor_seat_tests.blood) shoulder spacing to **S = P + 1.00 − C** and the rear pocket centre relative to its nose to **E = A − B**. Pair the parts by identity and orientation. Remeasure after disturbing either assembly.

| Synthetic pair | P | C | A | B | E | S | Collar |
| --- | ---: | ---: | --- | --- | --- | ---: | ---: |
| Short | 63.45 | 61.65 | (−0.09, 0) | (+0.18, 0) | (−0.27, 0) | 2.80 | 4.60 |
| Earlier counterexample | 64.50 | 61.50 | (−0.09, 0) | (+0.09, 0) | (−0.18, 0) | 4.00 | 3.40 |
| Long | 65.65 | 61.25 | (0, −0.08) | (+0.21, +0.19) | (−0.21, −0.27) | 5.40 | 2.00 |

The earlier 0.27 offset included 0.09 cap float. The new registers replace that joint, leaving 0.18 to correct. In the [three solid assemblies](../app/actuator/sensor_assembly_tests.blood), the nominal package centres coincide with the shaft axes. The test uses the PKP D shaft in housing coordinates and replaces the square chip placeholder with the package envelope.

All 16 corners of rear projection 14–16, disc thickness 2.45–2.55, assumed build-up 0–0.10 and package height 1.35–1.75 need S between 2.80 and 5.40. Exchanging the extreme rings gives 1.60 interference or 3.60 gap. The test rejects S outside 2.70–5.50, |E| above 0.35 or |B| above 0.40. These are trial ranges.

## How the pieces seat

- The ring has the existing ribbed outline and a Ø48 window. Its Ø56.14 × 2 nose fits the Ø56.20 bore. The offset Ø56.06 × 2.30 pocket accepts the Ø56 × 2 cap spigot with 0.30 to the floor. At S = 2.80 the pocket ends 0.50 before the housing rim.
- An integral Ø7.50 lobe at X = −28.8 projects 2 into the cable channel. A Ø1.50 peg at X = −30.5 projects 1 toward the cap into a Ø3 × 1.60 blind recess. Both sit at Y = 0. Each blocks the three wrong quarter turns. Fine clocking still needs measurement.
- Before mounting the PCB, the trial cap receives the recess and four Ø4.30 clearance holes concentric with its original Ø3.40 holes. The original holes foul the shanks on both extreme pairs. Four Ø3.70 holes in the ring stay on the housing pattern.
- The [four M3 × 16 cap screws](../app/actuator/sensor_clamp_tests.blood) each bear on a Ø6.20 / Ø3.20 collar of height 7.40 − S. The 4 mm cap and collar stack leave 4.60 inside the [5.70 insert](insert-trial.md), 3.40 to the blind floor and the head tops 86 behind the motor face. The stock M3 × 8 falls short of 3.60 overlap throughout. Omitting the collars with M3 × 16 sends the tips beyond the inserts.

The model checks individual closed bodies, shoulder contact, straight insertion and reverse removal. The four board screws enter from the motor side before the populated cap goes on. Each has 4.40 insert overlap and only 0.01 radial clearance at the simulated 0.09 board shift. The cap screws enter from behind. Each nominal 2.5 AF key enters its socket, with room for the existing driver around the local parts. A Ø4.50 ball follows the exit to 4 from the PCB edge with at least 0.20 reserve. Connector size, bend radius, installation slack and cable loads still need checks.

## What would need to be measured

These are assumed error budgets for a trial. No printed fit or machining capability has been demonstrated.

- **Location.** Match finished lands to 0.04–0.08 diametral clearance each, including form error. Check them over both 2 mm overlaps. At the loose end the two radial shifts sum to at most 0.081 for the circular geometry including the interrupted bore. Allow 0.030 each for axis and package surveys, 0.020 each for pocket location and settling, 0.030 residual radial motion, and 0.1° per part relative to the housing. The directional sum is below 0.212. Two 0.10 radial fits alone with the same survey and motion terms exceed the [0.25 comparison for Ø6](encoder-clearance.md). Confirm applicability for actual disc size.
- **Fastening.** With 0.05 combined hole and receiver error, the clocking sweep, pocket error and register play consume under 0.208 at the screws before adding |E|. At 0.35 correction the shanks clear and the nominal collars still bear, including 0.10 collar float. At 0.50 that stack can foul the shank and overhang the rib. Check actual diameters, seats, flatness, thread lead, insert position, usable depth, clamping distortion and torque.
- **Gap.** Allowing 0.02 on each surveyed depth, 0.03 on seated spacing, 0.08 axial motion and 0.05 tilt or drift gives 0.80–1.20. The 0.08 is hypothetical. Determine actual motion under load and temperature. Check the installed gap, radial offset and runout through a turn. Verify magnet centring, retention, field at the die, gain and angle error independently before considering a build.
