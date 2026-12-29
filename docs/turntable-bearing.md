# R3 turntable bearing trial

**The specified SKF 61801-2Z conflicts with both R3 shoulders across their entire tolerances.** Resolve the interfaces before machining or bonding. A passing STEP contact check uses the simplified 6801 solid. There are no measurements of purchased bearings here.

Reviewed 2026-12-29 against the [SKF product specification](https://www.skf.com/uk/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings/productid-61801-2Z) and SKF *Rolling bearings*, PUB BU/P1 [17000/1 EN, October 2018](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=268) and [17000/1 ES, January 2019](https://cdn.skfmediahub.skf.com/api/public/0901d1968097689a/pdf_preview_medium/0901d1968097689a_pdf_preview_medium.pdf#page=268). Use the **second row at 12 mm**, printed pp. 266–267, PDF pp. 268–269. The two shields, CN clearance, P6 dimensions and 12 × 21 × 5 mm envelope identify the option. SKF lists individual bearings. R3 requires selecting two together.

## Shoulder check in mm

| [R3 feature](turntable-inspection.md) | Finished diameter | SKF limit | Discrepancy |
| --- | --- | --- | --- |
| Spindle thrust shoulder | 13.88–13.92 | da 14–14.7 | 0.08–0.12 undersize |
| Housing relief | 19.08–19.12 | Da ≤19 | 0.08–0.12 oversize |
| Outer spacer bore | 19.12–19.16 | Compare with Da ≤19 | 0.12–0.16 oversize by analogy. Confirm spacer support separately. |

R3 fillets ≤0.10 are inside SKF ra ≤0.30. The bearing chamfer is **at least** 0.30. Inspect its actual extent. SKF's approximate d1/D2 diameters are 15/18.95 online and 14.8/19 in print. Neither pair guarantees uninterrupted flat faces. [NSK 6801ZZ](https://www.nsk.com/engineering/products/bearings/ball-bearings/deep-groove-ball-bearings/single-row-deep-groove-ball-bearings/6801zz-dgbb-sr.html) and [JTEKT 6801 ZZ](https://www.jtekt.co.jp/products/bearing/en/p/detail/?pno=6801+ZZ) also require da ≥14 and Da ≤19.

The [R3 support calculation](../app/turntable/bearing_checks.blood) assumes flat inner faces at R6.30–7.10 and outer faces at R9.40–10.20. That gives 0.6275, 0.6250 and 0.5675 radial support on spindle, housing and spacer respectively, conditional on those faces.

**Changing nominal diameters alone cannot work.** Keep the 0.10 shield gap and current radial shifts. With ±0.02 on diameter, the spindle nominal must be at most `2 × (7.10 − 0.10 − 0.0125 − 0.010) = 13.955`, while SKF requires ≥14.02. The housing nominal must be at least `2 × (9.40 + 0.10 + 0.015 + 0.010) = 19.05`, while SKF requires ≤18.98. Spacer shift is `10.5125 − 10.475 + 0.015 = 0.0525`, requiring ≥19.125 nominal bore.

For a revision at the nearest SKF limits and unchanged shifts, first establish inner flats extending to at least R7.1325 and outer flats starting by R9.365 (R9.3275 for a spacer using Da). These are necessary bounds only. Seek a controlled ring and shield section or reconsider the bearing and seat stack together. Recheck support and offsets before proposing new dimensions.

## Select by measurement

Confirm P6 on the supplied lot. The current product page specifies P6, while the [2018 general table](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=252) lists Normal as standard. Use [P6 mid-range diameters](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=41) only for screening. Check local sizes, form and runout on each ring. Record specimen IDs, gauge uncertainty and temperature.

| Pair | Extreme diametral clearance | R3 requirement |
| --- | --- | --- |
| Housing 21.015–21.025 minus OD 20.992–21 | 0.015–0.033 | 0.010–0.030 |
| Bore 11.993–12 minus journal or mandrel 11.975–11.985 | 0.008–0.025 | 0.010–0.025 |

Intersect the drawing limits with both rings' measured limits. The common housing diameter must lie between `max(OD) + 0.010` and `min(OD) + 0.030`. Each journal or mandrel diameter must lie between `max(bore) − 0.025` and `min(bore) − 0.010`. An empty interval rules out that pairing.

With 4.880–5 ring widths and a 4.98–5.02 spacer, mid-plane pitch spans 9.86–10.02. Verify ≥9.7 seated and ≤2.8 overhang. [SKF table 6](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=254) gives CN radial clearance of 0.003–0.018 unmounted at zero measuring load. Check actual movement ≤0.015 separately.

## Load and bench record

At 500 g and 85 mm, the gravity moment is 416.925 N·mm. Reaction rises from 41.69 N at 10 pitch to 42.98 N at 9.7. With the assumed 30 N lateral allowance and about 10.04 N upper thrust, [SKF's single-bearing static formula](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=256) gives `P0 = max(Fr, 0.6 Fr + 0.5 Fa) ≈ 72.98 N`. Hence `C0/P0 = 915/72.98 ≈ 12.54`. The more conservative R3 sum gives 11.02 against 5. Neither predicts life or drag.

SKF's general [minimum load](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=108) guideline is 1% of the dynamic rating, or 17.4 N. Check the bearing-specific minimum at 1 rpm with the actual lubricant, especially for the lower bearing with centred payload. The 30 N allowance supplies no guaranteed load. The eccentric load turns relative to the housing. Verify retention against [ring creep](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=144).

After resolving the shoulders, follow the [dry and cured checks](../app/turntable/drive_notes.blood). Inspect both ends of both bearings. Blue the contacts for ≥0.50 support, measure ≥0.10 radial shield gap and check free tool withdrawal. Record radial rim and axial R80 TIR ≤0.10 before and after cure. Record uncoupled breakaway ≤10 N·mm and [loaded axial TIR at R80 ≤0.20](../app/turntable/harness_notes.blood).

Replay the size and load calculations with `blood test --release -k 'SKF trial'`.

## Test measured ring limits

The [bearing survey](bearing-survey.md) intersects the flat annuli and common fit ranges of two actual or controlled rings. Its blank template supplies no measurements. Even a feasible result keeps R3 on hold.

## Which bearing to investigate next

**Keep R3 on hold.** First check a controlled ring and cage section for the [open SKF 61801](https://www.skf.com/uk/products/rolling-bearings/ball-bearings/deep-groove-ball-bearings/productid-61801). It keeps the 12 × 21 × 5 envelope and 915 N static rating, but still requires da ≥14 and Da ≤19. Its approximate 14.8 and 18.3 shoulder diameters cannot certify the flats above. [SKF table 15](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=55) permits radial chamfers of 0.30–0.60. Even a round Ø21 ring with a 0.30 chamfer only just reaches R10.20. Verify ≥0.50 support on both ends and ≥0.10 clearance to moving parts. SKF lists no lubricant. Qualify lubrication, retention, contamination control and drag.

The shielded [SKF 61901-2Z](https://www.emarketplace.in.skf.com/deep-groove-ball-bearing/61901-2z) is 12 × 24 × 6, da 14–15.8, Da ≤22. Its 1,460 N static rating gives 17.59 against the same 83.02 N screening load. At Ø24.020 ±0.005 the P6 clearance range is again 0.015–0.033. The [R15 tower](../app/turntable/frame.blood) would retain 2.99 mm nominal wall, with motor screw heads starting at R19.17. Wall strength, retention and actual ring faces remain open.

**Axial space rules out a swap.** Between Z35 and Z50, even two minimum-width 5.88 rings allow only 9.12 centre spacing against ≥9.7. A flush upper ring leaves ≥2.94 overhang at the Z50 shaft tip against ≤2.8. Nominal 10 spacing puts the stack at Z51, 1 above the [thrust shoulder](../app/turntable/spindle.blood). Keeping the 5 spacer puts it at Z52, 0.5 into the flange. Recheck the tower, spindle, spacer, tools and alignment together if pursuing this size. Replay with `blood test --release -k 'turntable bearing options'`.
