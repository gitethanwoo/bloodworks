# A removable centring cap for the desk fan

**The cap fits the nominal assembly. Mounted precision is still open.** The [three screws alone](fan-location.md) allow a 0.100 mm shift. The cap references the round shaft and hub rim. The motor and sintered hub have no demonstrated tolerances for these fits. The [build hold](fan-handoff.md) remains.

Run `blood test --release -k "fan centring"`. The [tool solids and access tests](../app/fan/centring_tests.blood) and [tolerance trials](../app/fan/centring_stack_tests.blood) exist only in tests. Dimensions below are in mm. Z increases towards the open mouth along the tilted head axis.

## Sequence tested on the 31-part model

1. Seat the hub on the bell at Z93 and line up the three holes. The cap cannot orient the rotor. At 1.25° of rotor twist the cap seats and **all three shanks foul**. The holes move 23 sin(1.25°/2) = 0.251 against 0.200 radial room.
2. Bring the cap in from the mouth, matching its pad to the shaft flat. The shoulder rests at Z95.6. The Ø3.004 pilot covers round Ø3 shaft from Z95.6 to 96.6. The Ø35.004 skirt covers straight Ø35 hub from Z93.6 to 94.6 before the corner radius. The 2.0 deep skirt clears all seven blades by 0.2. A depth of 2.4 hits a blade.
3. Keep the shoulder seated. Each original M2 screw enters through a Ø7 port on the Ø23 circle. The straight 1.5 across-flats key enters 0.9, leaving 0.1 to the socket floor. Its Ø5 barrel clears the port by 1.0 radially. A Ø10 handle passes. A Ø16 handle collides.
4. **Insert the driver first.** Slide the wrench along head-local +Y. Its 8.2 opening fits the 8 across-flats pull flange. Even with the driver raised by the full [3.4 thread overlap](fan-threads.md), its handle ends 11.9 below the wrench. The test sweeps a full driver turn and checks the hex separately in its socket.
5. **Remove the wrench first.** It blocks straight withdrawal of the driver at screw 3. Repeat for all three, then pull the cap straight out over the seated heads. Reverse the path to refit.

The shaft flat starts 0.2 beyond the pilot. A 1.0 long pad faces it with 0.050 transverse clearance. At ±2° the cap seats. At ±4° the pad blocks it while the driver still fits. Without the pad a 6° error shifts a port 1.204, admitting the screw and key tip but blocking the barrel. At 10° the port catches the head. This assumes the modeled angle between flat and bell threads.

## How close could it get?

The [0.010 check](../app/fan/making.blood) applies only to the **free rotor’s centre of mass** about its own axis. Could the rotor stay that close to the motor rotation axis after clamping and tool removal? These deliberately tight, synthetic bounds are for sensitivity testing only.

| Contribution | Example upper radial displacement |
| --- | ---: |
| Shaft centre relative to rotation axis at Z96.1 | 0.001 |
| Shaft to pilot play | 0.0025 |
| Offset between cap bores | 0.0005 |
| Installed cap slope over 2.0 between guide midplanes | 2.0 × 0.00005 |
| Skirt to hub play | 0.0025 |
| Hub rim centre to rotor reference axis at Z94.1 | 0.0005 |
| Net shift at the rim from tightening and release | 0.0005 |
| Installed rotor slope over distance L to its mass centre plane | L × 0.00005 |
| Free rotor centre relative to its own axis | 0.001 |

With each effective diameter varying ±0.0005, diametral gaps are 0.003 to 0.005. Halve each gap for radial play. Slopes are transverse displacement per axial mm. The test reads the named cylinders, computes L from the rotor’s mass properties and checks all 2,048 corners of the eleven inputs. Adding magnitudes gives **0.0086 + L × 0.00005 < 0.0092** because L < 12. This assumes both guides seat, effective diameters include form error, and both slopes and the shift hold. The short guides alone cannot establish this.

## Failure cases

- **Shaft motion.** If the shaft centre actually orbits at radius 0.020, the other terms above sum to less than 0.0082. Even ideal cancellation leaves more than **0.0118**. A 0.040 peak-to-peak indicator reading would imply that orbit only for a round, purely eccentric section.
- **Fit.** At ±0.003 per diameter the proposed bores can have 0.002 interference. To slide for every size pairing, each nominal gap must exceed 0.006. Each widest gap then exceeds 0.012. Combined worst-case radial play exceeds 0.012 before any other error. Two fixed bores cannot guarantee both interchangeability and 0.010 location at that spread.
- **A loose cap can look successful.** With Ø3.014 and Ø35.014 bores, shift the cap +0.006 and the rotor +0.012 along X. Both guides still slide, all three screws seat and the cap withdraws. The rotor’s mass centre misses the comparison distance.
- **Tilt and free rotor.** Increasing just the installed rotor slope to 0.0005, or allowing the free rotor its full 0.010, loses the guarantee even with the tighter fits.

## Evidence still needed

Record the actual bearing axis, shaft orbit and flat position, both guide sizes and form, cap bore alignment, rim reference, seat squareness and screw pattern. Check sliding and withdrawal on the actual pairing. Record radial and face readings at identified stations before and after tightening, release and remounting, with specimen IDs and measurement uncertainty. Recheck duct clearance. Verify the tools, grip, reaction loads, tightening method and retention independently. The rigid paths establish no torque capacity or hand clearance.

Measure residual imbalance of the complete rotating set including the bell, rotor and three screws against separately chosen criteria. Fit and runout checks cannot establish that result.
