# A pressure-gradient check for the fitted cascade

**Exact discharge can coexist with an inaccurate wall pressure.** In this manufactured channel the discrete wall reaction balances the applied force to roughly 12 decimal places. Integrating wall pressure still misses 2.78% of that force on the finest grid tested.

Run `blood test --release -k "fitted gradient" --slowest 3`. The [tests](../pkg/flow/reference/gradient_tests.blood) use the [fitted solver](cascade-reference.md) on a square channel with straight [slip walls](cascade-slip.md) in x and periodic flow in z. The channel width and axial period both equal one blade pitch P = 0.13194689 m. The axial speed W = 9.45662 m/s and air properties match the cascade.

## Exact balance

Apply a constant acceleration W²/P in +x. The exact solution has velocity (0, W) and pressure ρW²x/P plus a constant. The pressure gradient cancels the acceleration. There is no axial drive, shear or energy loss. The net force of the walls on the fluid is (−ρPW², 0) per metre of span, or (−14.20685, 0) N/m.

The test starts from this velocity and maintains the acceleration at every Runge–Kutta stage. It projects the source once with zero additional discharge and adds the scaled response, including its pressure impulse, to each stage. The reaction includes the applied impulse at constrained wall edges. A separate test compares this superposition with applying the force directly before projection on a nonuniform flow.

## Results

Use full trace upwinding, initial CFL 0.5, molecular viscosity and no reset. Average from 0.035890534 to 0.071781068 s, matching passages 8–16 of the blade case. Each square has two triangles. Velocity error is the RMS vector error over the channel and the averaging interval. The pressure force is the signed x integral divided by ρPW², with exact value −1.

| Squares per side | Steps | RMS error (m/s) | Pressure force | Relative error | Upwind loss (W/m) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 330 | 0.48238 | −0.888900 | 11.11% | 4.6613 |
| 16 | 662 | 0.24109 | −0.944455 | 5.55% | 2.3289 |
| 32 | 1,324 | 0.12044 | −0.972233 | 2.78% | 1.1626 |

Peak relative discharge error stayed below 3 × 10⁻¹⁶. Across all three grids the normalized reaction error stayed below 1.2 × 10⁻¹² and the mean axial drive below 1.3 × 10⁻¹⁴ in units of W²/P. The test limits are 10⁻¹¹ for discharge and 10⁻¹⁰ for reaction and drive. Each doubling must reduce the three tabulated errors or losses to at most 60% of the preceding value, allowing 10⁻¹⁰ for roundoff. At 32 subdivisions they must also stay below 0.13 m/s, 3% and 1.25 W/m.

## Why pressure and reaction differ

The [wall integral](../pkg/flow/reference/loads.blood) takes periodic pressure from the adjacent triangle. For this linear field its exact cell average equals the pressure at the centroid, one third of a grid spacing inside the wall. A geometry-only test integrates both exact cell averages and exact wall values. With n squares per side, using the cell averages gives −1 + 2/(3n) instead of −1. At n = 32 this sampling choice alone gives 2.08 percentage points of error. The remaining 0.69 points come from the computed cell pressures.

The velocity test also challenges the projection. A discrete pressure difference acts along an edge normal, while a uniform acceleration can have a tangential component. Neither this straight-channel result nor its sampling correction establishes the order of convergence or the drag error on a curved blade.
