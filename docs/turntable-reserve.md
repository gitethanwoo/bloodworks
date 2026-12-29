# A deeper register for the 6001 trial

**R3 stays on HOLD. Do not purchase or machine.** Raising the spindle seat inside the platter makes room for a thicker web. With a 2.75 mm pocket, the calculated lip and roof clearances at R85 are **0.01946 and 0.02465 mm** under narrow restraint. The result requires a stiff, seated joint. Actual restraint, bearing fits and ring contact remain unknown.

Run `BLOOD_THREADS=1 blood test --release --timeout 10 --show-output -k "6001 margin"`. The [ten tests](../app/turntable/reserve/) use mm and N. No installed dimensions were measured.

## Two changed parts

Keep the [6001 trial](turntable-alternates.md) housing, journal, bearing seats, socket mouth, three screws and 6 mm platter. Turn a Ø45.000 ±0.005 spindle register with a 0.20 × 45° top break. Seat its **end face** against the flat bottom of a Ø45.040 ±0.010 platter pocket. Relieve the old seat to prevent competing contact. Keep the mating corner clear of the break. The socket continues through the taller boss.

| Direct axial dimension | Trial | Stiffer alternative |
| --- | ---: | ---: |
| Thrust face to web underside | 0.845 ±0.050 | Same |
| Thrust face to register end | 5.945 ±0.050 | 6.195 ±0.025 |
| Screw bearing plane to register end | 7.250 ±0.025 | 7.500 ±0.025 |
| Relieved flange to register end | 2.950 ±0.050 | 3.200 ±0.050 |
| Platter pocket depth | 2.750 ±0.025 | 3.000 ±0.025 |
| Minimum steel web / aluminium pocket floor | 5.000 / 3.175 | 5.275 / 2.925 |

Both versions give a nominal underside at Z54.745. Dimension from the new seat. Reusing the previous independent flange and recess tolerances spends 0.075 more at each exterior limit and fails even the broad estimate. The 4.45–4.55 assembled grip retains 1.10 minimum screw bottom room. Independent ±0.05 steps would lose that margin. Require pattern errors ≤0.05 radially per part and Ø3.40 ±0.05 clearance holes. The spindle and platter retain over 1.72 and 1.91 beside their holes.

The [2.75 geometry](../app/turntable/reserve/seat_tests.blood) passes static fit, wiring, insertion, a 245-pair turn and both D stops. The original platter collides. [32,768 corners](../app/turntable/reserve/limits_tests.blood) include four independent ring widths, ±0.080 inner-centre shifts and the full packaging tilt. Minimum exterior gaps before bending are 0.13287 at the lip and 0.14548 at the roof.

## Loaded clearance estimates

The 522.90 g rotor plus 500 g payload gives 10.035 N. Use the [web calculation](turntable-web.md) with rigid cut at R6.6275 and bilateral plane restraint across R21.20–22.20. The broad and narrow angular fractions are unchanged. Projecting the [small cap head](../pkg/parts/holo_krome.blood), large hole and 0.1275 possible relative offset suggests a stricter sensitivity. All three fractions are assumptions about load transfer.

| Offset | Broad 93.752%, lip / roof | Narrow 3.871% | Stricter 2.946% | Stricter added TIR at R80 |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0.08277 / 0.09537 | 0.08041 / 0.09301 | 0.07963 / 0.09224 | <0.00001 |
| 60 | 0.06807 / 0.07866 | 0.04299 / 0.05165 | 0.03477 / 0.04280 | 0.09369 |
| 85 | 0.05401 / 0.06192 | 0.01946 / 0.02465 | 0.00814 / 0.01243 | 0.15018 |

[Spend bending at both limits](../app/turntable/reserve/load_tests.blood) plus 0.050 per surface for form. The 15 mm strip starts at R21.20, uses the thin pocket floor through R22.55 and loses 3.2 of width through R27.60 for a thread. Assume 205 GPa steel and 68.9 GPa aluminium. Local plate warp, the centre over the socket and true angular load spreading remain unverified. R85 is a challenge beyond the centre and R60 loaded runout checks.

## What to measure

- At the stricter fraction, 2.50 depth clears both limits but adds 0.10166 TIR at R60. **2.75 was the first quarter-mm step** from 1.50 through 3.00 to leave room for 0.10 dry TIR within 0.20 loaded. Reducing both moduli 10% loses lip clearance and raises that addition to 0.10410.
- The [3.00 sensitivity](../app/turntable/reserve/checks_tests.blood) passes static fit. With both moduli reduced and shifts raised to ±0.092, R85 lip / roof estimates are 0.01762 / 0.02126 and R60 added TIR is 0.09734. At ±0.093 the journal misses 4.50 straight engagement.
- Verify preload, full-turn contact and stiffness. The 2.75 case needs over 2.5134% effective angular restraint for exterior clearance alone. The estimated lower bounds on total screw tension are 2.037 N at R60 and 4.561 N at R85. Preload and local strength require separate evidence. The stress field bounds compliance only.
- Measure the relieved flange gap under clamp and load. At R85 the 0.125 minimum leaves 0.07258 before local flange movement. The 10° tower patch estimate leaves 0.04837 on average. Verify point clearance there, lip and roof gaps, bearing motion and loaded runout together, including uncertainty.
