# Buying a dual-shaft motor for the actuator

**Keep both candidates off the order for the default design.** Both can put the magnet into the encoder. The longer STEPPERONLINE front shaft can also hit the second sun. Neither source establishes continuous torque for this actuator. The [assumed NEMA 17](../app/actuator/motors.blood), its mass and all geometry remain unchanged.

The [PKP245D23B2 trial](motor-trial.md) tests a housing extension. At 4 mm the long end of the shaft range still gives contact. At 5 mm the sensor gap spans 1–3 mm. Moving only the board hits the existing posts. The sensor's usable range and the other fit and duty checks remain open.

Reviewed 2026-12-29. Reproduce the [comparison](../app/actuator/motor_review.blood) and the independent checks against the modeled faces with

```sh
blood run actuator.main --release -- target/actuator-motor --calculation
blood test --release -k 'motor review'
```

Read `notes` and `to_buy` in `target/actuator-motor/report.json`. A passing calculation tests the assumed torque. Repeating the calculation with `--set motor_torque=0.26` supplies another assumption and fails the reserve check. Neither comparison selects a part or changes the result.

## Sources and limits

- [STEPPERONLINE 17HS19-2004D](https://www.stepperonline.co.uk/dual-shaft-nema-17-bipolar-59ncm-83-55oz-in-2a-42x42x48mm-4-wires-17hs19-2004d.html) and [drawing A0830 revision 0, 2025-07-29](https://files.omc-stepperonline.com/17HS19-2004D_Full_Datasheet.pdf). Use the drawing limits for the 42 mm class frame and 48 mm body. Mass comes from the listing. The listing flags a torque curve, but the linked one-page drawing gives no running torque. Its 24 V, 300 rpm life note specifies no load. A curve from another brand with the same part number would need separate qualification.
- [Oriental Motor PKP245D23B2](https://catalog.orientalmotor.com/item/2-phase-bipolar-stepper-motors/shop-pkp-series-2-phase-bipolar-stepper-motors/pkp245d23b2), [catalog 24T #524B, 2024](https://www.orientalmotor.com/products/pdfs/2023-2024/524B_PKP_Series.pdf) pp. 2, 8, 12 (standard double shaft, CAD B1262), [product drawing](https://catalog.orientalmotor.com/Asset/dm-pkp24_d_2.jpg) and [pull-out curve](https://catalog.orientalmotor.com/Asset/stc-pkp245d23-2.jpg). The two product images carry no revision. **Resolve two differences before purchase**. The report uses the wider catalog limits. The product drawing tightens the front projection and pilot as shown below. The continuous-operation statement on catalog p. 3 concerns a PLE gearhead.

The SHA-256 digests of the two undated product images identify the copies read during this review.

```text
812fbca0807f208c35a5360c24de70e884b157d92cb3b0318b3c4e3281ce0bb4  dm-pkp24_d_2.jpg
f0ed3e29940fe787c22c0aa3e814c57234cce1b8741d159e9b9264f907a805b9  stc-pkp245d23-2.jpg
```

## Mount and shafts

All dimensions are in mm. Distances start at the seated front mounting face. The front projection includes the pilot height. The rear projection starts at the back cover.

| Feature | [Default CAD](../app/actuator/pieces.blood) | STEPPERONLINE | Oriental Motor |
| --- | --- | --- | --- |
| Square frame, body, mass | 42.3, 48, 380 g | 42.3 max, 48 max, 400 g | 42, 47, 370 g |
| Four M3 threads on square, depth | 31, 4.5 | 31 ± 0.2, ≥4.5 | 31 ± 0.2, 4.5 |
| Pilot diameter, height | 22, 2 | 21.95–22, 2 | 21.967–22 (product 21.979–22), 1.5 |
| Shaft diameter at both ends | 5 | 4.988–5 | 4.988–5 |
| Front projection | 24 | 24 ± 1 | 20 ± 1 (product 20 ± 0.5) |
| Rear projection | 10 | 13 ± 1 | 15 ± 1 |
| Front flat length from tip, thickness across flat | 18, 4.5 | 15 ± 0.25, 4.5 ± 0.15 | 15 ± 0.25, 4.5 ± 0.15 |

The [mount](../app/actuator/housing.blood) seats outside a Ø22.2 opening. Nominal diametral pilot clearance starts at 0.2. The sun hub begins 6.5 from the face. Four M3×8 screws through 4 of mount leave 4 nominal insertion and 0.5 to a 4.5 floor. A Ø3.4 hole leaves 0.2 radial clearance around Ø3. Even with concentric square patterns, 0.2 pitch error on each axis moves a corner by `√(0.1² + 0.1²) ≈ 0.14`. Check the actual opening, pilot concentricity, thread positions, usable threads and screw lengths together.

The [first sun](../app/actuator/train.blood) has a Ø5 H7 bore (5.000–5.012), giving 0–0.024 diametral clearance before form errors. The modeled M3 set screw is centered 10.5 from the face and spans 9–12. Subtracting flat length from reach puts the flat start at 7.75–10.25 for STEPPERONLINE and 3.75–6.25 for Oriental Motor. The former can leave part of the tip on the transition. Check the actual tip, flat depth, screw travel and torque retention. For the latter, verify support with a shaft ending 3–5 short of the modeled tip.

The CAD uses R7 corners, a Ø54.2 envelope and a Ø56.2 housing bore. A sharp 42.3 square spans 59.82 diagonally. Neither frame width establishes clearance. Check the real corners, rear cover, leads and connector through assembly. The [cable check](../app/actuator/threads.blood) routes a Ø4.5 cable through an 8-wide channel and Ø6.5 exit. It omits the plug, bend radius and strain relief.

## Encoder and front clearance

From the [layout](../app/actuator/layout.blood) the near chip surface sits **61.5 behind the mount**. A Ø6 × 2.5 magnet sits flush on the shaft end. At body length `L`, rear projection `R` and front projection `F`,

```text
signed chip gap           = 61.5 − (L + R + 2.5)
chip distance for 1 gap   = L + R + 2.5 + 1
gap to second sun shank   = 24.3 − F
```

| Fixed body for comparison | L + R | Signed chip gap | Required chip distance | Additional space | Front gap |
| --- | --- | --- | --- | --- | --- |
| CAD 48 | 58 | 1 | 61.5 | 0 | 0.3 |
| STEPPERONLINE 48 max | 60–62 | −3 to −1 | 63.5–65.5 | 2–4 | −0.7 to 1.3 |
| Oriental Motor 47 listed | 61–63 | −4 to −2 | 64.5–66.5 | 3–5 | 3.3–5.3 (product 3.8–4.8) |

Negative gaps indicate axial interference. The table varies only the shaft projections. The maximum body length does not establish the shortest body. Measure the seated face to rear shaft end directly. The present stack needs **58** for its target gap and touches at **59**.

The board sits on cap posts, independent of motor rear threads. Retaining the 1.5 chip, 1.6 board, 7 posts and 4 cap adds 14.1 to the required chip distance. That puts the outer cap face 75.6 behind the mount in CAD, 77.6–79.6 for STEPPERONLINE and 78.6–80.6 for Oriental Motor, excluding screw heads. A fixed shift to clear the longest shaft can leave too large a sensing gap on the shortest. Confirm sensor gap limits, magnet attachment, adhesive thickness, runout, end play and board position.

## Required torque and speed

The [steady load calculation](../app/actuator/calculation.blood) uses two 8× stages, each estimated at 95% efficiency. For 15 N·m output the motor needs `15 / (64 × 0.95²) = 0.25970 N·m`. With the 1.1 reserve factor the threshold is **0.28566 N·m**. The assumed 0.30 yields 17.328 N·m at the output, 15.52% above load. It exceeds the reserved threshold by **0.01434 N·m (5.02%)**. The original 60% of remembered 0.50 N·m holding torque is a guess.

Both candidates are bipolar 1.8° steppers. STEPPERONLINE lists 2 A/phase and 0.59 N·m holding. Oriental Motor lists 2.3 A/phase and 0.66 N·m holding. [Holding torque applies at standstill. Pull-out torque limits synchronized running at a particular speed.](https://www.orientalmotor.com/stepper-motors/technology/stepper-motor-overview.html)

Read the upper torque trace at the left of the linked **Oriental Motor** reference chart, ignoring the driver input-current trace. It specifies CVD223FBR-K, 24 V DC and 2.3 A/phase. These illustrative points use motor rpm divided by 64. The actuator specifies no operating speed.

| Motor rpm | Output rpm | Approx. pull-out N·m | Approx. difference from reserved demand, N·m |
| --- | --- | --- | --- |
| 300 | 4.69 | 0.62 | +0.33 |
| 600 | 9.38 | 0.41 | +0.12 |
| 1200 | 18.75 | 0.23 | −0.06 |

At 1200 rpm even the plotted pull-out torque falls below the steady load. **Continuous margin remains unknown at every speed.** Both sources specify a maximum temperature rise of 80 °C. Neither gives a continuous torque for this housing, drive and duty. Establish operating speed, starting and acceleration loads, driver, supply, current settings, duty, ambient temperature and cooling. Verify loaded operation and temperature through the required cycle before relying on a margin.
