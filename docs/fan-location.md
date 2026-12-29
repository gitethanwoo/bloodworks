# Desk fan rotor location

**The nominal hardware allows a 0.100 mm radial shift with all three screws seated.** That is ten times the [0.010 mm check](../app/fan/making.blood) on the free rotor’s centre of mass relative to its own axis. The check sets no limit on mounted eccentricity. The [build hold](fan-handoff.md) remains.

## A pose that fits

Start with the solved 31-part assembly. Keep the shaft, bell and hub screws fixed. Turn only the rotor +0.300° about head-local Z, then shift it +0.100 mm along head-local X. The head remains tilted 12.5°. The [nominal mates](../app/fan/mating.blood) assume concentricity. This test deliberately releases that assumption to ask what the [physical shapes](../app/fan/rotor.blood) locate.

| Interface | Radial room when centred | Least room in this pose | Shared axial span |
| --- | ---: | ---: | ---: |
| Ø3 shaft in Ø3.3 hub bore | 0.150 | 0.050 | 2.600 |
| Ø28 bell inside Ø31.4 skirt | 1.700 | 1.600 | 17.500 |
| Ø2 shanks in Ø2.4 holes | 0.200 | 0.040 | 1.600 |
| Ø3.8 heads in Ø4.4 recesses | 0.300 | 0.140 | 1.000 |

All lengths are in mm. For each screw, rotate its pitch-circle point at radius 11.5 and angle 35°, 155° or 275°, add the shift and subtract the original point. The three centre distances are 0.08181, 0.09255 and 0.16006. Even the sum of translation and rotation chord, 0.100 + 23 sin(0.150°) = 0.16021, fits both clearances. With no twist, the shaft limits ideal radial travel to 0.150.

The [regression](../app/fan/location_tests.blood) checks the actual insertion steps and contacts. The shaft flat starts beyond the hub bore. The hub seats at Z93 and all screws retain 3.400 mm of [geometric overlap](fan-threads.md) in the bell. A 0.180 mm shift alone fouls the shaft. A 1.250° twist alone fouls a shank. Run `blood test --release -k "fan location"`.

## Clearance and inspection

The offset rotor still clears the drum. At the start of the full blade tip, Z80.4, the nominal inner radius is 46.6 + 6 × 80.4 / 111. Subtract 48.5 and 0.100 for 2.346 mm radial room, or 2.343 mm normal to the taper. On the actual triangles, the least gap through 360° lies between **2.339 and 2.348 mm**. The lower bound projects every drum triangle against the rotating rotor’s radial and axial envelope. One placed clearance gives the upper bound. These values exclude deformation and manufacturing variation.

The model puts the bare rotor’s centre of mass 0.100 mm from the shaft in this pose. A perfect round land with this offset would show 0.200 mm peak-to-peak radial indicator variation. Neither is a physical reading or a balance result for the rotating assembly.

1. Identify the actual motor axis, shaft, bell mounting face and rotor reference land. Document a locating feature or centring fixture that holds alignment through tightening.
2. Record the specimen, setup, instrument resolution and full-turn radial and face indicator readings after tightening and after remounting. Include the measurement stations and check the rotor-to-duct gap.
3. Record residual imbalance of the complete rotating set with its fasteners, the measurement method and the acceptance criteria selected for the actual motor and rotor. Resolve those criteria separately from the free-rotor check.
