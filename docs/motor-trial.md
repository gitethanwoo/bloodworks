# Trial of the PKP245D23B2 on the existing actuator mount

**Reject the direct substitution.** Extending the rear housing 5 mm clears the chip in the tested cases. The sensor would need to work across a 1–3 mm gap before accounting for mounting errors. Frame clearance, torque transfer and continuous operation remain open. This trial leaves the default design and purchase list unchanged.

Run the [test-only fixture](../app/actuator/motor_trial_tests.blood) with `BLOOD_THREADS=2 blood test --release -k 'PKP trial'`. Passing reproduces the objections and the conditional clearances. All distances below are in mm.

## What moves

Keep the default printed actuator’s front mounting face, Ø22.2 eye, Ø56.2 chamber and complete forward stack. Extending the housing rearward by `s` moves the rear rim, cap, posts, board and their fasteners together. The cable exit follows the new midpoint between the back of the motor and the rim. Moving just the board back 5 mm would put it inside the old posts.

With a 47 mm body, rear projection `R` and the modeled 2.5 mm magnet flush against the shaft, the signed chip gap is `61.5 + s − 47 − R − 2.5`. Positive is open. Zero is contact. Negative is axial interference. Even the bare shaft intersects the chip at the original board position for `R = 15` and `16`.

| R | Original | +3 | +4 | +5 |
| --- | ---: | ---: | ---: | ---: |
| 14 | −2 | 1 | 2 | 3 |
| 15 | −3 | 0 | 1 | 2 |
| 16 | −4 | −1 | 0 | 1 |

A fixed shift can cover an allowed sensor interval `[a, b]` only if `4 + a ≤ s ≤ 2 + b`, even before tolerance on the rest of the stack. For a single measured unit, `s = seated face-to-rear-tip distance − 58` restores the 1 mm design target with the modeled magnet and board. At +5 the cap face sits 80.6 behind the mount, excluding screw heads.

[Oriental Motor](https://catalog.orientalmotor.com/item/2-phase-bipolar-stepper-motors/shop-pkp-series-2-phase-bipolar-stepper-motors/pkp245d23b2) lists maximum axial play of 0.075 at 10 N. Moving the magnet that much farther back in a separate sensitivity check would reduce 1 to 0.925. The test figure gives neither a symmetric service tolerance nor a reason to add that amount to both projection limits. Measure the seated stack, end motion under actual load, runout, board position and bond thickness. Confirm magnet retention and centring on the rear D end and the usable sensor window over temperature.

## What the solids show

- At the longest projections (21 front, 16 rear) and a 5 mm shift, the native axial, thread and Ø4.5 cable path checks pass at static assembly datums. Motor screws engage 4 mm with 0.5 left to the floor. The pilot has 0.1 radial clearance and ends 5 before the hub. Output bearing contacts remain as drawn. The trial excludes tooth motion, actual insert strength, the connector and cable bend radius.
- Across front projections 19, 20 and 21, the shaft enters 12.5, 13.5 and 14.5 of the 17.5 mm first sun bore. Gaps to the second sun shank are 5.3, 4.3 and 3.3. The set screw stays over the flat axially. Verify support under load with 3–5 mm less engagement and the actual H7 fit.
- For the nominal Ø5 shaft the tip touches at radius 2. The combined diameter and across-flat limits put the plane at `4.35 − 5/2 = 1.850` or `4.65 − 4.988/2 = 2.156`. Adjusting the screw in the test gives 3.347 and 3.653 of full thread surround, respectively. The latter flat is only `2√(2.494² − 2.156²) ≈ 2.507` wide under the Ø3 tip. Check the real tip shape, adjustment range and transmitted torque.
- A sharp 42 mm square reaches radius 29.70 and overlaps the 28.1 radius bore. The drawing shows cut corners without a controlled size. For equal 45° corner cuts, a leg greater than `21 − √(28.1² − 21²) ≈ 2.329` would clear nominally. The original 1 mm radial allowance needs at least 3.871. Check the actual outer profile, leads, installation path, pilot and M3 pattern together.

Reviewed 2026-12-29 against [catalog 24T #524B, p. 12, standard B1262](https://www.orientalmotor.com/products/pdfs/2023-2024/524B_PKP_Series.pdf#page=12) and the [product drawing](https://catalog.orientalmotor.com/Asset/dm-pkp24_d_2.jpg). The trial takes the wider catalog front projection limits, largest pilot, nominal thread positions and the model’s Ø6 shaft relief. It shows the exposed flats facing +X for the static test. The body length is listed without a tolerance here. Resolve the [source differences and torque requirements](actuator-motor.md) before selection. Neither holding nor pull-out torque establishes the required 0.28566 N·m continuously at the intended speed, drive, duty and cooling.
