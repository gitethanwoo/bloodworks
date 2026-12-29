# Turntable tolerance trial with a recessed flange

**R3 stays on HOLD. There is no common journal or mandrel guaranteed to fit every pair of SKF 16101-2Z bearings.** A wider bearing and recessed flange improve straight engagement and make room for tilt. The limiting fit becomes worse. No drawings, purchasing or manufacturing decisions change.

Reproduce the eleven comparisons with `BLOOD_THREADS=2 blood test --release -k '16101 trial'`. Dimensions are in mm. These are proposed test geometries and bounds. No specimens were measured.

## The fit obstruction

Reviewed 2026-12-29. [SKF 16101-2Z](https://www.skf.com/uk/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings/productid-16101-2Z) is a 12 × 30 × 8 shielded, greased, Normal-class single bearing. The bore mid-range in each cross section is 11.992–12.000. The [Normal tolerance table](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=40) allows 0.008 range **within** the section. See [two-point size definitions](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=51) and [series 161 in the 0/1 column](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=54) of SKF 17000/1 EN, October 2018.

One admissible diameter range is 11.988–11.996, another 11.996–12.004. Keeping [0.010–0.025 diametral clearance](../app/turntable/drive_notes.blood) needs a journal ≤11.978 for the first and ≥11.979 for the second. **The interval is empty even at zero machining error.** The nominal local size cap would itself exclude the second. Even replacing it with a round Ø12 ring leaves only 11.975–11.978 for the finished journal. A single 0.008 span also defeats separate ±0.005 journals.

For clearance span C, local diameter spread S and symmetric machining allowance t, the best possible diametral margin is `(C − S)/2 − t`. At the [test centres](../app/turntable/tilt_fit_tests.blood) of Ø11.9785 journal and mandrel and Ø30.0155 housing, a 0.001 positive fit margin requires **every** ring to meet these bounds, including uncertainty and form.

| Mating part allowance | Local bore | Local OD |
| --- | ---: | ---: |
| ±0.005 | 11.9945–11.9975 | 29.9915–29.9995 |
| ±0.002 | 11.9915–12.0000 | 29.9885–30.0000 |

The Ø30.0055 ±0.002 sleeve and Ø29.9555 ±0.010 spacer preserve the previous free clearances, reaching their limits at ±0.005 on the housing. OD mid-range 29.991–30 alone cannot prove local fit. Even applying [P5 values](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=42) hypothetically gives only 0.001 journal and 0.0025 housing margin at ±0.002 after recentring, before imposing local caps. This establishes neither availability in P5 nor machining capability.

## A geometry that improves the remaining margins

| Feature | [Raised-land trial](turntable-support.md) | Recessed trial |
| --- | ---: | ---: |
| Lower seat Z / spacer height | 34.50 / 4 | 33.55 / 2 |
| Tower radius / top Z | 15 / 50.67 | 18 / 51.77 |
| Journal length / D socket mouth Z | 15 / 35.50 | 16.05 / 35.50 |
| Neck height / central recess depth | 0.63 / 0 | 0.895 / 2.15 |
| Housing rim / platter underside Z | 54 / 55.63 | 53.50 / 54.795 |

The R19.5 recess leaves the screw circle at full flange thickness. The web falls to **2.25 minimum** and needs a new strength and compliance check. Keep both raised lands 0.20 ±0.05 high. At [unchanged shifts, edge and form allowances](turntable-support.md), spindle R6.75–8.00 and housing and spacer R12.80–14.06 give common geometric widths of 1.185, 1.190 and 1.115. The active diameters clear SKF da 14.4–16.6 and Da ≤27.6. Require uninterrupted ring flats R6.7275–8.150 and R12.630–14.1225 on both ends of both bearings, plus independent moving clearances. Approximate d1 and D2 cannot establish those limits. Spacer support remains provisional.

## How much tilt and axial motion fit?

Challenge the exterior with the entire opposing centre shift `(0.030 + 0.025 + 2 × 0.015)/9.7 = 0.008763` slope, about 0.502°. This exceeds [SKF's approximate single-bearing guidance](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=252). It tests packaging only. Verify in-service misalignment, fixed slope, runout and ≤0.015 radial movement separately. [Unmounted CN clearance](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=254) can reach 0.018.

The [stack tests](../app/turntable/tilt_limits_tests.blood) keep ±0.05 on metal heights and recess depth, ±0.02 on the spacer, 7.88–8 for four independent ring widths, +0.10 skin allowance and shaft tip Z49–50. The worst upper overhang, tower coverage, flange gap and height margins sum to `recess depth − 0.85 − tower drop − skin rise`. Retaining 0.10 at all four needs at least 2.1446 recess under these allowances. The old rim also intersects the tilted platter at the low corner.

Across 49,152 cases the exterior margins exceed 0.10 with coincident inner and outer midplanes. Allowing each inner centre an independent axial displacement of ±0.080 brings minimum pitch to 9.70. At ±0.081 it fails. These are sensitivity thresholds. Even with [1.0 axial chamfers](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=55) and the tilt allowance, lower straight engagement retains 4.705 at ±0.080, up from a possible 3.88 on the 6-wide bearing.

The [42-body model](../app/turntable/tilt_shape_tests.blood) checks static fit, STEP readback and load. Static rating divided by thrust plus the 500 g rim reaction and an overhung 30 N side force exceeds 25 against 5. [Motion and access checks](../app/turntable/tilt_access_tests.blood) cover 245 pairs through one nominal turn, screw paths, four sleeve orientations, spindle and mandrel insertion, cover removal and wiring. Full bearing envelopes establish occupied space only. Retention, shield clearance, actual contact, drag and [bench limits](turntable.md) remain unresolved.
