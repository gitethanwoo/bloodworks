# Turntable support with raised annular lands

**R3 remains on HOLD. No bearing reviewed here is cleared for purchase or machining.** The open SKF 61901 has room in a dimensional sensitivity study. No manufacturer evidence reviewed guarantees the uninterrupted contact faces or moving clearances. The [R3 conflict](turntable-bearing.md) and [trial B's zero allowance at R11.70](turntable-intervals.md) remain.

The test changes **where the parts can touch**. Four raised lands carry thrust clear of both cylindrical corners. Each adjoining surface steps back 0.20 ±0.05 mm. Without that relief a high spot near the chamfer could take the load. The previous absolute ring limits still apply to their respective studies. A different contact path needs separate approval.

Run `BLOOD_THREADS=2 blood test --release -k 'raised annuli'` for the [limits](../app/turntable/support_load_tests.blood) and [42-body comparison](../app/turntable/support_shape_tests.blood). Dimensions are in mm. No measurements were supplied.

## Loads and required support

The spindle bears on the upper inner ring. Thrust crosses the balls to the upper outer ring and passes through the spacer, lower outer ring and housing. The lower inner ring must remain free of axial load. Give the retaining compound no credit for carrying thrust. The two bearings oppose the overturning moment with **radial** reactions at their cylindrical seats.

At 500 g and R85 the payload moment is 416.925 N·mm. Including the computed rotor gives 10.0–10.1 N thrust and 42.98 N per radial reaction at 9.7 pitch. Even treating the 30 N allowance as a force applied 2.8 beyond a centre gives `42.98 + 30 × (1 + 2.8/9.7) = 81.64 N` at the nearer ring. The [1,460 N static rating](https://www.emarketplace.in.skf.com/deep-groove-ball-bearing/61901) divided by this reaction plus thrust exceeds 15.9 against 5. Lubrication, minimum load at 1 rpm and life remain open.

For an annulus [r, R], area `A = π(R² − r²)`. At the new inner radius, matching the old mean pressure needs width `√(r² + A_old/π) − r`. Also keep ≥0.50 actual contact, each [R3 calculated support](../app/turntable/bearing_checks.blood) and a full 0.80 geometric width. The table uses the design ceiling of 20 N through every interface.

| Contact | Width for equal mean pressure | Common geometric width | Area, mm² | Mean, MPa |
| --- | ---: | ---: | ---: | ---: |
| Spindle | 0.593 | 0.985 | 44.56 | 0.449 |
| Housing | 0.579 | 0.895 | 60.89 | 0.328 |
| Each spacer face | 0.527 | 0.820 | 55.79 | 0.359 |

These are projected areas assuming the ring evidence below. Actual pressure can concentrate. Even a point reaction at the outer edge of the spindle pad cannot balance the full payload moment. For linear pressure `p = F/A + Mx/I`, the edge unloads at `M/F = I/(AR) = (R² + r²)/(4R)`. The spindle gives 3.385 mm. A 4,096-point integration recovers force and moment at 8% and 9% of the rim moment. At 9% the model requires tension, so full contact would be lost. The actual load split, tilt, deflection, local stress and bonding need evidence.

## What would need to be measured

Both pad radii allow ±0.010 including form and location, plus at most 0.010 lost to edge break per side. For a pad [p, q] and full radial shift s, the common annulus in ring coordinates is `[p + s + 0.020, q − s − 0.020]`. For interference use the opposite extremes without credit for edge breaks. Reserve the entire R3 gap toward moving parts.

| Interface | Nominal pad radii | Shift | Gap | Required uninterrupted ring radii |
| --- | ---: | ---: | ---: | ---: |
| Spindle | 6.675–7.725 | 0.0125 | 0.1275 | 6.6525–7.8750 |
| Housing | 10.345–11.310 | 0.0150 | 0.1250 | 10.1950–11.3350 |
| Spacer | 10.345–11.310 | 0.0525 | 0.1075 | 10.1750–11.3725 |

Use the stricter outer interval on **both ends of both bearings**. Require a positive surplus after form, runout and measurement uncertainty. Independently bound the moving cage, rolling elements and any closures over the full loaded sweep at the pad heights. The swept space must stay outside R7.8750 at the spindle and inside R10.1750 at the outer contacts. Confirm ≤0.10 root radii, perpendicularity, contact transfer around the entire circumference and freedom from rubbing. The 0.20 setback assumes actual axial protrusions, tilt and deflection leave positive clearance.

## Manufacturer comparison · 2026-12-29

- [SKF 61901](https://www.emarketplace.in.skf.com/deep-groove-ball-bearing/61901), open, 12 × 24 × 6. The test spindle Ø15.45 and housing opening Ø20.69 clear da ≥14 and Da ≤22 including the stated tolerances. [SKF permits relieved transitions](https://cdn.skfmediahub.skf.com/api/public/0901d1968013be94/pdf_preview_medium/0901d196808383d3_pdf_preview_medium.pdf#page=42). Obtain specific confirmation for these lands and both spacer contacts. The open bearing has no supplied lubricant. Contamination and drag need review.
- [SKF 17000/1 EN, October 2018, pp. 266–267](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=268) marks d1 ≈16 and D1 ≈20.3. Treating those as flat and moving limits **only for sensitivity**, with a 0.60 radial chamfer and Ø23.992 OD, gives R6.60–8.00 and R10.15–11.396. A hypothetical 0.010 allowance per edge leaves 0.0135 at the limiting spacer. At 0.025 it fails. The [2Z recess](https://www.emarketplace.in.skf.com/deep-groove-ball-bearing/61901-2z) at about R10.70 offers no such case.
- [MinebeaMitsumi R-2412X3](https://product.minebeamitsumi.com/en/product/category/bearing/miniature_small/parts/R2412X3.html) lists reference radii 7.140 and 10.845. Both miss these targets. [NSK 6901ZZ](https://www.nsk.com/engineering/products/bearings/ball-bearings/deep-groove-ball-bearings/single-row-deep-groove-ball-bearings/6901zz-dgbb-sr.html) limits da to 14.5. [NTN 6901](https://eshop.ntn-snr.com/en/product/6901-NTN/6901) lists da ≥14 and Da ≤22 without guaranteed flats.

## Remaining checks in the product

- **Fits.** Screen local OD 23.992–24 and bore 11.993–12 after uncertainty. P6 mid-range sizes cannot prove these. Housing Ø24.0185 and journal and mandrel Ø11.979, each selected to ±0.002 including uncertainty, retain 0.0015 and 0.002 diametral margin respectively with the [trial B sleeve and spacer](turntable-intervals.md). This is a selection hypothesis. The original ±0.005 tolerances alone fail.
- **Radial support.** The lower journal overlaps by at least 4.93 with flush faces. [SKF table 15](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=55) permits 1.0 axial chamfers. Straight overlap can fall to 3.88. Across all stack limits the minimum straight span is `min(4.93 − c_top, 5.88 − c_top − c_bottom)`. Keeping 4.50 of straight engagement would require the top axial chamfer ≤0.43 and the sum ≤1.38 including allowances. Two 0.40 chamfers would leave 4.53. Measure actual cylindrical and bonded spans, including any displacement between rings.
- **Envelope.** Retain [the balanced stack](turntable-intervals.md) at seat Z34.50, spacer 4, tower Z50.67 and neck 0.63. At maximum height, 0.03° rigid tilt about the upper support leaves under 0.0063 including skin centring and size allowances. A 0.04° tilt exceeds 63. These sensitivities establish no permissible bearing angle. Measure fixed slope relative to the housing as well as loaded axial motion and TIR.
- **Model limits.** Four lands and their separate setbacks survive STEP readback. Static checks cover 861 pairs at both axial extremes and nominal, with sleeve, mandrel and spindle insertion at the extremes. The nominal turn covers 245 moving pairs. Full bearing envelopes check only occupied space. Wall strength, alignment through cure, pullout, torque, heat and the [remaining acceptance checks](turntable.md) are unresolved.
