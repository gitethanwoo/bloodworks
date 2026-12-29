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

## Design-speed sensitivity

With 64 edges per skin (H64) and initial CFL 0.5, freeing the tangent reduces CD from 0.12930 to 0.02576. **The change in pressure loading accounts for 96.5% of that difference.** The slip result lies between the Cartesian values at N = 256 and 512. Refinement changes the sign of the gap.

These runs use the [189 mm section and design inlet](cascade-reference.md#same-physical-inputs), 16 passages and a mean over 0.035890534 to 0.071781068 s. Fitted cases use trace transport and full upwinding. The Cartesian run uses N = 256, contour, upwind, cf = 0 and CFL 0.35. The final two columns compare each slip solution with this Cartesian run at the same 65 pressure probes (offset 1.030835 mm) and 256 wake positions. The quarter-point speed is the RMS normal component of the fitted wall trace.

| H | CFL | No-slip CD | Slip CL | Slip CD | Quarter (m/s) | Cp RMS difference | Wake u / w RMS difference (m/s) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0.50 | 0.12124 | 0.80770 | 0.14892 | 2.19542 | 0.3730 | 3.181 / 1.477 |
| 32 | 0.50 | 0.14758 | 0.85672 | 0.06096 | 1.09740 | 0.1880 | 3.091 / 1.204 |
| 48 | 0.50 | 0.13710 | 1.19421 | 0.03234 | 0.75401 | 0.1467 | 2.479 / 1.059 |
| 64 | 0.50 | 0.12930 | 1.29449 | 0.02576 | 0.61792 | 0.1743 | 2.746 / 1.143 |
| 128 | 0.50 | 0.05241 | 1.36909 | 0.01508 | 0.45993 | 0.1894 | 3.134 / 1.277 |
| 32 | 0.25 | — | 0.86930 | 0.06028 | 1.10959 | 0.1820 | 3.050 / 1.195 |
| 48 | 0.25 | — | 1.19421 | 0.03234 | 0.75401 | 0.1467 | 2.479 / 1.059 |
| 64 | 0.25 | 0.11670 | 1.29449 | 0.02576 | 0.61792 | 0.1743 | 2.746 / 1.143 |
| 128 | 0.25 | 0.05621 | 1.36909 | 0.01508 | 0.45993 | 0.1894 | 3.134 / 1.277 |

### Where the load changes

At H64 and CFL 0.5 each case uses its own mixed-out velocity V computed from total wall force. Projecting each force component F onto the same axis within that case gives CD(F) = −2 V · F / (ρ c |V|³), with c the chord.

| Wall | Pressure CD | Viscous CD | Total CD | Upwind loss (W/m) | Viscous loss (W/m) |
| --- | ---: | ---: | ---: | ---: | ---: |
| No-slip | 0.1256653 | 0.0036382 | 0.1293036 | 63.16 | 6.10 |
| Laplacian slip | 0.0257631 | −0.0000008 | 0.0257624 | 17.09 | 0.58 |

The pressure contribution falls by 0.09990 out of the total CD decrease of 0.10354. Using the no-slip V for both pressure projections gives a similar decrease of 0.10005. Axial force increases by 8.006 N/m, of which 7.970 N/m comes from pressure.

The RMS Cp difference between the two fitted cases is 0.3142. Relative to Cartesian, the no-slip Cp and wake RMS differences are 0.2974 and (3.021, 1.255) m/s. These differences shrink with slip. Numerical upwinding still dissipates 29.7 times the molecular loss.

Adding the axial gradient correction of 0.28732 N/m to the slip reaction leaves traction minus reaction of (−0.0277, −0.0389) N/m in pitch and axial directions. On the same mixed-out axis the corrected reaction gives CD = 0.02433, 5.58% below the surface integral. The station control volume leaves a remainder of (−0.0254, 0.0093) N/m. The global momentum and energy residuals are below 10⁻¹¹ N/m and 10⁻¹¹ W/m.

### Screening

- **Mesh.** At both CFL settings, H48 to H64 changes slip CL by 7.75% and CD by 25.53% relative to H64. H48 drag is within 4.07% of Cartesian N = 256. At H64 drag is 23.57% lower and lift 14.93% higher than that same Cartesian result.
- **Time.** Halving the initial CFL changes slip CL and CD by 1.47% and 1.12% at H32, relative to CFL 0.5. At H48 and H64 both changes stay below 0.00001%. Accepted steps rise from 142,087 to 284,169 at H48 and from 200,202 to 400,400 at H64. The [no-slip H64 case](cascade-reference.md#mesh-window-and-time-step-sensitivity) has a 9.75% CD change. The H64 slip minus no-slip CD difference therefore moves from −0.10354 to −0.09094.
- **Window.** H64 slip early and late means at CFL 0.5 differ by 0.0032% in CL and 0.0152% in CD relative to the later window.
- **Wall.** At H64 and CFL 0.5 the slip midpoint normal speed peaks below 10⁻¹⁴ m/s and RMS tangential speed reaches 23.59 m/s. The quarter-point normal speed of 0.617918 m/s exceeds the [2% screening limit](cascade.md#when-to-trust-the-numerics) of 0.617878 m/s.

**H128 update.** The [four-run study](fitted-study.md#example-at-design-speed) fails mesh lift and drag, even though 25 checks pass. From H64 to H128, changes relative to H128 are 5.45% and 70.80%. Halving CFL increases the step count from 513,460 to 1,026,916 and changes both coefficients by less than 0.000003%. The H128 quarter-point normal speed meets the 2% screen. Agreement with the Cartesian 256 wake worsens relative to H64. See [drag decomposition](fitted-drag.md) for the limits of a pressure or energy comparison.

### Matching the finer Cartesian sampling

The N = 512 Cartesian case uses the same inlet, time window and settings as N = 256. Its 65 Cp probes lie 0.515418 mm from the skin. Repeating the CFL 0.5 H64 slip run with `probes=512` matches that offset and all 512 positions per station. Changing the sample count leaves the fitted step count and energy budget identical. The upstream pressure gauge shifts wall pressure uniformly by 0.08329 Pa to within 3 × 10⁻¹³ Pa. Lift and drag coefficients change by less than 10⁻¹⁵.

Cartesian N = 512 gives CL = 1.24425 and CD = 0.01648. The H64 slip coefficients are 4.04% and 56.35% higher, respectively. The matched Cp RMS difference is 0.1079 and the largest absolute Cp difference is 0.3638 at index 30. Wake RMS differences are 1.487 and 0.667 m/s. The sampling coordinates change between the two Cartesian grids, so the two sets of profile differences cannot establish convergence at fixed positions.

The wall condition materially affects this calculation. The mesh dependence, trace leakage and unresolved dissipation preclude a physical validation claim or a drag correction for the rotor.

### Reproduce the study

Use the [no-slip and Cartesian runs](cascade-reference.md#reproduce-the-comparison) for the baseline files. Dashes indicate omitted baseline runs.

```sh
for n in 16 32 48 64 128
do
    ./target/bw fitted --set panels="$n" --set wall=laplacian-slip --json > "target/slip-$n.json"
    ./target/bw fitted --compare "target/fit-$n.json" "target/slip-$n.json" --json
    ./target/bw fitted --compare "target/slip-$n.json" target/cart-256.json --json
done
for n in 32 48 64 128
do
    ./target/bw fitted --set panels="$n" --set wall=laplacian-slip --set cfl=0.25 --json > "target/slip-$n-half.json"
    ./target/bw fitted --compare "target/slip-$n.json" "target/slip-$n-half.json" --json
    ./target/bw fitted --compare "target/slip-$n-half.json" target/cart-256.json --json
done
./target/bw fitted --compare target/slip-48.json target/slip-64.json --json
./target/bw fitted --compare target/slip-48-half.json target/slip-64-half.json --json
./target/bw fitted --compare target/fit-64-half.json target/slip-64-half.json --json
./target/bw cascade --set grid=512 --set pitches=16 --field --json > target/cart-512.json
./target/bw fitted --set panels=64 --set probes=512 --set wall=laplacian-slip --json > target/slip-64-p512.json
./target/bw fitted --compare target/slip-64-p512.json target/cart-512.json --json
```
