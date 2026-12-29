# Radial compliance of the actuator’s front 6808 seat

**A constant pressure cannot accommodate the 5 µm radial fit at both ends of the 6.2 mm supported strip in this model.** Even the best constant pressure leaves a 0.358 µm mismatch at each end on the finer mesh. This is a test of an assumed pressure distribution. The minimum usable support width on the actual bearing remains unknown.

## Reproduce

The first command checks the default assembly dimensions, reactions and tolerance assumptions. Its report lists the checks left out. The second runs five [reference tests](../app/actuator/axial/compliance_tests.blood) and prints the results in mm and MPa.

```sh
blood run actuator.main --release -- target/seat-assembly --only calculation --only fits --only tolerances
BW_SEAT_STUDY=1 BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 \
  blood test --release --show-output -k "seat compliance" app/actuator
```

## Inputs and idealization

- The [placed 6808](actuator-fit.md) has a 40 mm bore and 7 mm width. Removing two 0.3 mm bevels leaves a straight bore from Z 54.4 to 60.8 mm. The [hub](../app/actuator/train.blood) ends at 60.6 mm to leave room for clamping. The straight overlap is 6.2 of 6.4 mm. We omit the additional 0.005 mm of nominal bevel engagement.
- Linearize at the common radius `R = 20 mm`. The [k6 shaft](../pkg/parts/limits.blood) is 40.010 mm at the zone midpoint. Against the nominal bore that gives `δ = 0.005 mm` radially. The [tolerance calculation](../app/actuator/tolerances.blood) spans 0.002–0.030 mm on diameter, or 1–15 µm radially. Its 0.012 mm bore reduction is an estimate.
- Model the hollow hub from radius `a = 10` to `R` and the inner ring from `R` to `b = 21.5` mm. The [bearing drawing](../pkg/parts/bearings.blood) estimates the ring thickness as a quarter of the available radial space. A real raceway changes that section. The hub model omits the screw and dowel holes, shoulder, spacer and flange.
- Use the [assembly’s materials](../app/actuator/pieces.blood). The 7075-T6 hub has `E = 71,700 MPa` and `ν = 0.33`. The bearing uses [generic steel](../app/actuator/calculation.blood) with `E = 206,000 MPa` and `ν = 0.30`. The bearing grade is unconfirmed. Both annuli are isotropic, linearly elastic, axially free and at a common temperature. The model imposes no axial preload or friction.

## Full-width control

For uniform pressure `p`, Lamé’s solution gives radial stress `−p` at the interface. Hoop stress is `K p`, where `K = −(R² + a²)/(R² − a²)` for the hub and `K = (b² + R²)/(b² − R²)` for the ring. Axial stress vanishes. The signed radial displacement is `u = p R (K + ν)/E` with positive outward. Thus one MPa moves the hub −0.372850 µm and the ring +1.373923 µm. Solving `u_ring − u_hub = δ` gives **2.862422 MPa**.

The 3D check applies that pressure to each annulus separately. Both have length 6.4 mm. The exact uniform solution is independent of length. The curved ten-node tetrahedra cover a quadrant with symmetry on both radial cuts. One node fixes the axial origin. Each run checks pressure resultants and reactions. The finer grid doubles the divisions along all three directions. The table gives the mean radial displacement at R and circumferentially averaged hoop stress 3.1 mm along the bore.

| Body | Tetrahedra, coarse → fine | Exact u (µm) | 3D u (µm), coarse → fine | Exact hoop (MPa) | 3D hoop (MPa), coarse → fine |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hub | 648 → 5,184 | −1.067253 | −1.066977 → −1.067234 | −4.77070 | −4.79253 → −4.77575 |
| Ring | 324 → 2,592 | +3.932747 | +3.932725 → +3.932743 | +39.64856 | +39.67004 → +39.65420 |

## Remove pressure from the last 0.2 mm

Keep the same ring. Prescribe 2.862422 MPa on the first 6.2 mm of bore and zero on the rest. Reciprocal work gives an independent check on the mean displacement. The full-width pressure acting through the partial solution must do the same work as the shorter pressure strip acting through the constant full-width displacement. The mean over the **whole** bore is therefore `u_full × 6.2/6.4 ≈ 3.809848 µm`. It says little about either end.

| Ring displacement (µm) | Start | 3.1 mm | Support ends at 6.2 mm | Free end at 6.4 mm | Whole mean |
| --- | ---: | ---: | ---: | ---: | ---: |
| Coarse | 4.150837 | 3.831423 | 3.455004 | 3.427348 | 3.809824 |
| Fine | 4.150929 | 3.831655 | 3.453940 | 3.425120 | 3.809846 |

Pair this trial with a free-ended hub shortened to 6.2 mm and pressurized over its entire length. Its exact contraction remains 1.067253 µm. The relative radial movements at the two supported ends are then `A = 5.218183 µm` and `B = 4.521194 µm`. They exceed and fall short of 5 µm respectively. Scaling the same pressure scales both movements. Choosing the scale `2δ/(A+B)` minimizes the larger absolute error at those two points. The residual `δ(A−B)/(A+B)` changes from 0.3572 to 0.3578 µm with refinement. These are incompatible trial displacements. The calculation does not solve for a gap, edge pressure or contact patch.

## Add the radial load as a separate equilibrium check

The [lateral contact study](seat-lateral.md) solves for circumferential variation on the two seats and checks the first harmonic on independent curved tetrahedra. The formulas below give separate checks on its force and moment.

The [load calculation](../app/actuator/calculation.blood) puts a 200 N side load 14 mm past the front bearing centre. The bearing centres are 11 mm apart, so the front reaction is `F = 200 × (11 + 14)/11 = 454.55 N`. Its line of action lies `e = 0.1 mm` ahead of the supported strip’s centre. A distribution uniform along the strip would miss a moment of 45.45 N·mm.

For a trial that supplies both force and moment, take `L = 6.2 mm`, measure `z` from the strip centre toward the flange and take `θ = 0` along the reaction on the ring. Add `F cos(θ) (1 + 12 e z/L²)/(π R L)` to a uniform background pressure. Integrating the radial traction gives `F` and `Fe`. The largest perturbation is 1.280 MPa. At 1 µm interference the ideal full-width background is only 0.572 MPa, so this trial demands tension. A unilateral fit cannot supply it. At 5 µm the trial stays compressive but still lacks a compatibility check. These loads are separate from the axisymmetric solves above.

A decision on the real seat needs the supplier’s ring and shoulder geometry, fit and internal clearance limits, actual materials and temperatures, and the clamp load. Check the assembled support under load, including the raceway and rolling elements. Neither the static bearing rating nor a fitted pressure alone establishes allowable overhang.
