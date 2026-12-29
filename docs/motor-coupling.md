# A matched D bore for the PKP245D23B2 first sun

**Hold the substitution.** A matched sun and a reduced screw tip fit the tested shaft limits. The screw must keep the gear from slipping and moving axially. The D profile catches a loose shaft, but the resulting play exceeds the output allowance. Clamp force, material limits and running torque remain unverified.

Run `BLOOD_THREADS=2 blood test --release -k "PKP drive"` for the [component geometry](../app/actuator/drive_coupling_tests.blood) and [load and placement checks](../app/actuator/drive_load_tests.blood). These eleven tests keep the [earlier trial’s](motor-trial.md) mounting face, teeth, pilot seat and gear stations. They leave the product and purchase list unchanged. All lengths are in mm. Positive Z points from the motor face toward the gears.

## Fit one measured shaft

Use the [reviewed Oriental Motor B1262 catalog limits](actuator-motor.md#mount-and-shafts) pending reconciliation with the tighter product drawing. Shaft diameter `d` spans 4.988–5.000, thickness across the flat `A` spans 4.35–4.65, front projection 19–21 and flat length from the tip 14.75–15.25. The following dimensions are trial choices.

- Select Ø5.008–5.012 for the round portion of the existing Ø5 H7 bore. This leaves 0.004–0.012 radial clearance. The full H7 range allows zero. For bore radius `R`, put the +X land at `x = A + g − R`, with **g = 0.040–0.060 after matching**. Mark the pair. A replacement shaft needs another check.
- Carry the profile through the 17.5 long sun. At each end of the land, run the [modeled wire cut](../app/actuator/making.blood) to a radius 0.15 relief centered at `(x − 0.15, ±√(R² − x²))`. This leaves at least 1.4947 nominal radial material to the Ø8.08 tooth root. Verify actual kerf, corner and shaft edge radii, surface finish and distortion after hardening.
- Use a **custom M3 × 0.5** screw, 4.50 ±0.05 overall, with a flat Ø2.00 ±0.04 nose 0.50 ±0.03 long. The trial socket is 1.55 across flats and 2 deep. The radial tap centers on Z10.5. Tests offset it by ±0.015 in Y and Z. The narrowest shaft flat is 2.507 wide. The nominal Ø3 tip overhangs it. The trial tip leaves at least 0.218 per side when square and centered within that offset.

## Assembly checks

1. Leave the mount off. Clock the flat toward +X. Slide the empty sun down the shaft from its tip. Locate the hub start 6.50 ±0.05 from the seated motor face. Entry succeeded at 0.25° clock error and 0.002 sideways shift. A 90° turn, a 0.016 shift or a flat starting at 6.60 each stopped entry. The trial uses 0.0002 facet tolerance on the shaft and bore.
2. Square the flat to the tip before tightening. With the shaft against the far wall, the tip plane lies at `A − R`. The tests move the shaft across the clearance and check contact over more than 99% of the modeled tip area. Retaining the 0.25° entry error causes edge interference at that same screw setting. At least 3.788 of the modeled screw has full thread surround before allowances for chamfers or runout. Gauge usable threads and the actual socket.
3. Approach from +X with a 1.50 hex key. A 1.8 insertion leaves 0.025 at the socket flats. The modeled driver clears the tap radially by over 0.28. Withdraw it, then slide the mount over the assembly. Fitting the mount first blocks the driver. The normal thread overlap allowance applies only at the screw and tap.
4. Check the shaft position and gear datum again when clamped. The latest flat starts at 6.25, at least 0.20 before the hub. Minimum shaft support is 12.45. As a sensitivity, moving shaft and gear together ±0.075 leaves at least 4.875 from hub to pilot, 3.225 from shaft tip to second sun and 0.175 from first sun to carrier. The [reported axial play](motor-trial.md#what-moves) is a 10 N test, with no symmetric service limit established. Sliding just the sun +0.31 from nominal strikes the carrier. At the latest flat start, −0.26 strikes the round shaft.

The Ø22.2 eye accepts a Ø21.967 pilot shifted 0.10 diagonally. On a centered 31.2 square pattern, the far M3 hole is already 0.1414 from nominal. Adding 0.10 puts its shank outside the 0.20 radial room. The [maximum Ø5.68 head](suppliers.md) still fits the Ø6.5 counterbore. A 0.05 shift passes both checks with only 0.0086 nominal radial room at the shank. Check all four positions and pilot runout on the actual assembly.

## What the clamp must do

The [load model](../app/actuator/calculation.blood) requires 0.25970 N·m steady for 15 N·m out at 64∶1 with two 95% efficient stages. The motor reserve of 1.1 calls for 0.28566 N·m continuously. The joint factor of 2.5 gives **0.64924 N·m**. The listed 0.66 N·m holding torque applies at standstill. Confirm transient loads, speed and duty independently.

With equal reactions and friction coefficient 0.15 at both faces, friction alone gives `T = 0.15 F A` in N·mm. At A = 4.35 the model’s assumed 800 N gives 0.522 N·m. Meeting the joint target would require about 995 N or a coefficient of 0.187 at 800 N. Even uniform contact at 995 N on a Ø1.96 end averages 330 MPa. This is a load demand, with no allowable contact pressure established. The project assumes a case-hardened 16MnCr5 sun with 590 MPa core yield. It supplies no evidence for local indentation, edge stress, PKP shaft strength, custom screw preload, thread stripping or retention after reversals. No tightening torque is specified here.

With the screw clear and the shaft seated against the opposite bore, let `r = d/2` and `f = A − r`. A sharp shaft corner catches after `acos(f/r) − acos((f + g)/r)` each way. At d = 4.988, A = 4.65 and g = 0.060 this is 2.8666°. The solids clear 0.1° before and overlap 0.1° beyond each stop. The 1.144 lever arm would require about 567 N normal reaction at the corner. Edge capacity is unknown.

- Reversal adds **5.375 arcmin** at the output to the [worst gear estimate](../app/actuator/tolerances.blood) of 29.813. The limit is 30. Taking up only the remainder would require g ≤0.00218, below the largest radial clearance needed for centered entry.
- Even with the clamp locked, replacing the 0.100 motor offset in the same tolerance calculation by 0.1165 pilot freedom plus 0.012 shaft eccentricity gives **30.0447 arcmin**. Using a measured position target of 0.050 plus 0.012 gives **29.5040**, with 0.0716 minimum first-stage backlash. These are separate placement sensitivities. The widest screw pattern cannot also use the full pilot travel.

Before adopting the pair, verify axial retention, loaded reversal, slip and drift across the required cycles and temperatures, then check the complete gear motion and the [rear frame](motor-trial.md) and [encoder](encoder-clearance.md) separately. The trial supplies no physical measurements or full actuator solve.
