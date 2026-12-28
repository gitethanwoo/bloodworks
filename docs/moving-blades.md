# FAN-01 moving blade experiment

**The current pressure estimate is unreliable.** The CAD blade improves the predicted axial profile on one grid, but power, pressure and swirl respond differently to refinement and wall treatment. See the [independent review request](fan01-review.md) for the open questions and [the actuator baseline](fan01.md) for the measurements and older model.

The tables below predate the graded-grid corrections in the [2D cascade work](cascade.md). Radial transport and force spreading now use the same face volumes as the pressure gradient, and the centrifugal term balances the analytic pressure difference between neighboring cell centers. The 3D measurements have not been rerun. The new planar wall and transport algorithms are still under test.

## Reproduce the experiment

```sh
blood build bw.main --release -o ./target/bw
./target/bw fan01 --moving --params
for flow in true false
do
    ./target/bw fan01 --moving --set wall=following --set nt=64 --set nz=128 --set base=24 --set max_cells=48 --set measured_flow="$flow" --json
done
```

Use `measured_flow=true` for the pressure and shaft comparison at 1.40324 m³/s. Use the default 1.4 m³/s for the laser Doppler anemometry (LDA) comparison. The JSON includes both reference sets with their respective flow rates. Changing the flow also changes the pilot. Use `adapt=false` to freeze the graded mesh for sensitivity tests.

## Measurements and calculations

All loads in the first table use 1,486 rpm and 1.40324 m³/s. Each moving case uses six blade pitches, two forcing corrections per step and a maximum advance of 0.25 angular cells per step. The main comparison uses 64 cells per pitch, 128 axial cells, a nominal 24 spanwise bands, four gap bands and a radial budget of 48. The mesh columns give the actual number of radial bands after the pilot.

| Method | Bands | Static estimate (Pa) | Shaft power (W) |
| --- | ---: | ---: | ---: |
| Experiment | | 126.46 | 333.30 |
| Actuator, 64³, eight sweeps | | 164.43 | 378.36 |
| Moving blade, fixed grid | 35 | 7.71 | 281.95 |
| Moving blade, following grid | 35 | 14.78 | 305.61 |
| Surface slip | 37 | 57.30 | 390.98 |
| Paired surface slopes | 37 | 91.76 | 412.68 |

The following grid gives a pressure estimate 88.3% low and power 8.3% low. Under the same nominal resolution the paired surface estimate is much closer in pressure and much worse in power. Changing the boundary also changes the adaptive radial mesh. No wall treatment has demonstrated accuracy over the full set.

The following table gives errors across all 26 LDA radii at 1.4 m³/s and the individual readings at the outermost probe. All velocities are in m/s.

| Method | Axial RMSE | Swirl RMSE | Radial RMSE | Axial at 246 mm | Swirl at 246 mm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Experiment | | | | 3.57 | 8.43 |
| Actuator, 64³, eight sweeps | 2.484 | 2.223 | 0.518 | 7.40 | 3.62 |
| Fixed | 1.356 | 3.280 | 0.577 | 3.10 | 15.27 |
| Following | 1.116 | 2.586 | 0.297 | 2.96 | 13.36 |
| Slip | 1.188 | 2.846 | 0.487 | 5.04 | 15.59 |
| Paired | 1.921 | 3.045 | 0.652 | 2.63 | 14.96 |

### Isolate the mesh and time effects

Keep `wall=following`, `base=20`, `max_cells=32`, `gap=4`, `nt=64` and `nz=128` at 1.4 m³/s. The pressure and power in this table are sensitivity diagnostics at the LDA flow. The solver restarts from uniform axial speed after the pilot.

| Change | Bands | Steps after pilot | Static (Pa) | Shaft (W) | Axial / swirl / radial RMSE (m/s) |
| --- | ---: | ---: | ---: | ---: | --- |
| Grading only, adapt=false | 27 | 1991 | 15.20 | 306.31 | 1.162 / 2.686 / 0.360 |
| Adaptive | 31 | 2026 | 15.71 | 307.18 | 1.128 / 2.573 / 0.291 |
| Adaptive, advance=0.125 | 31 | 3072 | 21.16 | 307.10 | 1.192 / 2.529 / 0.289 |
| Adaptive, passages=12 | 31 | 3881 | 12.73 | 294.64 | 1.275 / 2.657 / 0.437 |

The changes from pilot-based splitting alone are modest. Changes to the wall treatment, angular and axial spacing, time step and averaging period can dominate them. The longer case spans the bulk travel time through the duct. Periodic recirculation, even with the downstream velocity reset, merits investigation.

## Algorithm and audit trail

1. **Geometry.** Adapted from Krömer, Junger, Becker, Kaltenbacher, Czwielong and Schoder, [EAA FAN-01 v0.1.1](https://doi.org/10.5281/zenodo.8418341) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [fixture](../app/bw/fan01_sections.blood) stores 20 cylindrical cuts of IGES surfaces 79013 and 79041, spaced 6.5 mm apart from 124 to 247.5 mm. Each side uses 32 cosine-spaced spline intervals. Evaluate the tensor cubic and bisect its span parameter to hit each radius. Clamp to the nearest available end where the surface misses the root by less than 0.92 mm or the tip by less than 0.011 mm. In local CAD millimetres the downstream coordinate is x + 45 and arc is r × (atan2(z, y) + 5π/6). The loft connects corresponding samples linearly in radius. The last and first points close the section. Root fillets and separate edge caps are omitted. Its integrated volume is 44,075.63 mm³ per blade.
2. **Domain and mesh.** One angularly periodic 40° pitch represents nine identical blades. The axial interval runs from −76 to 180 mm relative to the upstream hub face. The entire inner cylinder rotates. The outer wall is stationary. The real hub ends at 104.5 mm and the rig has a nozzle, diffuser and chamber. The [experimental documentation](https://zenodo.org/records/23943494) gives the coordinates. The graded mesh places a face at the tip and divides the 2.5 mm clearance into equal bands. With adaptation, the first two pitches provide an axial profile at 90 mm. A band is marked when its width times the local slope reaches half the peak score. Bisection respects the budget and a 2:1 bound on neighboring widths. This is one radial refinement and restart. Angular and axial spacing stay uniform.
3. **Transport.** Velocities are absolute in cylindrical coordinates, stored on positive faces. In the following grid the advecting tangential velocity is reduced by the local grid speed. Angular momentum is transported conservatively in radius. Radial donor fluxes and limited piecewise linear angular and axial fluxes add numerical diffusion. Newtonian stresses include cylindrical curvature and optional WALE eddy viscosity. The WALE length is the smaller of the cube root of cell volume and twice the band width, a heuristic on stretched cells. A local advection and diffusion rate limits the time step in addition to the blade advance setting.
4. **Blade coupling.** In `fixed` the three staggered volume fractions move across the mesh. In `following` the entire angular grid moves and the fractions stay fixed relative to it. Both relax each component toward the solid velocity in proportion to its occupied fraction. Section polygons are integrated over angular and axial rectangles with a radial Gauss rule, then translated by interpolating cached angular phases. The method uses ideas from [immersed boundary direct forcing](https://doi.org/10.1016/j.jcp.2005.03.017). The two experimental alternatives on the following grid apply local normal corrections at section edge markers with interpolation and transpose spreading. `slip` uses the surface slopes. `paired` blends opposing slopes toward the camber slope when separated by less than two interpolation cells and omits the closing edge. The latter needs matched points on the two skins. Both use a fraction-weighted correction for radial flow at the tip. Their RMS slip is the normal residual on the skins. The volume cases report all three components weighted by occupied dual volumes. Those residuals have different meanings.
5. **Pressure and flow.** Each correction is followed by a pressure projection. The two periodic transforms reduce the Poisson system to independent tridiagonal solves in radius. A uniform axial speed adjustment then restores the prescribed discharge without changing divergence. A cosine-weighted [fringe region](https://doi.org/10.1137/S1064827596310251) in the final 50 mm relaxes velocities toward uniform inflow. The controller pressure is −ρ L Σδw / Δt over the sampling interval. The reported static proxy subtracts ρ U² / 2 using uniform annulus speed U. Shaft power is angular speed times the torque from the impulses plus hub shear. For the main following-grid run, thrust divided by annulus area gives 69.41 Pa and the controller gives 68.87 Pa. The subsequent 54.08 Pa subtraction alone cannot account for the discrepancy with the rig. A discrete energy balance is still needed.
6. **Sampling.** Discard the first half of the run. Average the rest with time weights and report each final quarter separately. Six pitches span 26.92 ms. Use `--field` to include the angle and time means at cell centers, indexed by axial index + nz × radial index. These means include fictitious fluid inside the moving solid. Sampling linearly interpolates at the 90 mm plane and then in radius. Coarse stencils near the hub can overlap a trailing edge. Full azimuthal averaging, a short run and pitch periodicity differ from the long single-line traverse in the rig.

The calculation checks finite values and solver limits. Exit code 0 means it ran. Test coverage includes geometry volume and seam motion, a manufactured pressure field, conservation of angular and axial momentum, rigid rotation and viscous Couette torque. These tests do not validate fan efficiency, acoustics or the modeled rig.
