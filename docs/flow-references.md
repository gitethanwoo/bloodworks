# Reference cases for laminar flow

Use one Newtonian fluid at constant density ρ and dynamic viscosity μ. Convert lengths from mm to m for the equations below. Use Pa for pressure, Pa·s for μ and m/s for velocity. Start from rest and check that the field settles before comparing it with a steady solution. Repeat on a finer grid at the same physical conditions and track conservation of mass separately.

## Reproduce the checks

```sh
blood test bw.flow --release
blood build bw.main --release -o ./target/bw
./target/bw flow channel --set nx=4 --set ny=24 --set gradient_pa_m=0.5 --field
./target/bw flow duct --set fluid=water --set width_mm=1 --set height_mm=1 --set length_mm=100 --set drop_pa=100 --set nx=65 --set ny=65 --json
./target/bw flow cavity --set fluid=water --set nx=48 --set ny=48 --field
```

The CLI presets approximate dry air (1.204 kg/m³, 1.81 × 10⁻⁵ Pa·s) and liquid water (998.2 kg/m³, 1.002 × 10⁻³ Pa·s) near 20 °C and one atmosphere. The kernel takes a `bw.flow.Fluid` for other constant properties. Both `PlaneStudy` and `DuctStudy` accept a row-major `blocked` mask of stationary solids. For a duct the mask extends the entire length. The CLI uses open rectangles. With `--field`, sample cell (x, y) at index `y * nx + x` starting in the lower left.

| Check | Observed difference | Regression limit |
| --- | --- | --- |
| Channel, 2 mm gap, air at +0.5 Pa/m and water at −1 Pa/m | Flow per span differed by 0.694% at 12 rows and 0.173% at 24 | Under 0.5% at 24 and less than half the coarse error |
| Square duct, 65 × 65 | Flow differed by about 0.091% | Under 0.1% on both flow and center speed |
| Circular mask, 96 × 96 | Flow within 3% of the pipe solution | Under 3% on flow and 2% on peak speed |
| Cavity at Re 100, 14 Ghia samples | Worst error fell from 0.994% to 0.677% of lid speed between 32² and 48² | Under 1% at 48² |
| Same cavity, three spectral targets | Worst error fell from 1.606% to 0.989% of lid speed | Under 1.2% at 48² and better than 32² |

These are specific test results. For a new geometry, refine the grid and compare the quantities that matter to the design. A small solver residual alone says little about the error due to cell size or boundary placement.

## Parallel plates

Set stationary no-slip walls at `y = 0` and `y = h`. Drive fully developed flow in the positive x direction with `G = (p_in − p_out)/L` in Pa/m. A periodic channel with uniform acceleration `a = G/ρ` gives the same velocity profile. Use just one drive.

| Quantity | Exact value |
| --- | --- |
| Axial velocity | `G y (h − y) / (2 μ)` |
| Transverse velocity | `0` |
| Peak and mean speed | `G h² / (8 μ)` and `G h² / (12 μ)` |
| Flow per unit span | `G h³ / (12 μ)` in m²/s |
| Wall shear magnitude | `G h / 2` in Pa |

For `h = 1 mm`, `G = 120 Pa/m` and `μ = 0.001 Pa·s`, expect 0.015 m/s at the center, 0.010 m/s on average and 0.060 Pa wall shear. Compare each row at its actual y coordinate. For N cell centers between walls, row j starts at zero and samples `y = (j + 0.5) h / N`. An even grid misses the peak.

See [Caltech, equations Bib8–Bib14](https://brennen.caltech.edu/fluidbook/basicfluiddynamics/Navierstokesexactsolutions/couetteflow.pdf) and [MIT 2.25, part b](https://ocw.mit.edu/courses/2-25-advanced-fluid-mechanics-fall-2013/1a114d602956fa0dd328155f9b45f93d_MIT2_25F13_Couet_and_Pois.pdf).

## Rectangular duct

Add two stationary side walls. Take the full width `w ≥ h`, aspect ratio `r = w/h`, and total volume flow `Q` in m³/s. For a straight, fully developed duct, [Mortensen, Okkels and Bruus, equations 10–11](https://arxiv.org/pdf/physics/0412015#page=2) give the following dimensionless mean and center speeds. Sum over positive odd n, with `t = n π r / 2`.

```
Q μ / (G w h³)     = [1 − 192/(π⁵ r) Σ tanh(t)/n⁵] / 12
u_max μ / (G h²)   = (4/π³) Σ (−1)^((n−1)/2) [1 − sech(t)]/n³
```

| w/h | Scaled mean | Scaled center |
| ---: | ---: | ---: |
| 1 | 0.035144253739 | 0.073671353281 |
| 2 | 0.057170419280 | 0.113871832127 |
| 4 | 0.070203239577 | 0.124518178594 |

These values use terms through n = 9999. Evaluate `sech(t) = 2 exp(−t) / (1 + exp(−2t))` to avoid overflow. The square gives a peak-to-mean ratio of 2.09626, consistent with 2.0962 in [Sharp et al., Table 10.2](https://web.stanford.edu/group/microfluidics/Publications/ElectrokineticFlows/Sharp%20Microfluidics%20Chapter%2010%20in%20CRC%20MEMS%20Handbook.pdf#page=11). Both duct and plate solutions exclude entrance and exit losses.

For a circular opening of radius R, compare total flow against `π G R⁴ / (8 μ)` and peak speed against `G R² / (4 μ)` from [MIT 2.25, part c](https://ocw.mit.edu/courses/2-25-advanced-fluid-mechanics-fall-2013/1a114d602956fa0dd328155f9b45f93d_MIT2_25F13_Couet_and_Pois.pdf). The mask approximates curves with steps. Its wetted perimeter counts cell edges. Use the true diameter for a round pipe's physical Reynolds number.

## Square cavity with a moving lid

Set `Re = ρ U L / μ = 100` for side L and lid speed U. Measure x rightward and y upward from the bottom left. Move the top wall rightward at U, with three stationary walls and no slip. Interpolate at the coordinates below. Compare signed velocities using absolute errors divided by U, including where a component passes through zero.

These selected pairs come from [Ghia, Ghia and Shin, Tables I–II](https://doi.org/10.1016/0021-9991%2882%2990058-4), also tabulated by [Sandia, SIERRA/Fuego Verification Manual, Table 22.1-1](https://www.osti.gov/servlets/purl/2547076#page=187). Each half of the table describes a separate profile.

| y/L | u/U at x/L = 0.5 | x/L | v/U at y/L = 0.5 |
| ---: | ---: | ---: | ---: |
| 0.1719 | −0.10150 | 0.0938 | +0.12317 |
| 0.2813 | −0.15662 | 0.1563 | +0.16077 |
| 0.4531 | −0.21090 | 0.2344 | +0.17527 |
| 0.5000 | −0.20581 | 0.5000 | +0.05454 |
| 0.6172 | −0.13641 | 0.8047 | −0.24533 |
| 0.7344 | +0.00332 | 0.8594 | −0.22445 |
| 0.8516 | +0.23151 | 0.9063 | −0.16914 |

For a second numerical check, [Botella and Peyret, Table 2](https://cats2d.com/documentation/botellapeyret98.pdf#page=4) used a leftward lid. Reflect their x coordinate and negate u, keeping v unchanged. On the same centerlines their spectral solution gives a minimum u/U of −0.2140424 at y/L ≈ 0.4581, a maximum v/U of +0.1795728 at x/L ≈ 0.2370 and a minimum v/U of −0.2538030 at x/L ≈ 0.8104.

Ghia’s sampled minimum v differs from the spectral minimum by about 0.0085 U. Assess grid convergence separately from agreement with the tabulated samples. The [automated comparison](../pkg/flow/reference_tests.blood) checks refinement against the spectral targets and uses bilinear interpolation for both sources.

## Numerical limits

The duct solver balances pressure and viscosity in each cell, with the wall half a cell from the nearest center. It reports the relative L2 residual of the discrete equations. Its Reynolds number uses mean velocity and hydraulic diameter.

The plane solver uses D2Q9 with BGK collision, halfway bounce-back and [Guo forcing](https://doi.org/10.1103/PhysRevE.65.046308). It measures the largest velocity change over 32 steps relative to the current peak speed. Two successive windows must meet the tolerance. With the default tolerance the 48² water cavity took 19,328 steps and the relative mass change was 2.1 × 10⁻¹². The reported Mach number uses lattice units. Physical gas compressibility needs a separate check. The pressure field has zero fluid mean and excludes the imposed linear drop in periodic channels.

For the plane, the Reynolds number uses the full height and the lid speed or empty-channel peak. With this time step, Re above roughly `6.75 × ny` needs more rows. Increase both grid dimensions in proportion to preserve the geometry. The CLI also declines Re above 2,000 as a conservative scope limit. Transition depends on the geometry and disturbances. These models do not cover turbulence, heat transfer, a free surface or two fluids sharing the domain.

## Future 3D fan validation

Use the [EAA FAN-01 data](https://doi.org/10.5281/zenodo.8418341) with the published rotor geometry and test rig. At 1,486 rpm and 1.4 m³/s, the measured pressure rise was 126.5 Pa and the efficiency was 53% ([Schoder and Czwielong, Table 2 and measurements](https://arxiv.org/pdf/2211.12014#page=3)). Prescribe speed and flow, then compare predicted pressure rise and velocity profiles against measurements withheld from the solver. Check sensitivity to grid, time step and tip clearance before evaluating noise against the separate acoustic measurements. This requires a rotating 3D model. The current benchmarks only verify the laminar solvers above.
