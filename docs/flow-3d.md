# Three-dimensional flow

## Subgrid turbulence

The [WALE closure](../pkg/flow/turbulence.blood) estimates the extra kinematic viscosity due to motion below the cell size. Set `cw=0` to turn it off. For a first sensitivity study, compare that run with `cw=0.325`, the [OpenFOAM default](https://cpp.openfoam.org/v13/classFoam_1_1LESModels_1_1WALE.html). This coefficient is independent of the fan measurements.

At each step, form the cell-centred velocity gradient G from opposing normal faces and centred differences of tangential velocities. Reflect tangential velocity across no-slip walls and wrap the axial direction. For cubic cells of width Δ in metres, [Nicoud and Ducros (1999)](https://doi.org/10.1023/A:1009995426001) give the model in terms of the symmetric strain S and the traceless symmetric part D of the matrix square of G.

```
S = (G + Gᵀ) / 2
D = (G² + (G²)ᵀ) / 2 − I tr(G²) / 3
A = sum(Sij²)      B = sum(Dij²)
νt = (cw Δ)² B^(3/2) / (A^(5/2) + B^(5/4))    [m²/s]
```

At rest, set νt to zero. In simple shear G² vanishes. Rigid rotation can produce positive νt but the modelled stress still vanishes because S is zero. The [tests](../pkg/flow/turbulence_tests.blood) cover those limits, planar strain, cubic decay near a smooth wall, a prescribed gradient across the periodic seam and masked walls. Run `blood test bw.flow -k WALE --release`.

These checks verify the closure algebra and sampling. A positive νt alone cannot establish that the mesh resolves turbulent eddies. Compare grid sizes, time steps and the effect of switching WALE off. Numerical diffusion can dominate on coarse grids. Wall stress and tip leakage require adequate local resolution.

### Future turbulent duct benchmark

Bloodworks has yet to reproduce [Pirozzoli et al., Table 1, case A](https://arxiv.org/pdf/1707.03638#page=4). Impose constant bulk speed U in a square duct of side D and periodic length 3πD, with UD/ν = 4,410. Start from a perturbed three-dimensional flow, check that fluctuations persist and discard the initial transient. Compare the time-averaged driving pressure gradient g against the published skin-friction coefficient Dg/(2ρU²) = 0.00938 and friction Reynolds number 151 based on half the duct width. Report averaging duration and variation across time blocks.

## Set up a flow

Use `bw.flow.solve_volume` for a transient, single-fluid study at constant density. In a package that depends on `bw.flow`, this function starts water at rest in a square duct with a pressure drop of 5 Pa per metre modelled as a uniform body force.

```blood
fn water_channel() -> bw.flow.VolumeResult fails { bw.flow.Error } {
    let fluid = bw.flow.water()
    let acceleration = 5.0 / fluid.density_kg_m3
    bw.flow.solve_volume(bw.flow.VolumeStudy {
        fluid, nx: 16, ny: 16, nz: 8, cell_mm: 0.5, dt_s: 0.001, steps: 200
        az_m_s2: Vec.filled(16*16*8, acceleration)
    })?
}
```

- Cells are cubic and indexed by `x + nx * (y + ny * z)`. The x and y side walls have no slip. The z direction wraps. Supply a boolean `blocked` vector with true for stationary solids. Empty means all cells are fluid. The maximum allocation is 1,048,576 cells before masking.
- Accelerations in m/s² are cell-centred. Empty arrays give zero. For imposed flow, specify `bulk_m_s` and let the solver compute the balancing gradient. The signed bulk velocity is averaged over fluid volume. An annular duct with constant open area A therefore carries Q = A × bulk. For variable area, check the flux across each section.
- The pressure p in Pa excludes the linear drop. `gradient_pa_m` is the signed controller contribution, positive for a pressure decrease in +z. Imposed body forces are separate. In the water example the explicit acceleration supplies the entire drive, so the controller reports zero.
- Results include final cell averages and velocity means over the last half of the steps. A fixed number of steps advances a transient. `residual` measures the pressure solve. Inspect `steady_change`, the maximum change in face speed divided by peak face speed, or compare time averages over longer windows. Pressure tolerance alone says nothing about stationarity.

## Time stepping

[The solver](../pkg/flow/volume.blood) stores a velocity on each open face. It adds advected momentum, full symmetric viscous stresses and body forces explicitly. The default donor-cell scheme is diffusive. Set `limited=true` for a minmod-limited Lax–Wendroff correction. Reduce the time step until the largest sum of directional Courant numbers plus `12 (ν + max νt) Δt / Δ²` is at most 1 (0.5 with limited transport). Also allow at least eight steps per blade passage. The solver refuses unsafe time steps or incomplete pressure projections.

A conjugate gradient solve projects the provisional velocities to a divergence-free field. It uses the previous pressure as its starting guess and checks the true residual of the six-neighbour Laplacian before accepting a step. For prescribed bulk velocity, the solver projects a unit axial drive once, then adds enough of that solenoidal field each step to hit the flow constraint. This preserves continuity around obstructions. A blocked path cannot sustain a specified throughflow.

[Volume tests](../pkg/flow/volume_tests.blood) check hydrostatic balance, an analytical square duct, a known actuator pressure jump, continuity through an offset throat, transport of swirl, propagation of a travelling wave in both directions and solver refusals. These verify discrete mechanics. The [FAN-01 comparison](fan01.md) separately measures disagreement with a real fan.

## From blade sections to a wake

1. Build a `RotorStudy` with a fluid, positive rpm and flow in m³/s. Use **radii** for hub, tip and casing in mm. Supply increasing `BladeStation` radii with chord in mm and pitch in degrees from the rotation plane. The optional axial velocity profile is scaled to preserve total flow. Use `solve_rotor` for the annular forces, shaft torque in N·mm and an estimate of total-to-static pressure.
2. The [blade calculation](../pkg/flow/rotor.blood) finds the swirl change that balances blade torque against angular momentum transport in each annulus. Lift and drag use the mean relative velocity through the rotor. Shaft power equals torque times angular speed. Subtract profile drag power, divide by Q, then subtract the flow-weighted exit kinetic head, including swirl. Efficiency is Q times this rise divided by positive shaft power. The unloaded tip annulus carries bulk flow. No bearing or drive losses are added.
3. Build a `DiskStudy` with an even axial layer count. `disk_volume` returns the imposed loads and mask for `solve_volume`. The [mapping](../pkg/flow/actuator.blood) weights each radial strip across nearby cells and two central layers, accounting for missing tangential faces at walls. For blade count B the moving angular load is `(2/3) (1 + cos(B(θ − Ωt)))²`. This integrates to one angular mean. Fourfold grid symmetry cancels the two harmonics for odd B. For even B, check instantaneous ripple as the footprint crosses cells. `rotating=false` uses a uniform angular load.
4. Call `solve_disk(study, sweeps)` with 1 for one-way forcing. Larger counts feed the mean axial velocity at the disk back into the blade calculation. Each sweep rescales the gathered profile to the prescribed annular flow, relaxes halfway toward the new profile and restarts a fresh transient. Inspect `profile_error`, the largest relative mismatch before relaxation, normalized by the bulk speed. This coupling assumes no inlet swirl and forward flow through every strip. The strip model closes its own swirl balance.

`bw.flow` has no dependency on the CLI or the benchmark. See [the actuator tests](../pkg/flow/disk_tests.blood) for a different rotor and [the benchmark inputs](../app/bw/fan01_data.blood) for a second example. The hub is stationary in this representation. The casing and hub extend the length of the domain. The simulation prescribes distributed forces, so it cannot resolve blade boundary layers, tip leakage vortices, the diffuser, or radiated noise.
