# Independent review request for the Bloodworks FAN-01 solver

Please independently audit the mathematics **and** the implementation of the moving-blade CFD solver in this Bloodworks checkout. I want to know if the code solves the equations we think it solves, and whether those equations and the experimental comparison are appropriate. Assume that the formulation, the benchmark mapping and this description may each be wrong. Start by deriving what should happen before looking at the reported answers.

Work locally. Keep the original implementation and data intact. You can write small independent tests or a diagnostic patch in isolation. Please do not tune coefficients, fit the measurements, install dependencies, push changes or contact anyone. If you cannot run Blood, do the source and dimensional audit and explicitly identify unexecuted tests. Please give me your findings before attempting a fix.

## First pass

1. Reconstruct the discrete control volumes, face locations, units, frame of reference and time update from the source. Write the axial momentum, angular momentum and kinetic energy balances for one pitch over one step. Check the radial factors, signs and boundary terms independently. For each balance, say which terms should cancel and which can add or remove energy.
2. Find the smallest decisive tests. Check a pressure gradient removed by projection, uniform throughflow, solid rotation with its radial pressure balance, and viscous annular Couette flow with known torque. Include nonuniform radii. Verify the discrete divergence and gradient are compatible under the actual volume weights. A low divergence alone cannot validate the momentum update.
3. Trace one blade crossing a cell and the periodic seam. Audit the CAD transform, handedness, rotation direction, wall velocities, displaced fluid, momentum exchange and shaft power. Compare a moving mask on a fixed grid with an angular grid following the same blade. Which quantities should agree under refinement? Quantify any unaccounted impulse, fictitious-fluid work, artificial drag or leakage.
4. Independently reconstruct what the rig measures. Determine if the flux controller, periodic pressure gradient, fringe forcing and kinetic head subtraction can predict ambient minus chamber pressure. Derive an independent momentum or work estimate and quantify the discrepancy. Check the LDA plane, sign conventions, sample interpolation and overlap with the swept solid.
5. Separate a code defect, an invalid mathematical assumption, a resolution or startup effect, and a mismatch with the experiment. Vary one factor at a time. Freeze the radial mesh for time-step and forcing comparisons. Account for the CFL limiter, which can make a requested step change ineffective.

## Where to look

Use the checkout containing `pkg/flow/passage.blood`. The original baseline is local commit `8e352f6`. A checkout of that commit alone lacks the moving solver. No SOLIDWORKS, VM or external CFD package is needed.

- `pkg/flow/passage.blood` controls stepping, impulse, flux, fringe and averaging. `transport.blood` advances staggered cylindrical velocities and stresses. `projection.blood` solves the periodic pressure correction.
- `pkg/flow/radial.blood`, `radial_wale.blood`, `blade.blood` and `surface.blood` cover pilot-driven radial refinement, viscosity, geometric masks and experimental slip treatments. Read the tests alongside them.
- `app/bw/moving.blood` builds the run and samples the wake. `fan01_sections.blood` holds the CAD cuts. `fan01_data.blood` contains the measured arrays. `fan01.blood` also runs the older blade-element and actuator model.
- Check the [original geometry and measurements](https://doi.org/10.5281/zenodo.8418341) and [corrected documentation](https://zenodo.org/records/23943494), particularly tables 1, 3 and 4 and appendix A. See [the baseline notes](fan01.md) for extraction details.

## Reproduce after deriving your expectations

Use an existing Blood toolchain. These commands run from the project root. Each run emits its radial mesh, time windows, pressure and torque, flow, divergence, slip and all 26 probes.

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood build bw.main --release -o ./target/bw-review
blood test bw.flow --release
./target/bw-review fan01 --moving --params
for wall in fixed following slip paired
do
  ./target/bw-review fan01 --moving --set wall="$wall" --set adapt=false --json
done
for flow in true false
do
  ./target/bw-review fan01 --moving --set wall=following --set nt=64 --set nz=128 --set base=24 --set max_cells=48 --set measured_flow="$flow" --json
done
```

The two no-slip cases are `fixed` and `following`. The mesh follows the rotor in the latter. Treat `slip` and `paired` as experimental sensitivity checks. For the old baseline use `fan01 --wake --cascade --set grid=64 --set limited=true --set sweeps=8` and the same flow switch. The old model computes loads from section polars, so its results are another prediction.

## Observations to explain

The rotor has nine blades, 1,486 rpm, radii 124 / 247.5 / 250 mm and a 2.5 mm clearance. The sector spans 40°. The simplified annulus has an extended hub and no nozzle, diffuser or pressure chamber. A short pilot can split radial bands before a clean restart. The default six pitches last 26.92 ms, with only the last three averaged.

- At **1.40324 m³/s** the rig gives **126.46 Pa and 333.30 W**. The old actuator approach gives 164.43 Pa and 378.36 W. The adaptive 64 × 128 following-grid case above gives about **14.78 Pa and 305.61 W**. The corresponding fixed-grid case gives **7.71 Pa and 281.95 W**. The coarse following-grid case even has negative estimated static rise while shaft power looks plausible.
- At **1.4 m³/s** the 26-point axial / swirl / radial RMSE changes from **2.484 / 2.223 / 0.518** to **1.116 / 2.586 / 0.297 m/s** for the 64 × 128 following grid. At radius 246 mm it predicts 2.96 m/s axial and 13.36 m/s swirl versus 3.57 and 8.43 measured. Better agreement on one quantity can coexist with a large error elsewhere.
- The current static proxy is minus density times periodic length times accumulated uniform axial correction divided by averaging time, less half density times squared bulk speed. Power is angular speed times integrated shaft torque. Check both definitions from first principles.
- For the following-grid pressure run, 10.276 N divided by 0.148044 m² gives 69.41 Pa. The controller gives 68.87 Pa before the 54.08 Pa subtraction. That leaves about 209 W of shaft power beyond flow times controller rise. Account for this difference with a discrete energy budget, including stored kinetic energy, velocity reset, physical and numerical dissipation, pressure projection and wall forcing. Do not assume it is all loss.

## What I need back

Lead with a verdict and confidence. Rank findings by likely impact on pressure, power and wake. For each, give the file and line, expected equation or invariant, observed discrepancy, units, a minimal reproduction and a falsifying test. Label hypotheses clearly. If you find a bug, give a failing regression test and the smallest candidate fix. If no bug is demonstrated, identify the most informative next experiment and the evidence needed to trust this solver. Tell me which predictions, if any, are usable for design.
