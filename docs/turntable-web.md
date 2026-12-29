# How much room does the recessed spindle need under load?

**Keep R3 on HOLD.** In the [16101 trial](turntable-tolerance.md), the worst rim load leaves **0.00248 mm** of estimated clearance budget at the lip with a 2.25 mm web and rigid hub at R8. Moving that assumed restraint to R6.75 exhausts the budget. Neither restraint is verified. The journal fit conflict remains independent.

Reproduce the [two tests](../app/turntable/web_tests.blood) with `BLOOD_THREADS=2 blood test --release --show-output -k '16101 web'`. Units are N, mm and MPa.

## The joint has to carry tension

The [42-body model](../app/turntable/tilt_shape_tests.blood) gives 504.61 g rotating and 394.83 g for platter and skin alone. The latter pair plus a 500 g payload weigh P = 8.778 N. Compression alone can resist at most 31.5 P N mm. With normal seat reactions and screw forces on R26, the overturning moment M requires total screw tension of at least `(M − 31.5 P)/(31.5 + 26)` when positive. Even subtracting the disk's small centre bias, this gives approximately **0.309 N at R60 and 2.442 N at R85**. These static lower bounds cannot specify preload or prevent local separation.

For the web, transfer the full [rotor and payload gravity resultant](../app/turntable/performance.blood) through a rigid plane, W = 9.855 N. This lumps spindle weight into the plane. Keep the 30 N lateral bearing allowance separate from thrust. Transmitting 30 N mm of drive torque across R10.02 requires 0.0211 MPa mean circumferential shear at minimum thickness. Local socket and bolt stresses remain open.

## What fits under those assumptions?

Fix a cylindrical cut at radius a. Constrain only vertical movement on R23.25–28.75 to a plane that can rise and tip. Assume bilateral restraint and exclude every radial ray intersecting a nominal Ø3.4 hole, leaving angular fraction f = 0.93752. This uses the [three M3 locations](../app/turntable/spindle.blood) and Ø5.5 cap width as scales. Actual pressure and bolt load sharing are unknown.

The [stack corners](../app/turntable/tilt_limits_tests.blood) include the 0.008763 packaging slope and the hypothetical ±0.080 axial displacement. The low 2.25 web has 0.027873 to the lip and 0.024884 over the tower. The high 2.45 web has 0.020476 overhead. The table gives web movement bounds at minimum thickness and **estimated** residual lip room after adding platter bending.

| Payload offset | M | a | Heave | Tilt, mrad | Lip room | Added axial TIR at R80 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0.004 | 8 | 0.00101 | <0.001 | 0.02686 | <0.00001 |
| 60 | 294.304 | 8 | 0.00101 | 0.107 | 0.01360 | 0.02788 |
| 60 | 294.304 | 6.75 | 0.00140 | 0.149 | 0.00998 | 0.03457 |
| 85 | 416.929 | 8 | 0.00101 | 0.151 | 0.00248 | 0.05203 |
| 85 | 416.929 | 6.75 | 0.00140 | 0.211 | −0.00249 | 0.06151 |

Use the existing 15 mm platter strip at minimum 5.95 thickness, clamped at R28.75. Subtract heave, tilt × 77.158 and strip deflection there. At R85 with a = 8, changing the strip clamp to R26 or R31.5 gives 0.00034 or 0.00440 room. The R28.75 calculation needs roughly 78.44% angular coverage to retain room. Spending the remaining 0.00248 on hub rotation alone allows just 32 µrad, requiring stiffness above 12.98 million N mm/rad. Negative room means the calculation cannot establish clearance.

Added TIR allows twice the rotating tilt and strip displacement at R80. The [dry limit](../app/turntable/drive_notes.blood) is 0.10 and the [loaded limit](../app/turntable/harness_notes.blood) is 0.20 at centre and R60. R85 is a design challenge only. There the high web consumes ≤0.01063 or 0.01478 overhead for a = 8 or 6.75, using heave plus 83.708 × tilt. This excludes platter warping.

Limiting restraint to both flanks between hole and cap tangents (f = 0.03871) leaves even centred clearance unresolved. Continuous restraint on R10.02–19.5 gives a 0.038 mrad rim-load bound at a = 8.

## Derivation and limits

Use [minimum complementary energy](https://ocw.mit.edu/courses/1-050-engineering-mechanics-i-fall-2007/fcb0c513f4d844b9e2593403f8b6eb47_lec28.pdf) with small, linear isotropic displacements. The [4140 supplier reference](https://www.specialtysteelsupply.com/aisi-4140-alloy-steel/) gives E = 205,000 for comparison only (reviewed 2026-12-29). Web compliance scales as 1/E. No stock condition or strength is established.

Use thickness t directly beneath the platter seat plane, zero stress elsewhere. Spread a unit vertical force per radian uniformly in radius over [c,d]. Let h be 1/(d−c) there and zero elsewhere, F the remaining outward integral of h, B its moment about r and s the fraction through thickness from below. An equilibrated field is

```
σrr = −12(s−½) B/(r t²)    τrz = 6s(1−s) F/(r t)
σzz = h (3s²−2s³)/r        all other components zero
```

Since B′ = −F and F′ = −h, both equilibrium equations hold. Free radial sides and the lower face transmit zero traction. Integrate twice the complementary energy per radian. Using the [isotropic relation](https://mechref.engr.illinois.edu/sol/material.html) and [ν < ½](https://silver.neep.wisc.edu/~lakes/PoissonElas.html), the upper limit is

```
C = ∫ [12 B²/t³ + 3.6 F²/t + 1.2 B h/t + 13 t h²/35] dr/(E r)
```

With b = (c+d)/2, scale the field by `W/(2πf) + M cos(φ)/(πfb)`. Threefold symmetry separates heave and tilt. Their bounds are `WC/(2πf)` and `MC/(πfb²)`. Any sub-band of the restrained plane is admissible. Using its inner millimetre improves the R85, a = 8 tilt bound from 0.181 to 0.151 mrad. Direct 64² and 128² integration of the stresses checks the closed integral on each span to within 0.02% at the finer resolution.

For a 10° underside patch at R17.158–18.158 use the same field with 1 subtracted from the cubic. By virtual work and Cauchy–Schwarz the mean movement (uniform in radius and angle) is bounded by `√[(W heave + M tilt) Cpatch/(π/18)]`. This reaches 0.01214 under broad restraint at a = 6.75. It cannot exclude point contact.

The trial radial stress amplitude reaches 17.8 MPa at a = 8 in the R85 broad case. The energy argument bounds compliance only. Actual peaks, root fillets, joint lift, bearing flexibility, material condition, fatigue, loaded clearance and runout all need independent evidence.
