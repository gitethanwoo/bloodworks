# Turntable bearing revision study

**R3 remains on hold.** Two larger bearings fit the nominal product envelope after changing the stack. Neither test arrangement demonstrates safe ring support. There is no new production revision or authorization to purchase, machine or assemble.

A stepped backing alone cannot resolve the [61801-2Z conflict](turntable-bearing.md). Even with zero machining error the actual spindle contact at SKF’s minimum diameter needs flat face out to `7 + 0.0125 + 0.10 = R7.1125`. R3 credits only R7.10. The housing contact at SKF’s maximum needs flat face starting by `9.5 − 0.015 − 0.10 = R9.385`. R3 credits from R9.40. A recessed step carries no load at the bearing face. A [separate collar](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=180) would need its own supported contact and retention evidence.

## Two test stacks

Reviewed 2026-12-29 against [SKF 61901-2Z](https://www.emarketplace.in.skf.com/deep-groove-ball-bearing/61901-2z) and [SKF 17000/1 EN, October 2018, pp. 266–267](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=268), fifth row at 12 mm. The 12 × 24 × 6 bearing permits shaft abutment Ø14–15.8 and housing abutment ≤Ø22. Both trials use Ø14.60 ±0.02 at the spindle and Ø21.90 ±0.02 at housing and spacer. Applying the housing limit to the spacer remains provisional. Keep the 0.10 corner limit.

| Nominal geometry, mm | R3 | A · original deck height | B · original bearing centres |
| --- | ---: | ---: | ---: |
| Lower seat Z | 35 | 34.60 | 34.50 |
| Outer spacer OD × height | 20.96 × 5 | 23.96 × 4 | 23.96 × 4 |
| Bearing centres Z | 37.5 / 47.5 | 37.6 / 47.6 | 37.5 / 47.5 |
| Thrust face / tower top Z | 50 / 50 | 50.60 / 50.75 | 50.50 / 50.65 |
| Journal length / neck height | 14.5 / 1.5 | 15.10 / 0.90 | 15.00 / 0.65 |
| Platter underside / photo surface Z | 56 / 63 | 56 / 63 | 55.65 / 62.65 |

Run `BLOOD_THREADS=2 blood test --release -k '61901 study'` for the [solids](../app/turntable/repack_tests.blood) and [limit cases](../app/turntable/repack_limits_tests.blood). Both 42-part models pass 861 static pair checks, 245 relative pairs through a turn and in-memory STEP readback. Full annular envelopes check occupied space. They cannot establish where the rings actually touch.

The R15 tower retains 2.99 nominal wall around Ø24.020 ±0.005. B leaves 1.90 above the Z32.6 pilot relief. In B the old spindle and sleeve interfere. A Ø24.010 sleeve nose with its stop at Z50.65 seats at four shaft angles before the bearings. The mandrel and revised spindle pass the dry insertion check. The D socket still starts at Z35.5 nominal.

## Remaining space

Each trial checks 256 combinations of [P6 outer-ring widths](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=41) 5.88–6, spacer height ±0.02, seat and tower heights, journal and neck lengths ±0.05, and shaft tip Z49–50. The calculation uses midplanes with flush inner and outer faces. Both trials give 9.86–10.02 pitch against ≥9.7. Maximum lower and upper overhangs are 2.35 / 2.65 in A and 2.25 / 2.75 in B against ≤2.8.

A reaches **63.12** even at nominal flange, platter and skin thickness. Shortening just the neck by 0.35 collides with the tower by 0.01 at the low corner. B splits the drop between seat and neck. Its rebuilt low and high cases reach 62.29 and 62.77. Adding 0.05 each for flange and platter and testing an extra 0.10 on the skin gives **62.97**.

B has little room for unmeasured motion. Raising the upper inner face more than 0.03 above its outer ring at the high corner would exceed 63. A 0.09 drop at the low corner would close the flange gap. A shift of the effective upper centre more than 0.05 down at maximum overhang would exceed 2.8. Check loaded offsets, base and skin heights, deflection, tilt and runout together.

## Ring evidence still missing

For uninterrupted face radii `[a, b]`, the following are necessary for ≥0.50 contact and ≥0.10 radial shield clearance. Include form and measurement uncertainty. Keep the [survey](bearing-survey.md) specific to R3.

| Interface | Radial shift | a at most | b at least |
| --- | ---: | ---: | ---: |
| Upper inner to spindle | 0.0125 | 6.7775 | 7.4225 |
| Lower outer to housing | 0.0150 | 10.8250 | 11.4750 |
| Both outer spacer contacts | 0.0525 | 10.7875 | 11.5125 |

The spacer needs `b ≥ 10.95 + 0.01 + 0.0525 + 0.50`. A [permitted 0.60 radial chamfer](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=55) can leave just 0.3875 support even at full OD.

Preserving the R3 incoming bands relative to bore and OD **and** its calculated support and gap reserves would require at least R6.30–7.45 and R10.78–11.70 at both ends. The spindle and spacer edges move out 0.35 and 1.38 respectively, while the bearing outer radius grows 1.50. Even a concentric Ø23.992 ring with the 0.30 minimum chamfer reaches only R11.696. SKF’s approximate d1 and D2 give no guarantee.

At 500 g, R85 and 9.7 pitch, the 1,460 N static rating divided by the modeled gravity reactions plus 30 N gives 17.59 against 5. The lateral allowance supplies no guaranteed load. Verify [minimum load](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=256) at 1 rpm with the actual lubricant.

P6 mid-range extremes can give 0.033 housing clearance against 0.010–0.030 and 0.008 journal or mandrel clearance against 0.010–0.025. Local sizes, wall strength, retention, loaded contact, movement, drag and the [R3 acceptance checks](turntable.md) remain unresolved.
