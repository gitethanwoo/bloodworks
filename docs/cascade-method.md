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

## A spatial advection check

`--set transport=dissipative` selects a two-stage alternative to the default
`upwind`. In Blood set `CascadeStudy.dissipative` to true and leave `limited`
false. The alternative prevents the **spatial advection operator** from
adding kinetic energy on a periodic divergence-free field. It retains the
same uniform-speed flux in either direction. Individual faces can still
return energy. The time integration, drive, reset, wall and viscous work
remain separate terms in the measured balance.

Consider the face between samples `qᵢ` and `qᵢ₊₁`. Let `a, b, c` be the three
forward differences centred on that face and its two neighbours, with
`b = qᵢ₊₁ − qᵢ`. Let `L, U, R` be the corresponding signed carrier speeds.
The momentum flux is

```text
F = U (qᵢ + qᵢ₊₁)/2
  + ((L+U) a − (U+R) c)/24
  + ((|U|+|R|) (c−b) − (|L|+|U|) (b−a))/24
```

The contribution to spatial energy loss is `−b F` times `dt/h`. The centred
term vanishes when summed across both axes because the carrier is
divergence-free. The `a b` and `b c` terms of the second line cancel between
adjacent faces. Shifting the first difference of the last line by one face
leaves a sum of `(|L|+|U|) (b−a)²/24` on each periodic line. With constant
positive speed, the last two lines reduce to `−U (b−a)/6`. Negative speed
gives the corresponding downstream stencil.

The [regression](../pkg/flow/cascade_dissipation_tests.blood) forms a discrete
curl of `cos(x+z) + cos(x) − cos(2x+z)/4` plus uniform flow `(1.25, 2.5)`
on a 128 × 256 periodic grid of pitch 2π. The original variable-speed flux
adds energy even though both carrier components are positive. The alternative
matches an independent sum of squared differences for forward, reversed
and mixed-sign carriers. Both methods meet the same moving-vortex accuracy
and momentum tests.

```sh
./target/bw cascade --study --set grid=128 --set pitches=16 --set transport=dissipative --json
```

On the same 16-passage windows this command also exits 1.

| Transport | 128-cell CL | CD | Mesh CL | Mesh CD | Shift CL | Spacing CD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Upwind | 0.980374 | 0.096163 | 13.49% | 39.59% | 3.73% | 14.94% |
| Dissipative | 0.980011 | 0.101567 | 12.01% | 39.59% | 4.21% | 12.03% |

The alternative's half-CFL changes are 0.0141% in lift and 0.0047% in drag.
Its mesh, shrinking drag increment, shifted lift, shifted between-point
normal velocity and spacing drag checks still fail. Nonnegative advection
loss alone does not establish more accurate forces.

## Sensitivity to the nose

One diagnostic run kept the corrected upwind method, the same contour,
panel count and trailing-edge treatment. It moved the nearest panel
boundary to the nominal nose and redistributed the other boundaries at
equal intervals on each skin. At 128 cells the nose originally lay 51.5625
panels along the 102 skin panels, so the diagnostic assigned 52 panels to
the first skin and 50 to the second. The periodic translation stayed fixed.

The 16-passage lift and drag changed to 1.031815 and 0.064045. The shifted
lift sensitivity fell to 1.63% and between-point RMS fell from 0.5805 to
0.4177 m/s on the unshifted grid. The 64-to-128 drag change rose to 72.43%
and spacing still changed drag by 8.38%. This large effect at fixed panel
count is a reason to resolve the nose in future comparisons. The diagnostic
placement was discarded. Neither these trials nor the energy identity
validate a physical wall model.
