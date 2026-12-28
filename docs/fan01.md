# FAN-01 experimental comparison

This page describes the blade-element and Cartesian actuator baseline. The separate [moving CAD blade comparison](moving-blades.md) uses `fan01 --moving` and measures the fluid reaction directly.

Bloodworks uses the geometry, flow rate and rotational speed of a nine-blade fan. Measured pressure, power and velocities enter only the comparison. No coefficient was fitted to those measurements. The design pressure of 150 Pa is a target in the paper and is never used as a measurement.

## Reproduce

From the Bloodworks root, use the project compiler. The data needed for these runs are [in the repository](../app/bw/fan01_data.blood). The command requires no network access.

```sh
blood build bw.main --release -o ./target/bw
blood test bw.flow --release
blood test -k FAN-01 --release
./target/bw fan01 --json
./target/bw fan01 --cascade --json
./target/bw fan01 --wake --cascade --set grid=64 --set limited=true --set sweeps=8 --set measured_flow=true --json
./target/bw fan01 --wake --cascade --set grid=64 --set limited=true --set sweeps=8 --json
```

Read `design` for the fast strip calculation nearest 1.4 m³/s, `curve` for the complete set of 20 operating points, and `wake.rotor_static_pa`, `wake.rotor_power_w` and `wake.rotor_efficiency` for the result after the requested coupling sweeps. Use `--set measured_flow=true` for the pressure and power comparison. For velocities, use the default nominal 1.4 m³/s of the LDA experiment. Compare `wake.probes` at matching radii. Errors are unweighted root mean squares, so each recorded location has the same influence, including the closely spaced near-wall probes.

`--params` lists wake settings. `--field` includes the solid mask, latter-half velocity means and final periodic pressure in JSON. Index cells as `x + grid * (y + grid * z)`, with positive z downstream. Keep this flag off for compact results. Exit status 0 means the calculation ran. There is no acceptance threshold on agreement with the experiment.

## How to interpret the results

- The [blade model](flow-3d.md) supplies torque, pressure and power. It approximates the experimental ambient-minus-chamber rise with the rotor exit static pressure relative to the inlet total pressure. No chamber, diffuser, motor or bearing model is present. The periodic duct's balancing gradient is a diagnostic, **never** the experimental pressure rise.
- The uncorrected model uses an isolated NACA 4510 section. `--cascade` adds interference from neighbouring blades and a thickness correction. On the 20 measured flow rates, pressure RMSE changes from 54.92 to 49.45 Pa and shaft-power RMSE from 101.63 to 88.09 W. At the lowest 11 flow rates at least one strip goes outside the angle range of the section data. The comparison keeps these errors. Neither variant predicts stall reliably. In particular, at 2.079 m³/s the cascade model predicts a pressure drop while the rig still shows a rise.
- With `--wake`, momentum enters the 3D grid through smooth rotating forces. One sweep uses uniform throughflow. With further sweeps the computed radial distribution of axial speed changes the strip loads. The pressure and power remain blade estimates. Velocities are sampled from the 3D calculation.
- The Cartesian duct is 500 mm across and 500 mm long, periodic in the axial direction. It has a stationary, full-length 248 mm hub and an outer wall at 250 mm radius. The experiment has a 104.5 mm hub and a short duct with nozzle and diffuser. We collapse the blades onto an approximate midplane 52 mm behind the upstream hub face. The experimental pressure-side probe plane is at 90 mm from that face, so the solver samples 38 mm downstream of the disk. It interpolates along the axis and averages circumferentially with a radial triangular weight of one cell on either side. The experiment used a single traverse and a much longer time average.
- At 1,486 rpm the blade passage frequency is 222.9 Hz. Four passages take 17.95 ms. Each transient starts at uniform axial speed. Average the last two passages to limit startup bias and stop before a full bulk transit of the periodic domain. Compare six passages for sensitivity. This short run cannot establish statistically developed turbulence.
- `limited=true` uses the lower-diffusion scheme. WALE is on at `cw=0.325`. The pressure projection must meet a relative residual of 1e-5. For a grid of N³, each passage uses N time steps times `substeps`. The solver refuses steps outside its stability bounds. Refining this grid changes both the staircase wall and the width of the two-layer force distribution.

## Performance curve at 1.40324 m³/s

| Result at 1,486 rpm | Rise (Pa) | Shaft (W) | Total-to-static efficiency |
| --- | ---: | ---: | ---: |
| Measured | 126.46 | 333.30 | 53.24% |
| Isolated sections | 178.62 | 408.02 | 61.43% |
| With interference and blockage | 168.26 | 382.14 | 61.79% |
| Same, eight sweeps, 32³ | 166.42 | 380.17 | 61.43% |
| Same, eight sweeps, 48³ | 165.95 | 380.14 | 61.26% |
| Same, eight sweeps, 64³ | 164.43 | 378.36 | 60.98% |

The eight-sweep rows use limited transport, four passages and WALE. At 64³, the strip-to-disk profile mismatch is 0.30%. One of the 24 strips lies beyond the section polar's angle range. Pressure is 30.0% high, power 13.5% high and efficiency 7.74 percentage points high. These errors are much larger than the remaining profile mismatch.

## Sensitivity of the wake at 1.4 m³/s

The following runs use the cascade option, rotating load, four sweeps, four passages, WALE, limited transport and one time substep unless the row specifies a change. The last column is the axial velocity disagreement between the strip model and the 3D disk, normalized by bulk speed.

| Grid and change | Axial RMSE (m/s) | Swirl RMSE (m/s) | Radial RMSE (m/s) | Profile mismatch |
| --- | ---: | ---: | ---: | ---: |
| 32³ | 2.304 | 2.380 | 0.417 | 0.49% |
| 48³ | 2.749 | 2.411 | 0.592 | 1.24% |
| 64³ | 2.488 | 2.221 | 0.520 | 2.68% |
| 48³, half time step | 2.748 | 2.411 | 0.592 | 1.24% |
| 48³, six passages | 2.632 | 2.378 | 0.589 | 1.12% |
| 48³, WALE off | 2.754 | 2.408 | 0.593 | 1.25% |
| 48³, donor-cell transport | 2.823 | 2.381 | 0.587 | 1.29% |
| 48³, uniform angular load | 2.772 | 2.381 | 0.593 | 1.51% |
| 48³, one sweep | 2.626 | 2.407 | 0.582 | 13.91% |
| 48³, eight sweeps | 2.746 | 2.412 | 0.592 | 0.10% |
| 64³, eight sweeps | 2.484 | 2.223 | 0.518 | 0.32% |

The errors do not decrease consistently with grid refinement. The smaller mismatch after eight sweeps establishes better internal consistency, without establishing better experimental accuracy. The small change when disabling WALE is a reason to investigate numerical diffusion and turbulence resolution.

At 246 mm radius the measured axial speed is 3.57 m/s. Eight sweeps on 64³ give 7.40 m/s. The circumferential speed is 8.43 m/s in the experiment and 3.62 m/s in the same simulation. Two strips extrapolate at the nominal LDA flow. The casing region needs particular attention.

The 96³ limited-transport run hit the stability guard at the default time step. For a separate one-way refinement study, run the following three cases with half time steps. Their axial / swirl RMSE pairs in m/s were 2.63 / 2.41, 2.38 / 2.23 and 2.48 / 2.16. Even the finest 5.21 mm cells exceed the 2.5 mm physical clearance. Resolving this requires local refinement, blade and hub boundary motion and the actual rig geometry. These are screening results, unsuitable for sizing the motor or predicting sound levels.

```sh
for n in 48 64 96
do
    ./target/bw fan01 --wake --cascade --set grid="$n" --set limited=true --set substeps=2
done
```

## Data sources and transformations

The derived geometry and measurement arrays adapt [FAN-01 v0.1.1](https://doi.org/10.5281/zenodo.8418341) by F. Krömer, C. Junger, S. Becker, M. Kaltenbacher, F. Czwielong and S. Schoder under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [Zenger et al., SAE 2016-01-1805](https://doi.org/10.4271/2016-01-1805) and [Schoder and Czwielong, Table 2](https://arxiv.org/pdf/2211.12014#page=3). For corrected units and probe locations see the [v6 documentation](https://zenodo.org/records/23943494), tables 1, 3 and 4 and appendix A. The three original archives were checked against their repository checksums. No vendor scripts are needed.

1. In `cad_model.zip`, read the two type-128 cubic B-spline surfaces with IGES directory IDs 79013 and 79041 from `cad_model.igs`. Their local shaft axis is x. Cut at the 24 radii `124 + (i + 0.5) × 123.5 / 24` mm, starting at i = 0. For each of the two u endpoints, evaluate the corresponding spanwise cubic with de Boor's algorithm and bisect v to match √(y² + z²) to the requested radius. Unwrap to (x, r atan2(z,y)). Average the two leading endpoints and the two trailing endpoints, reversing u for the second surface. Store the distance between these midpoints and its angle from tangential. This is the actual cut-back chord between surface boundaries. The nominal hub and tip chords in the paper are longer than the innermost and outermost sampled sections.
2. In `characteristic.zip`, read the 20 triples in `characteristic_n1ug.h5`, preserving their order. The legacy field `P_shaft_in_Nm` actually contains watts. In v6 the name is `P_shaft_in_W`. Compute efficiency as Q times pressure rise divided by shaft power. Compare at the recorded flow, including the small offset from the nominal design value.
3. In `lda_data.zip`, use `time_averaged/n1ug_1_4_time_averaged_pressure_side.h5`, with 26 entries each from `radius_norm`, `ux_mean_in_m_per_s`, `uphi_mean_in_m_per_s` and `ur_mean_in_m_per_s`. Multiply radius by 250 mm. The recorded axial, swirl and radial velocities are signed. No measured velocity or turbulence intensity sets a boundary condition.
4. For the section polar, use approximate values from [Team Sturm, Figure 6](https://xtra2upv.com/informes/catalogo/technical_report_pepe.pdf#page=10), a separate XFLR5 calculation at Re 140,000. Drag follows the [QPROP low-Re exponent](https://web.mit.edu/drela/Public/web/qprop/qprop_doc.txt) of −0.5. The section values are computational estimates. Extrapolation outside −2° to 12° is flagged on the strips.
5. The optional interference model interpolates the curves in [Liu et al., Figure 1](https://kqdlxxb.xml-journal.net/cn/article/pdf/preview/10.7638/kqdlxxb-2025.0025.pdf#page=5) using pitch from the rotation plane and blade spacing divided by chord. The tabulation is a visual approximation and approaches isolated lift at large spacing. The thickness correction uses [Carolus and Starzmann, equations 22–23](https://torroja.dmt.upm.es/congresos/asme_2011/data/pdfs/trk-9/GT2011-45243.pdf#page=6). Both models are uncertain. Neither directly models tip vortices, separation or rig losses.
