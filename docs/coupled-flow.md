# Damping and wall shear in the same cascade

**Keep the three-dimensional wall change on hold.** All the completed N128 comparisons still miss at least one spatial limit. Low filter power by itself is a poor guide to accuracy. At N64 the shared circulation filter with wall shear meets the two placement limits. Doubling resolution from N32 still changes its lift by 13.40% and drag by 57.71%.

Check the [work lost by region](cut-power.md) before interpreting the filter column. The separate viscous penalty also removes energy. Its contribution is excluded from the filter-only percentages below.

## Change one term at a time

Use the [same blade and open faces](cascade-open.md) with the same grouping, pressure recovery, projection, reset, speed limits and time window. Only the two operators below vary. They are options of a private [test harness](../pkg/flow/cut/momentum_tests.blood). Public solvers retain their original behaviour.

* **Filter.** Compare the [original normal filter](open-loss.md), the [affine correction](open-affine.md) and two [circulation filters](open-curl.md). `Curl` splits each opening between two loops even at the blade. `Counted` divides its mass among just the loops that reach it. `Off` remains a short negative control.
* **Viscosity.** `Graph` penalizes differences in neighbouring group velocities. `Wall` replaces that term with the [shear transfer](cascade-wall-shear.md) using the stationary wall and a reconstructed velocity gradient. It includes a residual penalty. Neither this penalty nor the circulation filter represents measured blade friction.

Apply the shear force before dividing by group area. Return the extra mass-adjoint acceleration directly to retained openings. Keep the equal and opposite wall impulse in the momentum balance. Omitting it or counting it twice breaks the integral axial check. At zero viscosity the two paths have identical stage velocities. The [coupling tests](../pkg/flow/cut/coupled_cases_tests.blood) check all of these properties and retain a shifted-corner failure.

## Matched loads

Run 16 passages at CFL 0.45. Use the final eight full-pressure impulses. Shifts are half a cell in the pitch direction. Grid differences use N/2 at the same phase. Each percentage uses the unshifted value at the current N as denominator. The limits are 2% in lift and 5% in drag. The last column gives the filter's share of drag for the unshifted case.

At N128, `Counted` with `Wall` gives the smallest filter share of these trials, 41.43% unshifted and 47.10% shifted. The last two four-passage blocks differ by just 0.021% or less in drag. Nevertheless the shift changes lift by 2.53% and drag by 7.91%. The N64 to N128 change in drag is 82.64%. The almost steady force at a fixed grid placement therefore hides large spatial errors.

| N | Filter | Viscosity | CL | CD | Grid ΔCL / ΔCD | Shift ΔCL / ΔCD | Filter share |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 64 | Normal | Graph | 1.1207 | 0.039777 | 13.07% / 48.09% | 3.61% / 15.08% | 84.1% |
| 64 | Normal | Wall | 1.1076 | 0.042111 | 12.38% / 42.44% | 3.61% / 13.80% | 78.7% |
| 64 | Affine | Graph | 1.1296 | 0.036101 | 15.03% / 66.57% | 1.98% / 7.57% | 83.9% |
| 64 | Affine | Wall | 1.1149 | 0.038411 | 14.31% / 59.30% | 1.89% / 6.67% | 78.1% |
| 64 | Counted | Graph | 1.2185 | 0.020843 | 14.02% / 71.14% | 2.08% / 1.04% | 89.9% |
| 64 | Counted | Wall | 1.2050 | 0.023355 | 13.40% / 57.71% | 1.91% / 1.85% | 79.1% |
| 128 | Normal | Graph | 1.2990 | 0.018026 | 13.73% / 120.66% | 4.81% / 10.82% | 79.2% |
| 128 | Normal | Wall | 1.2590 | 0.023481 | 12.03% / 79.34% | 4.71% / 8.21% | 58.8% |
| 128 | Affine | Graph | 1.2874 | 0.018104 | 12.26% / 99.41% | 3.68% / 17.46% | 78.9% |
| 128 | Affine | Wall | 1.2402 | 0.023473 | 10.10% / 63.64% | 3.41% / 13.08% | 58.9% |
| 128 | Counted | Graph | 1.3401 | 0.006856 | 9.07% / 204.02% | 2.57% / 17.19% | 78.0% |
| 128 | Counted | Wall | 1.2963 | 0.012787 | 7.05% / 82.64% | 2.53% / 7.91% | 41.4% |

The [loads and work](coupled-loads.csv) include both placements. [Individual checks](coupled-checks.csv) give each limit and result. [Six stopped runs](coupled-stops.csv) reached the unchanged speed guard with the unshared circulation filter. They have no force result. Do not rank a filter by counting only its surviving cases. There is no N128 result for that filter.

The [energy identity](open-loss.md#check-the-drag-against-two-endpoint-measurements) applies to all completed runs. Multiply CD by `drag_scale_w_m`. The result is the sum of columns `loss_w_m` (numerical filter), `visc_w_m` (viscous model), `excess_w_m` (reset relative to inflow), `storage_w_m` (change in the moving frame), `direction_w_m` (change of drag axis) and `other_w_m` (negative temporal, pressure and centred contributions). The last three terms are signed. The share is 100 times the first term divided by the sum. These terms depend on the resulting flow. Subtracting the filter term from CD cannot predict what the same blade would do without it.

## Time step and reproducibility

The paired runs above use the same coefficient 6 in the step denominator. `WallBounded` uses a [grid-specific upper bound](cascade-shear-ceiling.md) for the viscous rate alone. At a **fixed** time step it gives the same field as `Wall`. The bound does not guarantee stability of the advection, pressure and smoothing update. The half-CFL limit remains 1% on each force coefficient. Results belong only to the operator and mesh actually checked.

There are 58 completed cases and 6 stopped cases. The completed set includes 19 passing limits out of 100. The comparison uses forces and signed work from 928 full passage records.

Run `blood test --release -k "open coupling" pkg/flow`. In the [long trial](cascade-open.md#reproduction), replace the construction inside `row_at` with the following for the counted circulation and wall combination.

```blood
let m = open_motion(open_blade(s)?,goal,s.fluid.viscosity_pa_s/s.fluid.density_kg_m3,true,.Counted,.Wall)?
```

Choose `.Normal`, `.Affine`, `.Curl` or `.Counted` and `.Graph`, `.Wall` or `.WallBounded`. Keep the default group threshold of 0.5. Use one `row_at(n,phase,cfl,16)` call per case, allowing hours for the larger grids. For the six listed stops, use `assert (try row_at(n,phase,cfl,16)) is .Err(.Unstable)`. Never replace a stopped record with a shorter average.
