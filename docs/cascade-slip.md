# A tangential wall control for the fitted cascade

The [fitted solver](cascade-reference.md) normally fixes both velocity components at solid edge midpoints. The [Cartesian contour](cascade.md) at `cf=0` constrains normal flow and has no explicit tangential traction. To measure how sensitive the fitted result is to this difference, `wall=laplacian-slip` frees the tangential velocity. All geometry, molecular viscosity, transport settings, drive, pressure gauge and sampling positions stay fixed.

**This is a numerical sensitivity test.** The fitted mesh excludes the blade interior. The Cartesian solver transports and diffuses momentum through that region. Even with a free tangent the two discretizations impose different conditions.

## Reproduce a pair

```sh
blood build bw.main --release -o ./target/bw
blood test --release -k "fitted slip"
./target/bw fitted --set panels=32 --json > target/fixed.json
./target/bw fitted --set panels=32 --set wall=laplacian-slip --json > target/slip.json
./target/bw fitted --compare target/fixed.json target/slip.json --json
```

The default and `wall=no-slip` give the same report. In Blood, opt in with `FittedStudy.laplacian_slip = true`. The slip report includes `params.wall`, `result.slip` and an additional `normal_viscous_pa` on each wall edge. The solver and comparison commands report completed calculations without certifying convergence.

## What the control imposes

Let n point out of the fluid, t along the edge, and q denote velocity. Each edge keeps its tangential momentum and receives only a normal constraint impulse. The pressure projection and its unit axial drive response both project wall velocity onto t. The tangential degree of freedom contributes to the time-step bound, kinetic energy, dissipation and storage. It contributes zero normal flux, so the pressure matrix stays the same.

In the weak form of the vector Laplacian the natural boundary condition is

```text
n · q = 0                 at each wall edge midpoint
t · ∂ₙq = 0                natural tangential viscous flux
```

On a smooth impermeable wall the Newtonian tangential traction is μ(t · ∂ₙq + n · ∂ₜq). The second term contains the curvature through n · ∂ₜq = −q · ∂ₜn. It can be nonzero with slip. This control therefore does **not** impose zero physical shear stress on a curved blade.

- **Loads.** On the outward blade normal −n, pressure contributes p and the viscous term contributes −μ n · ∂ₙq. The latter uses the adjacent triangle's linear velocity gradient. `shear_pa` is the prescribed zero tangential flux. The [control volume](cascade-reference.md#an-independent-integration-between-the-stations) uses the corresponding vector flux μ∂zq at both stations. Its ordinary no-slip mode keeps the symmetric stress.
- **Reaction.** Only the normal component of the provisional momentum impulse is cancelled, including the uniform drive. This reaction uses periodic pressure. Add `control.blade_gradient_n_m` to its axial component before comparing it with the wall integral. The momentum residual uses the original periodic reaction.
- **Velocity.** `slip.normal_peak_m_s` is the maximum absolute normal speed at an edge midpoint over the sampled steps. `slip.tangent_rms_m_s` weights midpoint tangential speed by edge length and elapsed time. For the linear trace q(s) = q₀ + s d, −1 ≤ s ≤ 1, the mean square speed is |q₀|² + |d|²/3. `between_rms_m_s` still measures the normal component at both quarter points. Midpoint impermeability permits local normal leakage between midpoints.

## Analytical checks

The [unit channel](../pkg/flow/reference/channel_tests.blood) has a uniform solution with no drive or dissipation. A second solution has axial speed 1 + ½ cos(πx) exp(−π²νt) with ν = 0.25 m²/s. It conserves unit discharge, and the normal derivative of axial speed vanishes at x = 0 and 1. At 0.05 s the errors under refinement are

| Subdivisions | RMS speed error (m/s) | Maximum wall midpoint error (m/s) | Spurious mean drive (m/s²) |
| ---: | ---: | ---: | ---: |
| 8 | 0.0022154 | 0.0038274 | 0.0038486 |
| 16 | 0.0006388 | 0.0010219 | 0.0005715 |
| 32 | 0.0001726 | 0.0002644 | 0.0000785 |

The [curved-section checks](../pkg/flow/reference/slip_tests.blood) recover the projected tangent on every edge including the finite base, remove arbitrary normal pulses and verify the sign and magnitude of normal traction against an affine straining flow on an oblique edge. Both transport forms must conserve momentum and close the energy budget during a short transient solve.
