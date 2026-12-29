# Cascade time integration and mesh sensitivity

The [planar benchmark](cascade.md) still fails the mesh checks. Correcting the
stage updates changed the 128-cell mean lift and drag by less than 0.01% each.
The lift change from 64 to 128 cells was 13.49% and the drag change was 39.59%.
All [acceptance limits](cascade.md#when-to-trust-the-numerics) are unchanged.

## What changed

The contour, sharp and sheet walls start from the projection of uniform inlet
flow onto the divergence, discharge and wall constraints. A Heun step averages
the starting field with the second stage output. Starting from a penetrating
field used to leave half its normal velocity after the first step. The
initial impulse precedes the measurement window. The volume penalty still
starts from the inlet because it has no exact wall projection.

The step controller now uses both faces on each axis of every pressure cell.
For a divergence-free cell, outflow equals half the sum of the absolute face
speeds times the face area. Each staggered momentum volume averages its two
neighbours’ fluxes, so the same bound holds by the triangle inequality.
For grid spacing `h`, kinematic viscosity `nu`, pitch `P` and axial speed `w0`,
the rate in inverse seconds is

```text
U = max over cells of (max(|v_left|, |v_right|) + max(|w_bottom|, |w_top|))
rate = max(U/h + 4 nu/h², 20 w0/P)
```

The second rate bounds relaxation independently. The reported peak CFL is
the largest accepted `dt × rate` across stage inputs. Heun reserves 1% of
the requested CFL for acceleration and recomputes the predictor if its rate
exceeds the limit. Eight unsuccessful attempts return an unstable-flow error.
Rejected attempts add no work, impulse or physical time. The limited Euler
path has one stage. This check bounds flux and relaxation rates and gives
no stability guarantee for the high-order reconstruction.

The cosine fringe uses separate positions for the two velocities, half a cell
apart. Both reset and optional quadratic traction now use the stage input,
as advection and diffusion do. For pure relaxation with `x = rate × dt`,
Heun multiplies the deviation from equilibrium by `1 − x + x²/2`.
The old split update gave `(1 + (1 + x)⁻²)/2`, which has a quadratic
coefficient of 3/2 instead of 1/2. The [stage tests](../pkg/flow/cascade_stage_tests.blood)
check decay against the exponential, the face offsets, force under reversed
provisional flow, a rejected predictor and a corner where the old speed
estimate was 1 m/s but the outflow of a momentum volume reached 1.125 m/s.

## Matched runs

These runs use the 189 mm CAD section at design speed, contour wall, upwind
transport, zero explicit traction and 16 passages. They discard passages
1–8, then compare 9–12 and 13–16. The earlier solver is revision
`49869cb`. Its estimates of peak CFL omit the second stage.

| Solver | Cells per pitch | Steps | CL | CD | Between-point RMS (m/s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Earlier | 32 | 2,521 | 0.487095 | 0.160700 | 1.2645 |
| Earlier | 64 | 5,502 | 0.845357 | 0.134157 | 0.9487 |
| Earlier | 128 | 12,202 | 0.980291 | 0.096157 | 0.5804 |
| Corrected | 32 | 2,634 | 0.486983 | 0.160597 | 1.2645 |
| Corrected | 64 | 5,771 | 0.848077 | 0.134234 | 0.9492 |
| Corrected | 128 | 12,848 | 0.980374 | 0.096163 | 0.5805 |

| 128-cell change | Earlier CL | Earlier CD | Corrected CL | Corrected CD |
| --- | ---: | ---: | ---: | ---: |
| Mesh, from 64 | 13.76% | 39.52% | 13.49% | 39.59% |
| Half CFL | 0.00022% | 0.00023% | 0.00237% | 0.00073% |
| Half-cell shift | 3.72% | 1.98% | 3.73% | 1.99% |
| Marker spacing, 1.25 to 1 cell | 1.19% | 14.94% | 1.18% | 14.94% |
| Baseline drift | 0.122% | 0.030% | 0.109% | 0.029% |

Both versions also fail the shrinking drag increment and the normal velocity
check on the shifted grid. On the corrected 128-cell baseline, advection
removes 32.08 W/m, including 17.17 W/m around the blade. Viscosity removes
2.11 W/m. The numerical work and placement sensitivity warrant further
spatial resolution tests before interpreting the load physically.

```sh
blood test --release -k cascade
blood build bw.main --release -o ./target/bw
./target/bw cascade --study --set grid=64 --set pitches=16 --json
./target/bw cascade --study --set grid=128 --set pitches=16 --json
```

Both studies should exit 1. The [older results](cascade-results.csv) use
the earlier time integration. Keep all grids and sensitivity cases in a
study on one revision and use matching physical windows.
