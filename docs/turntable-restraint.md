# Can the three screws keep the 6001 trial’s platter seat closed?

**R3 remains on HOLD.** The [deeper register trial](turntable-reserve.md) can lose both assumed support regions beside one screw while **86.5% of the circumference at R21.20 remains compressed**. Reversing the load restores full contact in the same model. Total preload and contact percentage alone cannot establish the three evenly spaced restraints used in the web estimate.

Run `BLOOD_THREADS=1 blood test --release --timeout 10 --show-output -k "6001 restraint"`. These five tests use N and mm. No physical specimen, fastener capacity or tightening setting is implied.

## A bound without stiffness assumptions

Isolate the platter, skin and payload. They weigh P = 3.768 N dry and 8.673 N with 500 g. Assume only axial screw forces and compression on the [register end](../app/turntable/reserve/seat_tests.blood). Its top break limits reaction radius R to 22.30. The [screws](../app/turntable/spindle.blood) lie at R26 and 0°, 120°, 240°. For overturning moment M and largest opposing screw projection b, total loaded tension has the lower bound

`max(0, (M − RP)/(R + b))`.

For a payload towards screw 1 (+X), b is just 13. The two opposing screws can share equally. The resulting limits are **2.858 N at R60 and 6.332 N at R85**. Allowing R22.525 and an extra 0.1275 on the screw projection still gives 2.775 and 6.215 N for the same moments. At −X a single screw has the full 26 arm. These are equilibrium limits with the reaction at the edge. They cannot guarantee seating.

## Same dry clamp force, different contact

The [contact model](../app/turntable/restraint/contact_tests.blood) uses rigid planes and local normal springs that only push. Subtracting the Ø5.36 opening truncated at X2.16 leaves a seat area A of 1540.84 mm². Integrate over the compressed part only. Write the normal approach as `(u + q x)/k` with k in N/mm³. Pressure is `max(0, u + q x)`. Each screw of axial stiffness Kb carries `max(0, Tdry − (Kb/k)(Δu + xᵢ Δq))`. Changes start from the seated dry assembly including platter weight.

The solver balances force and first moment along the symmetry axis using exact circular segments. A separate 2,048-interval integration checks equilibrium within 0.0001 N and 0.002 N mm. With equal residual tensions, a linear pressure just reaching zero at +X puts its resultant at X−5.6503. Balancing the −X rim load there takes 21.705 N per screw. Use 110% of that value as a **test input** for each dry tension. Reduce screw 1 by fraction d and split the difference equally between the other two.

[First lift](../app/turntable/restraint/checks_tests.blood) occurs when pressure at X22.30 reaches zero. While the three screws remain in tension and the face stays closed, moving dry force dT changes the dry moment by −39dT. The tests check both sides of the resulting threshold. The stiffness ratios are sensitivities, with zero representing constant screw forces.

| 3Kb/(kA) | d at first lift, −R60 | d at first lift, −R85 | R21.20 compressed at d = 25%, −R60 / −R85 |
| ---: | ---: | ---: | ---: |
| 0 | 17.12% | 3.95% | 85.4% / 73.3% |
| 0.01 | 17.92% | 5.09% | 86.5% / 74.2% |
| 0.10 | 23.53% | 13.15% | 100% / 81.1% |
| 1 | 38.65% | 35.08% | 100% / 100% |

At 0.01 and d = 25%, screw 1 still carries 18.09 N at −R60. Yet both of its projected flanks on R21.20–22.20 are open. For the 2.946% projection their x coordinates are ≥21.099. The other four flanks lie at x ≤−8.765 to rounding. The required pressure centre is −6.471 at −R60 and −7.946 at −R85. **Neither is attainable on those four flanks alone.** The model loads other parts of the face. Substituting the compressed arc for the web fraction would miss this redistribution.

This last check can use measured loaded tensions directly. If the +X flanks are open, take L as the largest remaining flank x. For signed load moment M, a positive `M − LP + Σ(xᵢ − L)Tᵢ` requires support elsewhere. Divide by `Σ|xᵢ − L|` to budget equal absolute force errors. Here the thresholds are about 4.26 and 1.52 N per screw before position, load and footprint uncertainty.

## What would distinguish the two trials?

Keep the [existing web and strip estimates](../app/turntable/reserve/load_tests.blood) at 2.946% as a conditional allocation. The [remaining joint allowance](../app/turntable/restraint/indicator_tests.blood) at R60 is `0.20 − 0.10 − estimated added TIR`. A further rotating tilt θ uses 160|θ| at R80. The deeper case also includes the earlier 10% modulus reduction, ±0.092 shift and tighter seat dimension.

| Pocket | Spare TIR | Tilt budget | Minimum incremental rotational stiffness at 294.3 N mm |
| ---: | ---: | ---: | ---: |
| 2.75 | 0.006310 | 39.44 µrad | 7.46 million N mm/rad |
| 3.00 | 0.002665 | 16.65 µrad | 17.67 million N mm/rad |

Even with full seating, 20 µrad exceeds the second budget. With equal dry tensions and 3Kb/(kA) = 0.01, the k thresholds `|Δq|/θ` are 37.42 and 88.63 N/mm³. Charging `(u + r|q|)/k` against each remaining exterior gap at R85 requires 26.21 and 12.12 N/mm³ at the lip, less at the roof. This comparison treats joint displacement as additional to the strip and web estimates. Actual bending, gap, stiffness and preload interact.

Evidence would need registered dry and loaded force and gap maps, including both directions, the relieved flange and the three screw sectors. At nominal screw positions rᵢ, three calibrated relative displacement changes zᵢ give plane tilt `2Σzᵢrᵢ/(3 × 26²)`. Independent bounded errors ±e in each dry and loaded reading can add `8e/(3 × 26)` radians. Even at zero measured tilt, the error budget per reading is only **0.3845 or 0.1623 µm**, respectively, before other uncertainties. Check local warp separately from the fitted plane and preserve the full-turn runout, clearance, bearing and fit checks. No access, metrology capability or actual load sharing has been demonstrated.
