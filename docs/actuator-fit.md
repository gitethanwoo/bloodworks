# Axial fits of the actuator

Run the three checks together to compare the placed parts, thread passages and tolerance stack. The report names every omitted check.

```sh
blood run actuator.main --release -- target/actuator-fit --only fits --only threads --only tolerances
```

Read `report.txt` or `report.json` in that directory. Add `--set housing=al6061_t6` for the milled design. All dimensions below are in mm.

## Why the hub stops short

The flange must press on the two inner rings through their spacer. [The hub end](../app/actuator/train.blood) is therefore 0.5 behind the front ring face. Extending it flush would let the flange bottom out on the hub. The existing [tolerance stack](../app/actuator/tolerances.blood) allows two bearings each 0.12 narrow, a spacer 0.01 short and a hub 0.015 long. The measured projection must still be nonnegative. The default leaves **0.235** in the worst case.

| Default 6808 | Ring Z limits | Width over hub | Straight bore supported | Press contact including bevels |
| --- | --- | --- | --- | --- |
| Rear | 43.1–50.1 | 7 of 7 | 6.4 of 6.4 | 6.410 |
| Front | 54.1–61.1 | 6.5 of 7 | 6.2 of 6.4 | 6.205 |

The [frictionless contact study](seat-contact.md) tests the two strips together on a shared hub. With the [200 N side load](seat-lateral.md), the idealized 5 µm radial fit stays in compression. At 1 µm the model predicts some loss of contact, but the predicted opening is smaller than the mismatch between two numerical solutions. The [actuator stress calculation](actuator-equilibrium.md) assumes pressure on supported bands. Neither study establishes the actual support width or peak pressure.

The hub ends at Z 60.6. The front ring has 0.5 uncovered, including 0.2 of straight bore. The nominal radial interference reaches 0.005 along each engaged 45° bevel. Only the rear bevel of the front bearing engages. The report checks positive press contact, the clamping reserve and coincident faces from the carrier stop to the flange. **No minimum support length under load is specified.** Confirm support, shoulder dimensions, actual bearing tolerances and allowable preload with the supplier before relying on the load calculation. The static bearing rating alone cannot establish them.

## What the native measurements cover

[Axial checks](../app/actuator/axial) project the trimmed boundaries of named cylindrical walls onto their common axis in the placed assembly. The reported lengths use the intersection of these intervals. Missing, ambiguous, interrupted or misaligned straight walls fail measurement. Coincident geometry uses numerical equality within 1e-8 mm for positions and 1e-8 for unit directions. The radial fit windows and engineering minima are unchanged.

- Each planet pin engages 7.8 with 0.2 to the far rim. The minimum is the larger of its requested seat and 0.8 pin diameters. A protruding tip fails.
- Direct motor and flange screws engage 4 and 9.5, leaving 0.5 and 2.5 to their floors. Each must satisfy the existing grip in diameters and stay within its hole. The radial set screw crosses the shaft bore. The check excludes the bore, limits full support to the curved hub exterior and checks contact with the shaft flat. The shortest complete thread spans 3.497 against 3 required.
- Printed inserts must sit flush at their modeled length without penetrating the pocket floor. The default M3 inserts span 5.7 and the M4 inserts 8.1. These are example dimensions. Verify the chosen insert and installation allowance. Milled housings use direct tapped holes. The separate `threads` check also covers bolts into nuts and inserts.

The model uses plain cylindrical representations of tapped holes, screws and inserts. These measurements do not establish thread runout, material deformation, retention force or a manufacturing clearance allowance.
