# A 28 mm seat for the turntable

**R3 HOLD. Do not buy or machine.** In the [recessed-flange trial](turntable-tolerance.md), the NSK 6001ZZC2P5 raises the minimum ring width from 7.88 to 7.92. That recovers 0.080 mm at the housing lip across the two bearings. The catalogue leaves the usable ring faces, shield clearance and local outside diameters unresolved. This is a test model only. The [R3 conflict](turntable-bearing.md) and [61801 survey](bearing-survey.md) stand.

Run `BLOOD_THREADS=2 blood test --release --show-output -k '6001 comparison'`. The [tests](../app/turntable/alternate/) use mm and N. No specimen measurements are available.

## Which supplier limits apply?

Reviewed 2026-12-29 against the exact NSK variants and *Rolling Bearings for Industrial Machinery*, E1103d, 2025 B-10.

| NSK designation | Bore × OD × width | Dynamic / static rating | Shaft da | Housing Da |
| --- | --- | ---: | ---: | ---: |
| [6001ZZC2P5](https://www.nsk.com/engineering/products/bearings/ball-bearings/deep-groove-ball-bearings/single-row-deep-groove-ball-bearings/6001zzc2p5-apn.html), two shields | 12 × 28 × 8 | 5600 / 2370 | 14–15.5 | ≤26 |
| [6901C2P5](https://www.nsk.com/engineering/products/bearings/ball-bearings/deep-groove-ball-bearings/single-row-deep-groove-ball-bearings/6901c2p5-apn.html), open | 12 × 24 × 6 | 3200 / 1460 | 14–14.5 | ≤22 |

Both allow mating fillets up to 0.30. Keep ≤0.10. For the 0.30 minimum chamfer, [table 7.10.1](https://www.nsk.com/content/dam/nsk/am/en_us/documents/bearings-americas/Rolling-Bearings-for-Industrial-Machinery.pdf#page=79) allows 0.60 radial and 1.00 axial extent. At that corner the 6901 offers at most `14.5/2 − 6 − 0.60 = 0.65` radial support before offsets. It misses the [0.80 geometric requirement](turntable-support.md).

## What the 6001 pair must establish

Keep the four 0.20 ±0.05 raised lands, ±0.010 radius allowance, 0.010 edge loss and full R3 radial shifts. The 16101 trial’s Ø16 thrust shoulder exceeds NSK’s limit. The [new section](../app/turntable/alternate/section_tests.blood) uses Ø15.45 at the shaft and Ø24.69 at the housing and spacer.

| Contact | Pad radii | Shift | Common width | Guard | Required flat radii |
| --- | ---: | ---: | ---: | ---: | ---: |
| Upper inner | 6.650–7.725 | 0.0125 | 1.010 | 0.1275 | 6.6275–7.8750 |
| Lower outer | 12.345–13.310 | 0.0150 | 0.895 | 0.1250 | 12.1950–13.3350 |
| Both spacer ends | 12.345–13.310 | 0.0525 | 0.820 | 0.1075 | 12.1750–13.3725 |

Require the stricter outer band on both ends of both bearings. Verify contact around the full circumference over at least 0.50 radial width. Verify swept limits outside R7.875 at the spindle and inside R12.175 at the outer contacts, including form, runout, load and uncertainty. The corner margins at local Ø12 and Ø27.990 are just 0.0275 and 0.0225. At those limits, even relocating the lands while keeping the previous raised widths needs an inner flat reaching R7.8225 and an outer flat starting by R12.1975. The [interval tests](../app/turntable/alternate/limits_tests.blood) reject a 0.001 shortfall or a protruding shield.

[Tables 13.1–2](https://www.nsk.com/content/dam/nsk/am/en_us/documents/bearings-americas/Rolling-Bearings-for-Industrial-Machinery.pdf#page=140) call for IT3 shoulder runout and greater shoulder height under thrust than the base 1.0. Obtain confirmation for the relieved lands, spacer and axial load. Applying Da to the spacer is provisional. The usual [fit tables](https://www.nsk.com/content/dam/nsk/am/en_us/documents/bearings-americas/Rolling-Bearings-for-Industrial-Machinery.pdf#page=87) cover lower precision classes and solid steel shafts or steel and iron housings. Qualify the hollow shaft, aluminium housing and bonded clearances against creep.

- [Class 5 inner rings](https://www.nsk.com/content/dam/nsk/am/en_us/documents/bearings-americas/Rolling-Bearings-for-Industrial-Machinery.pdf#page=69) have mean bore 11.995–12 and 0.004 within-plane variation. Opposite extremes give 11.993–12.002, requiring a common journal and mandrel within 11.977–11.983 for 0.010–0.025 clearance. ±0.005 fails. Screen actual journal and mandrel at 11.980 ±0.002 and local bores at 11.993–12 including uncertainty.
- [Outer rings](https://www.nsk.com/content/dam/nsk/am/en_us/documents/bearings-americas/Rolling-Bearings-for-Industrial-Machinery.pdf#page=70) have mean OD 27.994–28. The Class 5 variation column covers open bearings. Require measured local OD 27.990–28 with housing 28.017 ±0.002 for 0.015–0.029 clearance. The test nose is 28.007 ±0.002 and spacer OD 27.957 ±0.010. [C2](https://www.nsk.com/content/dam/nsk/am/en_us/documents/bearings-americas/Rolling-Bearings-for-Industrial-Machinery.pdf#page=89) is 0–0.009 before mounting. Check loaded movement ≤0.015 and freedom from preload separately.

## Where the remaining height goes

Retain the [16101 stack](turntable-tolerance.md) and compare shortening only its neck. The R18 tower leaves 3.9915 nominal wall around the new bore. The 42-body tests check the four seats in nominal STEP, static fit at both extremes and 245 moving pairs at both neck heights. Full bearing envelopes represent occupied space. The 16101 alignment sleeve cannot enter the smaller bore.

At 500 g on R85, the 9.7 pitch and overhung 30 N allowance give 81.64 radial and 9.85 thrust. Static rating divided by their sum is 25.90 against 5. This leaves minimum load at 1 rpm, life, drag and retention open.

| Neck | Nominal deck underside Z | Loaded lip room | Loaded overhead | Limiting axial shift |
| --- | ---: | ---: | ---: | ---: |
| 0.895 reference | 54.795 | 0.07704 | 0.00531 | 0.08531 at roof |
| 0.860 sensitivity | 54.760 | 0.04204 | 0.04031 | 0.09274 at journal |

These [web estimates](turntable-web.md) use the R6.65 rigid hub, broad bolt-plane restraint, R28.75 platter clamp, full packaging tilt and independent ±0.080 inner-centre shifts from outer midplanes. Half the difference between the reference margins is 0.03587. The shorter neck tests a nearby drop of 0.035 with the journal and D socket unchanged. With restraint limited to the narrow bolt flanks, neither case establishes clearance. The roof estimate excludes platter warp.

The [stack](../app/turntable/alternate/stack_tests.blood) uses four independent 7.920–8 ring widths. Exclude 1.20 at each end where NSK allows diameter exceptions. For shift magnitude `e`, minimum pitch is `9.90 − 2e` and straight engagement is `4.740 − 2e − 0.054524`. At 0.080 the pitch reaches 9.74, maximum overhang 2.72 and minimum straight engagement 4.525. At 0.093 engagement falls below 4.50.

The table gives rounded zero-margin boundaries. Measure both centre shifts under load, including uncertainty. The shorter neck leaves only 0.01274 beyond the assumed shift before exhausting straight engagement. Verify tilt, deflection, loaded runout, actual support and positive clearance together within the 180 × 180 × 63 envelope.
