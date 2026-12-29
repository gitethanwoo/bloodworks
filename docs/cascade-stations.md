# Which force do the two cascade solvers count?

**Both solvers include the mean pressure gradient in the force compared at the two stations.** Adding a blade-area term to the Cartesian force would count part of the drive twice. The saved profiles can check most of the force balance, but they cannot isolate the effect of fluid inside the Cartesian blade.

All forces below act on the fluid and are in N/m of span. Pairs give pitch x then axial z. Use the [189 mm section](cascade-reference.md#same-physical-inputs), pitch P = 131.946891 mm, upstream z = 4.656077 mm and wake z = 101.968923 mm. The strip between them has area A = P Δz = 12,840.12749 mm². Δ means wake minus upstream.

## A Cartesian force check independent of the wall impulse

For the default two-stage upwind scheme, the strip contains the entire spread of the wall forces and excludes the reset. Let S be its endpoint momentum change divided by the averaging time, C the difference of the numerical convective momentum fluxes, T the viscous traction difference on planes normal to +z and Π the pitch integral of the periodic pressure difference. Write G for the mean axial pressure derivative. The pressure difference on the planes contributes Π + GA. Solving the strip momentum balance for the blade force (X, Z) gives

```text
X = Sx + Cx − Tx
Z = Sz + Cz − Tz + Π + G A
```

Each axial face row carries the prescribed discharge, so Sz and Tz vanish separately. The [whole-box balance](cascade-budget.md#recover-axial-force-without-the-reported-drive) gives Z = 2P²G. Put f = A/(2P²) = 0.368757629. Eliminating G gives a second determination of Z using only the two planes.

```text
Z = (Cz + Π) / (1 − f)
```

The [strip test](../pkg/flow/cascade_station_tests.blood) uses both periodic projection potentials, before adding the ramp. It weights every staggered momentum volume by its fraction inside the strip. Neighboring fluxes cancel except at the cuts, where the remaining weights linearly interpolate **face fluxes**. Pitch momentum faces lie at integer grid heights, axial ones at half-integers. Compute the [upwind flux](../pkg/flow/cascade_grid.blood) and viscous differences on both accepted Heun stage inputs. Each stage has half the step weight.

The [fitted mesh](cascade-reference.md#an-independent-integration-between-the-stations) instead covers fluid area A − B, excluding the blade area B. In the periodic-pressure convention the uniform drive contributes −G(A − B) to strip momentum per time. Restoring full pressure adds GA on the planes and GB to the periodic blade reaction. The difference is exactly G(A − B). The fitted wall traction already uses full pressure. The Cartesian strip contains fluid throughout A, so its ramp contribution is GA with no separate wall adjustment. The Cartesian discharge identity for Z does not apply to the fitted velocity space.

## What the 16-passage reports show

The [matched traverses](cascade-field.md#matched-16-passage-results) use 256 samples, averaging from 0.035890534 to 0.071781068 s. N denotes Cartesian cells per pitch and H denotes fitted panels per skin. Use contour, zero explicit friction and CFL 0.35 for Cartesian, full trace upwinding and CFL 0.5 for fitted. H96 uses [Laplacian slip](cascade-slip.md).

| Case | G (Pa/m) | GA | GB | Profile pressure rise | Profile C (x, z) | Reported force − profile C − pressure (x, z) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| N256 | 852.326 | 10.9440 | 0.2550 | 28.6375 | −12.0825, 1.0379 | 0.00695, 0.00252 |
| N384 | 902.600 | 11.5895 | 0.2700 | 30.8881 | −12.4051, 0.5337 | −0.00439, 0.00667 |
| H64 no slip | 727.927 | 9.3467 | 0.2177 | 21.7373 | −12.9999, 3.5306 | −0.35475, −0.08671 |
| H96 slip | 989.545 | 12.7059 | 0.2960 | 34.3635 | −13.5323, −0.0932 | −0.05169, −0.00272 |

The Cartesian Hermite skin with its straight base encloses 299.18697 mm². Adding GB again there would lower CD by 0.00313 at N256 and 0.00335 at N384. The fitted polygons enclose 299.07069 and 299.13553 mm². After adding GB to their periodic reactions, traction minus reaction is (−0.00393, −0.01944) for H64 and (−0.02534, −0.03062) for H96 slip.

**The profile residual combines several effects.** The [report reader](../app/bw/fitted/traverse.blood) computes profile C as ρ (u₁, w₁) ΔQ − ΔD from discharge Q and momentum deficits D. These products use interpolated velocities at the end of each full step. The updates transport reconstructed velocities at stage inputs.

- **N256.** The pressure samples integrate every row exactly. The axial numerical flux inferred from Z minus the full pressure rise is 1.040407. The sampled value is 1.037883. Their difference accounts for the axial residual.
- **N384.** Sampling three cells with two probes can also miss pressure variation. For instance, a repeating row of (1, −2, 1) Pa averages to zero while both interpolated samples are 0.25 Pa. The axial residual combines the two effects. The stored pitch momentum rates of 0.00395 at N256 and 0.01451 at N384 are for the entire periodic box.
- **Fitted.** The triangle integration in `result.control` evaluates stage fluxes, storage and viscous stress. At H64 the integrated C differs from the profile C by (−0.10097, −0.08559) and the integrated pressure rise is 0.00383 higher. Including S = (−0.25370, −0.01174) and the viscous term leaves a closure error of (−0.000085, 0.006794). At H96 slip, S = (−0.000188, 0.00000028), leaving (−0.019287, −0.002756).

Using only the sampled convective and pressure terms in the [mixed-out formula](cascade-budget.md) gives CD = 0.03394 for N256 and 0.11680 for H64. The reported values are 0.03371 and 0.12930. Much of this difference is visible at the same two planes. Neither estimator establishes the physical drag.

## What could the fictitious fluid contribute?

For a divergence-free velocity q, the area integral of q equals the boundary integral of r (q · n), with position r and outward normal n. This follows by integrating the divergence of each coordinate times q. An exactly sealed, stationary interior therefore holds zero net vector momentum even with circulating fluid. The Cartesian constraints enforce integrated normal flux on each panel. The first moment can still change. A [counterexample](../pkg/flow/cascade_interior_tests.blood) has zero net flux on every edge of a square and zero normal speed at every quarter point, yet its interior pitch momentum differs from a sealed vortex by 2/3 with unit grid spacing and density.

The short checks below average the second of **two** passages. Each cut uses one pressure probe per cell at the same axial location as the long runs. The interior column uses the boundary integral of the divergence-free spline at the window endpoints, multiplied by density and divided by elapsed time. It measures that interpolation separately from the exact staggered strip balance.

| Grid and phase | Whole-box Sx | Strip Sx | Spline interior S (x, z) | Recovered strip force (x, z) |
| --- | ---: | ---: | ---: | ---: |
| N24, 0 | −6.68100 | 0.17089 | 0.001223, 0.000709 | −7.07746, 4.89114 |
| N32, ½ | −5.60359 | 2.15740 | 0.001557, 0.000815 | −6.00606, 4.98325 |
| N64, 0 | −8.01528 | 2.52627 | −0.000605, −0.000200 | −8.36368, 14.20925 |

Both force components agree with the wall impulses within 2 × 10⁻¹⁴ N/m. Doubling the number of three-point Gauss intervals per skin segment from 16 to 32 changed the interior estimate by less than 2 × 10⁻⁸ N/m. These are startup checks only.

Attributing the entire N256 minus H64 force difference to interior storage alone would require a change in mean interior velocity of (127, 448) m/s over the 16-passage study's averaging window, from ΔF Δt/(ρB). This is a scale comparison. The saved reports lack the two interior endpoint fields, full strip storage in x and the Cartesian stage fluxes. Neither integrated panel flux nor time-averaged quarter-point leakage bounds the endpoint moments. Momentum transport across a leaky interface and the effects of the interior on the exterior flow also remain unresolved.

## Reproduce

Run `blood test --release -k "cascade stations" --slowest 5`. The regression checks a stationary embedded load of either sign, all three short runs, the finite base, interpolation and the square counterexample. For saved reports, use [the matched field commands](cascade-field.md#hold-the-physical-probes-fixed), adding a fitted case with `--set panels=96 --set wall=laplacian-slip --set probes=256`. Read `first_flux` and `second_flux` from `bw fitted --compare`, and use the original reports for `field.gradient_pa_m`, `mean`, `control` and `perturbation`.
