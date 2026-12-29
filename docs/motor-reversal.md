# Output play with the PKP drive loose

**Keep the purchase and build on hold.** A matched set can fit the 30 arcminute limit on paper. The rigid trial gives **27.091 arcmin** with the D shaft travelling between both flat stops. It requires smaller ring seats, closer registration and measured gear profiles. No shop capability, loaded reversal or motor rating is established.

Run `BLOOD_THREADS=2 blood test --release --timeout 10 -k "PKP reversal"`. The seven tests leave production parts, limits and reports unchanged. All lengths below are in mm.

## Why the existing estimate is insufficient

- The [combined example](motor-stack.md) reaches 31.998 arcmin. At its first mesh distances of 19.2 ∓ 0.12508, nominal tooth thickness gives positive backlash of 0.11052 and 0.10746. [Meshing](../pkg/parts/meshing.blood) flags contact beyond the involute into the rounded roots in both pairs. This flags a profile risk without measuring penetration. Thinning the sun by the allowed 0.015 reduces the tip arc to 0.29080 against 0.300 required.
- The [seat test](../app/actuator/reversal_stops_tests.blood) moves each Ø5.004 pin by 0.047 in the original printed housing while its ring notch moves 0.064 from neutral at R39. Both directions clear all three seats by over 0.0007 in the solids. With ideal concentric teeth and Ø6.004 pins in Ø6.020 bushes, the planets can also move 0.0075 tangentially each way. Nominal meshes contribute 16.114 arcmin, the common ring 11.107 and bushes 3.021, totalling **30.242 even with the clamp locked**. This example combines seat geometry with calculated gear motion. Friction, compliance and manufacturing variation can change the travel.

## What the trial would require

Use the milled housing and the same 12 / 36 / 84 teeth, module 0.8 and 8 × 8 reduction. Try 0.120 and 0.060 nominal backlash. Both suns and the single ring contribute 0.030 each, the planets 0.090 and 0.030 respectively. The following are proposed acceptance limits including measurement uncertainty.

| Measure on finished parts over a turn | Maximum or range |
| --- | --- |
| Effective flank deviation at pitch, including indexing and profile | ±0.002 per flank, ±0.004 total per wheel |
| Tooth height relative to nominal, measured radially | Addendum −0.010 to 0, dedendum −0.002 to 0, cutter or ring fillet radius 0.304–0.309 |
| Pin centre error on each carrier and installed bush radial clearance | 0.004 and positive through 0.006 |
| Axis displacement relative to the corresponding carrier | First sun 0.030 including up to 0.012 D float, second sun and ring at either stage 0.005 each |
| Assembled rotational travel from neutral, chord each way | Ring 0.005 at R39, flange 0.002 at R14 |

The 0.05016 first sun offset in the earlier fixture cannot be assumed acceptable. Survey actual carrier axes, the bonded second sun and bearing, and the loose drive through both stops. The trial uses a 0.001 facet tolerance. Inspect the finished involutes directly.

One dimensional example pairs Ø6.010 pins with installed Ø6.020 bushes and Ø5.010 dowels with two Ø5.012 flange holes. A Ø5.010 ring pin between R2.5075 seats gives 0.0025 radial room per side. **Both ring cuts would change.** Gauge actual centre motion and clocking in the partial grooves. Neither the fit names nor these radii guarantee movement or assembly. Restoring the original milled seats with even the largest m6 pin raises the budget to 30.214 arcmin.

## Checks and remaining margin

The [two-stage fit calculation](matched-gears.md) checks whether the
proposed gear limits can work together at one set of unloaded carrier
phases. The full-profile bounds in that calculation matter. Checking
only tooth thickness at pitch cannot establish simultaneous fit.

[9,216 mesh evaluations](../app/actuator/reversal_mesh_tests.blood) combine both extremes of thickness, tip, root depth and rounding on each wheel with nine signed centre positions per pair. Each angle also agrees with the involute change at the working pressure angle. All four pairs stay inside the existing play windows.

| Pair | Backlash | Minimum contact ratio |
| --- | --- | ---: |
| First sun and planet | 0.08294–0.15767 | 1.42565 |
| First planet and ring | 0.10113–0.13878 | 1.80201 |
| Second sun and planet | 0.04108–0.07901 | 1.45628 |
| Second planet and ring | 0.04108–0.07883 | 1.80201 |

Minimum tip-to-root clearance is 0.158. The smallest tip chord is 0.30719. Another 0.005 on the sun tip radius violates the wall limit. Cutting the sun root 0.002 deeper triggers the undercut rejection. Increasing the wheel error to 0.005 breaches the second play window. Keeping the old errors and reducing second backlash to 0.030 jams the external pair.

The [phase calculation](../app/actuator/reversal_budget_tests.blood) eliminates each planet’s spin. Its carrier has half the sum of the two mesh travels, each divided by the actual centre distance. A common centred position retains 0.02454 and 0.01154 tangential margin at R19.2. The tests also intersect the three planet intervals at 576 signed clockings. Averaging the three positions cancels common axis movement to first order. Fixed pin errors cancel on reversal. The bound includes both sides of each bush and the remaining angular error.

At the output, gears contribute 17.445 arcmin, centre movement 2.420, the common ring at 63/64 contributes 0.868, flange 0.982 and the [widest D stop travel](motor-coupling.md) 5.375. The remaining **2.909 arcmin** must cover unverified effects. Measure held-rotor reversal through a full cycle under the specified load and temperature range, checking tilt, elastic deflection, bond slip and wear. The skirt limits axial escape only. Prove the clamp and stop torque capacity separately.
