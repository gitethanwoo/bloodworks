# Can the 61901 stack gain enough clearance?

**R3 stays on hold.** Changing the mating parts can improve [trial B](turntable-revision.md). Neither bearing has guaranteed faces meeting the trial's incoming limits. Even a perfect fit leaves **zero** allowance for measuring the outer edge. This calculation changes no design, release decision or [61801 survey](bearing-survey.md).

Replay the [eight comparisons](../app/turntable/bearing_interval_tests.blood) with `BLOOD_THREADS=2 blood test --release -k '61901 intervals'`. All dimensions and signed margins below are in mm. Negative means short.

## The limit independent of the mating parts

Reviewed 2026-12-29. SKF's [61901-2Z](https://www.emarketplace.in.skf.com/deep-groove-ball-bearing/61901-2z) and [open 61901](https://www.emarketplace.in.skf.com/deep-groove-ball-bearing/61901) are 12 × 24 × 6. Use [P6 mid-range limits](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=41) and the [0.30–0.60 radial chamfer range](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=55). Even round rings at Ø12 bore and Ø23.992 OD with 0.60 chamfers could start the inner flat at R6.600 and end the outer flat at R11.396. Trial B needs R6.30–7.45 and R10.78–11.70 on both ends. **The worst guaranteed margin is at most −0.304**, regardless of the seat or shoulders.

The outer face alone requires local OD ≥ `2 × (11.70 + 0.30) = 24.000`. Retaining the nominal OD cap forces equality everywhere, including allowances. Even 0.0001 undersize or extra chamfer breaks it. A specimen would need controlled uninterrupted flats, local sizes, form and uncertainty on all four faces of each bearing. No such evidence is available.

## Coupled fits

Keep 0.010–0.030 diametral clearance on both outer rings, 0.010–0.025 on the journal and mandrel. Also preserve trial B's calculated sleeve and spacer clearances of 0.003–0.017 and 0.045–0.075. For the full round P6 size ranges, Ø23.992–24 and Ø11.993–12, this gives the following intersections.

| Finished part | Permitted diameter | Best nominal | Best diametral margin at ±0.005 |
| --- | ---: | ---: | ---: |
| Housing, bearing clearance alone | 24.010–24.022 | 24.016 | +0.001 |
| Housing with sleeve and spacer | 24.015–24.022 | 24.0185 | −0.0015 |
| Journal and mandrel, each | 11.975–11.983 | 11.979 | −0.001 |

The first centre can trap the Ø24.010 ±0.002 sleeve by 0.001. Reducing both that nose and the Ø23.960 ±0.010 spacer OD by 0.004 permits the first centre with zero spare clearance above the limits. The journal still fails. For symmetric half-tolerance `t`, the best joint radial fit margins are `(0.0035 − t)/2` with unchanged sleeve and spacer OD and `(0.004 − t)/2` after the shift. Even at a hypothetical ±0.003 these are only 0.00025 and 0.00050.

P6 mid-range sizes alone cannot establish local fits. For example, Ø24.0185 and Ø11.979 at ±0.003 require local OD ≥ `24.0215 − 0.030 = 23.9915` and bore ≥ `11.982 + 0.010 = 11.992` with nominal upper caps. These fit limits alone cannot establish contact.

For a **single pair** the face constraint already forces Ø24 exactly. At trial B's Ø24.020 housing and Ø11.980 journal and mandrel, all ±0.005, the two local bores would have to stay within 11.995–12 including uncertainty. This leaves zero fit margin and still requires the unproved faces.

## Contact diameter sensitivity

Keep ±0.020 on diameter, [R3 support and clearance reserves](turntable-bearing.md), full radial shifts of 0.0125 / 0.015 / 0.0525 and the shielded limits da 14–15.8 and Da ≤22 in both comparisons. Da on a spacer remains provisional. For inner flat [u, v] and outer flat [a, b] the nominal **radius** intervals are

| Contact | Lower bound | Upper bound |
| --- | --- | --- |
| Spindle | max(u + 0.65, 7.01) | min(v − 0.15, 7.89) |
| Housing relief | a + 0.15 | min(b − 0.65, 10.99) |
| Spacer bore | a + 0.17 | min(b − 0.63, 10.99) |

Intersect both spacer faces and cap b by minimum spacer radius less shift. Half the signed width gives the best radial margin. At u = 6.600 and b = 11.396, even these contact checks need v ≥7.400 and a ≤10.596.

Use [SKF 17000/1 EN, October 2018, pp. 266–267](https://cdn.skfmediahub.skf.com/api/public/0901d196802809de/pdf_preview_medium/0901d196802809de_pdf_preview_medium.pdf#page=268), rows 5–6 at d = 12, **only for sensitivity**. Approximate d1, recess D2 and shoulder D1 cannot certify flats. With v = 16/2, the best spindle Ø15.10 gives +0.300.

| Assumed a | Best housing / spacer diameters | Shared bore margin | Separate margin |
| --- | ---: | ---: | ---: |
| 2Z, D2/2 = 10.70 | 21.596 / 21.636 | −0.062 | −0.052 |
| Open, D1/2 = 10.15 | 21.046 / 21.086 | +0.213 | +0.223 |

The first sensitivity leaves only 0.696 radial width. Even the basic 0.50 contact and 0.10 shield gap need 0.725 at the spacer. The open version still lacks guaranteed support and needs lubrication, contamination, cage and drag checks. If the full trial B bands held, spindle / housing / spacer Ø14.31 / 21.92 / 21.94 would give +0.145 / +0.030 / +0.020. Fit and face evidence would still control.

## What the axial stack can recover

Let z be lower seat Z plus spacer height, T tower top Z and N neck height. Keep [trial B's tolerances and thickness sensitivity](turntable-revision.md), flush ring faces and midplane centres. The worst upper overhang, tower cover, flange gap and height margins are respectively

```
z − 38.45      T − z − 12.12      z + N + 11.59 − T      39.18 − z − N
```

They sum to 0.20, so their minimum cannot exceed **0.05**. All four attain it at z = 38.50, T = 50.67 and N = 0.63, up from 0.03 minimum in B. The tests check 68,921 triples and 256 stack corners. Keeping at least B's web above the pilot allows spacer height h = 3.89–4.00 at this sum with ≥9.75 pitch. The mouth and lower overlap require journal length between h + 10.62 and 15.09 for the same reserve.

At seat Z34.50, spacer 4 and journal 15, two static 42-part rebuilds at B's original diameters reach 62.27 and 62.75, or 62.95 maximum with thickness allowances. Another 0.05 downward at the low corner closes the flange gap. An effective upper centre more than 0.05 lower at peak overhang exceeds 2.8. Loaded movement, tilt, retention, wall strength and [bench performance](turntable-bearing.md) remain open. Only the axial extremes were rebuilt. The alternative diameters are calculations.
