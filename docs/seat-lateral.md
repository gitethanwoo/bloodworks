# The 6808 seats under 200 N at the flange

**The assumed 5 µm radial fit admits compression on both supported strips in this model. At 1 µm the front strip must lose contact somewhere.** This conclusion holds for two ways of spreading the same load on the idealized rings. The predicted openings are smaller than the mismatch in an independent 3D check. They cannot establish real bearing gaps, peak pressure or a minimum usable support width.

## Load and lever

The [default task](../app/actuator/params.blood) specifies 200 N sideways at the output flange together with 15 N·m torque. Isolate the steady side load in +X at Z 71.6 mm. Use the bearing-centre reactions from [the load calculation](../app/actuator/calculation.blood).

The [carrier strength study](../app/actuator/strength.blood) also applies unequal tangential forces at three planet pins. With shares of 1.30, 0.85 and 0.85 times the mean, their net force is `0.45 × 15,000/(3 × 19.2) = 117.1875 N` in +Y. Its fixed flange reacts that force. The seat study assigns only the specified side load to the bearing pair. Frictionless radial pressure carries no torque about Z.

| [Placed feature](actuator-fit.md) | Z (mm) | Hub force on ring, X (N) |
| --- | ---: | ---: |
| Rear bearing centre | 46.6 | −254.545 |
| Front bearing centre | 57.6 | +454.545 |

The centres are 11 mm apart. Taking moments about the rear gives `F_front = 200 × 25/11`. The rear takes the difference. Forces on the hub have opposite signs. Replace the omitted flange by +200 N and a +2,200 N·mm couple about Y at the [hub end](../app/actuator/train.blood), Z 60.6. Apply uniform X shear and axial traction `−M x/I` on that annular section, with I its second moment about Y.

The rear strip covers Z 43.4–49.8 mm. The front covers 54.4–60.6 mm of a straight bore extending to 60.8. Its centre is 0.1 mm behind the front bearing centre. A force centred on this 6.2 mm strip would miss **45.455 N·mm**. The last 0.2 mm of bore has no opposing hub and carries zero force in every solve.

## What equilibrium alone requires

At radius R and supported length L, suppose compressive pressure is bounded by P. The X force per unit length lies between `−C` and `C`, where `C = 2 R P` follows by loading only one semicircle. Orient X along the force F on the ring. Measure z from the strip centre. At fixed F, the greatest positive moment comes from applying `−C` below `z = −F/(2C)` and `+C` above it. This maximizes the moment about that cut pointwise. Thus `F e ≤ C L²/4 − F²/(4C)` for offset e. The [sharp lower bound](../app/actuator/axial/lateral_tests.blood) on peak pressure is

`P ≥ F [√(1 + t²) + t] / (2 R L)`, where `t = 2 |e| / L`.

This gives **1.893 MPa front and 0.994 MPa rear**, independent of clamp preload or elastic constants. The extremal pressure field balances loads but leaves half of each circumference unloaded.

A different test holds each station’s [fit-only](seat-contact.md) integrated force `qᵢ` fixed. What fraction `aᵢ` must act in X? Measure `zᵢ` from the bearing centre. Taking moments about each station k yields `max |aᵢ| ≥ |F zₖ| / Σ qᵢ |zᵢ − zₖ|`. The test attains the largest bound by reversing the sign across the maximizing pivot and assigning the residual to the pivot. On the 0.10 mm grid the least possible maximum fraction is 0.105 rear and 0.191 front at 5 µm, rising to 0.523 and 0.957 at 1 µm.

All four fractions are below one. A strictly positive distribution with unit mean and cosine moment a is `(1 − a²)/(1 − 2a cos θ + a²)`, by the geometric series. A single cosine `1 + 2a cos θ` instead requires `|a| ≤ 0.5` to avoid tension. **Static feasibility alone misses the effect of elastic compatibility.**

## Elastic check

Use the same [two free rings and continuous hub](seat-contact.md) as in the fit study. The 7075-T6 hub spans radii 10–20 mm and Z 43.1–60.6 mm. Each steel ring spans radii 20–21.5 mm over 6.4 mm width W. Young’s modulus and Poisson’s ratio are 71,700 MPa and 0.33 for the hub and 206,000 MPa and 0.30 for the rings. The [ring wall](../pkg/parts/bearings.blood) is estimated. Both bores take the same radial fit, either the k6 midpoint or its lower limit against nominal bores. There is no imposed clamp load, friction, temperature difference or extra radial preload.

Apply inward pressure `2 max(F cos θ, 0)/(π b W)` at ring outer radius `b = 21.5 mm`, using the signed F above. This half-cosine transmits the bearing force. Its circumferential mean contracts the bore and changes the mean seat pressure. Compare a uniform axial spread with concentration of the same angular loading on the ring centre plane. The line load is a limiting case for sensitivity. Neither distribution resolves individual rolling elements.

The [meridian elements](../app/actuator/axial/lateral_harmonic_tests.blood) represent radial, tangential and axial displacements by `Uₘ cos(mθ), Vₘ sin(mθ), Wₘ cos(mθ)` for m > 0. The [incremental solve](../app/actuator/axial/lateral_increment_tests.blood) initially enforces equal radial movement at opposed nodes, leaving the two tangential directions independent. It uses the earlier axisymmetric compliance for m = 0. Each nonzero mode needs one factorization. Two radial datums remove rigid translation and tilt in mode 1.

Tests check the applied force and first moment before these constraints, the exact uniform deviatoric stress field in mode 2 and pure bending in mode 1. The finest free-bending displacement error is 0.019%.

The table uses modes 0 through 12. Refinement doubles all meridian divisions from 16 radial layers in the hub and 8 in each ring. Pressure divides each station force by its tributary area, with half widths at the ends.

| Outer loading | Axial step (mm) | 5 µm rear / front means (MPa) | 5 µm highest sample (MPa) | 1 µm rear / front means (MPa) | 1 µm largest opening (nm) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Uniform | 0.10 | 3.365920 / 3.668518 | 14.26 | 0.937652 / 1.206856 | 0.139 |
| Uniform | 0.05 | 3.365385 / 3.667935 | 17.92 | 0.937507 / 1.206674 | 0.359 |
| Centre line | 0.10 | 3.365027 / 3.668089 | 8.27 | 0.936759 / 1.206430 | 1.099 |
| Centre line | 0.05 | 3.364495 / 3.667508 | 10.38 | 0.936616 / 1.206249 | 1.113 |

Each mean changed by less than 0.02% on refinement. Both nominal maxima grew by more than 20%. The small opening under uniform loading more than doubled.

## Why the 1 µm trial fails

At each station write `qₘ = ∫ p cos(mθ) dA` over area A. For 5 µm, `(q₀ − 2 Σ |qₘ|)/A` bounds the retained continuous pressure series below, summing over m > 0. It exceeds 0.3 MPa everywhere on both grids for both loads.

At 1 µm, test the *closed* trial against the nonnegative function `|Σ vⱼ exp(ijθ)|²`, with `vⱼ = (−1)ʲ sin((j+1)π/(N+2))` for `j = 0…N`. Its weighted mean pressure is `Σᵢⱼ vᵢ vⱼ q_|i−j| / (A Σⱼ vⱼ²)`. Only the first N moments enter. A negative result rules out **every nonnegative angular distribution with those moments**, even with arbitrary higher harmonics.

With uniform loading on the 0.10 mm grid this test at Z 60.6 gives +0.0044, −0.0181 and −0.0343 MPa for N = 8, 12 and 24. The first test alone is inconclusive. At N = 12 on the 0.05 mm grid it gives −0.1719 MPa. With the centre line loading it gives −0.1622 MPa there. Dropping the alternating sign tests the other side of the circumference and gives −0.5968 MPa at Z 54.4 for the centre line case. These are contradictions in the closed trial, never applied tensile contact loads.

The [angular contact solve](../app/actuator/axial/lateral_angular_tests.blood) transforms candidate gaps at `θⱼ = jπ/N` into cosine modes. The transpose transforms forces back, preserving work. Unit gap solves give the change in all forces for a given opening. Solve again for nonnegative gaps and forces with zero product. Permit release within 0.1 mm of either front edge and reject any remaining tension anywhere. Both signed bearing forces and moments about their centres agree within 10⁻⁷ N and 10⁻⁷ N·mm.

With uniform loading only the far front edge opens. The centre line loading opens both front edges. In the fine centre line solve two samples that initially carried compression also open after redistribution. Simply clipping negative forces would miss the X resultant by 0.259 N in that case.

Nonpenetration holds at the angular nodes. To check between them, sample each displacement series 16 times per angular interval and add the interpolation error bound `h² Σ m² |gₘ| / 8` using sample spacing h in radians and gap coefficients `gₘ`. On the 0.10 mm grid the upper bound on intersample penetration falls from 0.0281 to 0.0011 nm for uniform loading and from 0.0912 to 0.0088 nm for the centre line as N rises from 8 to 24. The 0.05 mm grid at N = 12 gives bounds of 0.0016 and 0.0457 nm.

## Independent 3D replay

Only mode 1 carries the lateral force and bending moment. Replay this signed increment for the nominal fit with uniform loading on [three independent curved TET10 quadrants](../app/actuator/axial/lateral_transfer_tests.blood). The replay prescribes the meridian forces. It checks displacement compatibility independently. The other harmonics and the fit are needed for the total contact pressure.

Spread the 0.05 mm reactions onto graded panels, correcting their first moments. Use symmetry at θ = 0 and antisymmetry at π/2. The computed net X force is below 10⁻⁷ N on every mesh. The hub’s residual gauge moment about Y falls from 0.01058 to 0.00067 N·mm per quadrant. Ring residuals stay below 10⁻⁷ N·mm. The hub grows from 960 to 7,680 tetrahedra, the rear ring from 192 to 1,536 and the front ring from 216 to 1,728.

Project radial motion onto cos θ. Subtract the average of the two strip ends from the midpoint to remove arbitrary translation and tilt. All values below are in nm.

| Strip | Coupled meridian | 3D hub / ring coarse | 3D hub / ring fine | Absolute mismatch coarse → fine |
| --- | ---: | ---: | ---: | ---: |
| Rear | +10.811 | +11.987 / +8.824 | +11.597 / +10.058 | 3.163 → 1.539 |
| Front | −12.826 | −15.748 / −9.701 | −14.397 / −11.716 | 6.047 → 2.680 |

The signs agree. The remaining 3D mismatch exceeds even the largest weak-fit opening. Resolving support in hardware still requires the actual raceway, bevels, installed fits and clearances, roller or ball forces, temperatures, screw and dowel holes, spacers, shoulder and clamp path. The tests leave the default design and acceptance limits unchanged.

## Reproduce

```sh
BLOOD_THREADS=1 BLOOD_NO_VERDICT_CACHE=1 \
  blood test --release --show-output --timeout 10 -k "seat lateral" app/actuator
```
