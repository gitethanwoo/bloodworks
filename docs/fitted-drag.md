# Where the fitted drag changes

At the 189 mm section, **pressure loading accounts for most of the 0.07690 drop in no-slip CD from H64 to H128**. A second force estimate gives almost the same drop. In the energy balance the largest change is 0.05192 less numerical loss at interior edges, in CD units. Changing only the initial edge tangents alters H32 drag by 0.01359 over the same window. See the [paired histories on H64 and H128](fitted-history.md) for the larger meshes.

Two stationary shear controls expose an error in the transport discretization. Even an exactly continuous linear shear can acquire transverse advection on skew triangles. On the actual graded blade mesh, shear confined far from a motionless blade induces a pressure force, predominantly from upwinding. Both errors decrease with refinement in these controls. Neither control gives the error in a running cascade.

## Reproduce

Run `blood test --release -k 'fitted drag'`. The tests use the existing solver and small fixtures. All parameters and [study checks](fitted-study.md) remain unchanged.

For the archive arithmetic below, use the [16-passage fitted reports](cascade-reference.md#reproduce-the-comparison) at H64 and H128, both CFL 0.5 and 0.25, with 256 probes, trace transport and full upwinding. The [Laplacian slip control](cascade-slip.md) uses `--set wall=laplacian-slip`. The archive tables use the last eight passages in the translating frame. The equations use SI units. Multiply lengths from JSON in millimetres by 0.001.

## Two ways to read the drag change

Let (U,w) be the inlet pitch and axial speeds in `result.field`, P the pitch, c the chord, ρ the density and (X,Z) the forces **on the fluid** in `result.mean`, per metre of span. The mixed-out definition uses

```text
m = ρ w P                         u = U + X/(2m)
B = ρ c (u² + w²)^(3/2) / 2       CD = −(u X + w Z)/B
```

Let r be the reported reaction plus (0,G Aᵦ), where G is `field.gradient_pa_m` and Aᵦ the polygon area. Compute Aᵦ = Σ zᵢ nᵢ,z with nᵢ the outward normal **from the blade** times edge length. This restores the same pressure gradient as the surface integral. Recompute u and B with rₓ when forming the reaction CD.

The [energy report](../pkg/flow/reference/energy.blood) gives drive D, reset R, signed time correction T, storage S, viscous loss V and upwind loss J in W/m. Inserting S = D + R + T − J − V gives

```text
B CD = J + V − T + S + (−R − U rₓ) − X²/(2m)
       + (−D − w r_z) + U(rₓ − X) + w(r_z − Z)
```

The turning term uses the square of **mean** X. Write Dcut = −2P²Gw for work against the prescribed discharge. Then −D − w r_z = (Dcut − D) + (−Dcut − w r_z). The first difference compares cut work to edge work. The second measures the axial drive and reaction imbalance. The final two terms of the identity reconcile traction with reaction. S and R are total kinetic storage and reset work. Separating storage and reset relative to inlet motion would require the corresponding momentum endpoints and reset impulses, absent in these archives.

Each entry is **1000 × (H128 − H64)** after normalizing each term by its own B. The combined storage column uses S − R − U rₓ − X²/(2m). The last column adds the drive and traction corrections.

| Wall and CFL | CD | Reaction CD | Jump | Viscous | −Time | Storage, reset and turning | Drive and traction |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| No-slip, 0.5 | −76.897 | −77.041 | −51.924 | +0.770 | −7.53e−6 | −25.382 | −0.362 |
| No-slip, 0.25 | −60.484 | −60.573 | −48.114 | +0.829 | −8.74e−7 | −12.989 | −0.210 |
| Slip, 0.5 | −10.679 | −10.284 | −10.612 | +0.011 | −1.05e−14 | +1.285 | −1.363 |
| Slip, 0.25 | −10.679 | −10.284 | −10.612 | +0.011 | −1.31e−15 | +1.285 | −1.363 |

The energy identity reconstructs CD to better than 10⁻¹⁰. Changing CFL changes the flow record even though the explicit quadratic time remainder is tiny. The drop in J/B is 67.5% of the drag drop for no-slip, 79.5% at half CFL and 99.4% for slip at either CFL. These ratios compare different trajectories. They cannot predict the effect of changing the upwind fraction.

### Pair the pressure panels before integrating

Use a = −(u,w)/B and the force F = (X,Z). With bars for arithmetic means and Δ for fine minus coarse, ΔCD = ā · ΔF + Δa · F̄. Two consecutive H128 panels share the endpoints of each H64 panel, including the finite base. Their length-weighted normals sum to n. Using the stored midpoint pressures,

```text
ΔF_pressure = Σ [ ((p₁+p₂)/2 − p_coarse) n + (p₁−p₂)(n₁−n₂)/2 ]
```

| Change × 1000 | Pair mean pressure | Pressure variation within pair | Viscous force | Axis and normalization |
| --- | ---: | ---: | ---: | ---: |
| No-slip, CFL 0.5 | −80.158 | −0.008 | +1.085 | +2.184 |
| No-slip, CFL 0.25 | −62.388 | −0.012 | +0.624 | +1.292 |
| Slip, both CFLs | −8.626 | +0.079 | −0.020 | −2.112 |

With the upstream pressure gauge, the two skins and base contribute −93.19, +14.46 and −1.43 to the no-slip CFL 0.5 pressure change in these units. The first skin runs from the first trailing corner to the nominal nose. Individual arcs depend on the gauge. The tiny within-pair term measures quadrature at the saved pressures. Geometry changes can still alter the flow.

### What crosses the wall?

The Raviart–Thomas (RT0) advector uses the midpoint normal velocity everywhere on each edge. Its wall mass flux vanishes. The Crouzeix–Raviart (CR) transported velocity can have a nonzero normal trace between constrained midpoints. This remains a wall error.

For scale, consider transporting the measured CR trace by **itself**. Write q(s) = q₀ + s d on −1 ≤ s ≤ 1 and let N be the unit normal. Its mean momentum flux divided by density would be q₀(q₀·N) + d(d·N)/3. Define L as perimeter, C as `wall_trace_rms_m_s`, β as `between_rms_m_s`, and t, ε as `slip.tangent_rms_m_s`, `slip.normal_peak_m_s` (both zero for no-slip). Length-time averaging and Cauchy–Schwarz bound the force norm by

```text
ρ L [ ε C + (2/√3) β √(C² − t²) ]
```

Multiplying by |a| gives bounds of 0.01632 and 0.01270 CD for no-slip H64 and H128 at CFL 0.5. Even their sum is below the observed change. This is a hypothetical flux on the recorded accepted endpoints with frozen axes. The archive has no wall trace history at the interior Runge–Kutta stages. This bound leaves indirect effects on separation, pressure and wake unconstrained.

## A projection mode with zero carrier

The [startup tests](../pkg/flow/reference/drag_startup_tests.blood) apply the ordinary projection to a unit transverse velocity impulse in the periodic slip channel. The exact impulse is a gradient. It should produce a pressure impulse x, wall force impulse −1 per unit density, and zero velocity and drive.

On the regular n × n triangulation with diagonal from lower left to upper right, set h = 1/n. For column i choose pressure impulses 4ih/9 on the lower-right triangle and 4ih/9 − h/9 on the upper-left, up to a constant. With axial drive 1/3 these pressure differences cancel the normal component of (1,1/3) on every interior edge. The wall projection does the same on the sides. All fluxes vanish, meeting both discharge and continuity, but each edge retains the tangent component. The three midpoint velocities are (1,0), (0,1/3) and (2/3,2/3). Consequently

```text
RT0 velocity = 0          CR mean square speed = 2/3
integrated wall pressure impulse = −4/9 + h/3
```

The velocity error survives arbitrary refinement of this impulse test. The [sustained gradient experiment](cascade-gradient.md) also includes transport and diffusion between impulses. It answers a different question.

### Same fluxes, different initial tangents

On the blade measure the RMS deviation of CR velocity from each triangle's own mean. Sum one third of triangle area times the three squared midpoint deviations, divide by total fluid area, and take the square root. Midpoint quadrature integrates the square of an affine field exactly. Any strongly converging velocity on shrinking cells would lose this fluctuation. A four-grid sequence can show a plateau without proving an asymptotic limit.

As a control, replace each **initial** edge velocity by the area-weighted mean of the neighboring RT0 carriers and retain zero on fixed walls. This is the least-squares CR representation of the carrier in the edge mass. Both neighbors have the same normal component. The test verifies each retained flux, keeping every RT0 carrier and discharge fixed while changing edge tangents. The quick test calls `drag_startup(H, slip)` for H16 and H32. H64 and H128 use the same formula in a separate static calculation.

| H | Ordinary RMS (m/s) | Same-flux RMS (m/s) | Ordinary jump loss (W/m) | Same-flux jump loss (W/m) | Ordinary variance in triangles without a wall edge |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 1.058 | 0.506 | 2,043 | 397 | 86.8% |
| 32 | 1.021 | 0.321 | 4,350 | 521 | 93.5% |
| 64 | 1.005 | 0.213 | 8,901 | 647 | 96.8% |
| 128 | 0.998 | 0.145 | 17,834 | 741 | 98.4% |

These are no-slip values **before the first step**. At H128 with slip, the same operation reduces the fluctuation from 0.992 to 0.0516 m/s and the instantaneous loss from 17,619 to 113 W/m. The initial jump power is a rate, so it cannot be inserted into a later window budget.

### Does the initial difference survive?

The [history replay](../pkg/flow/reference/drag_history_tests.blood) changes only the initial state. **Average** is the fixed-flux construction above. **Split** applies the [gradient split](cascade-drive.md) to both the inlet and unit discharge correction at startup. It changes the initial carrier as well. Using this split at H128 reduced the initial no-slip fluctuation to 0.124 m/s and jump loss to 479 W/m. The corresponding slip values were 0.0367 m/s and 63.9 W/m. These H128 evaluations stop at initialization. All later transport, projection, reset and CFL decisions use the ordinary code. Each run adapts its own steps. Snapshot interpolation leaves step boundaries intact.

Let δq be ordinary minus average. Overlap is ⟨δq(0),δq(t)⟩_M / ‖δq(0)‖²_M, with M weighting each edge by one third of each adjacent triangle's area. It measures the component along the initial perturbation. The velocity columns give RMS differences over the fluid in m/s. The last column gives the instantaneous upstream vector RMS over 256 probes.

| Passages | H16 overlap | H16 velocity | H32 overlap | H32 velocity | H32 carrier | H32 upstream |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 1.000 | 1.600 | 1.000 | 1.612 | 0.000 | 0.534 |
| 0.01 | 0.630 | 1.113 | 0.460 | 0.890 | 0.465 | 0.317 |
| 0.10 | 0.069 | 0.512 | 0.050 | 0.515 | 0.511 | 0.135 |
| 0.25 | −0.006 | 0.516 | −0.008 | 0.540 | 0.540 | 0.106 |
| 1 | 0.005 | 0.342 | −0.002 | 0.424 | 0.391 | 0.062 |
| 4 | 0.026 | 2.509 | −0.050 | 5.172 | 5.072 | 0.680 |
| 8 | −0.005 | 0.691 | 0.116 | 5.585 | 5.553 | 0.574 |
| 12 | −0.004 | 0.440 | −0.054 | 5.493 | 5.396 | 0.494 |
| 16 | 0.008 | 0.702 | 0.117 | 5.600 | 5.483 | 0.921 |

The initial overlap falls below 1% in magnitude by a quarter passage on both grids. The trajectories then separate, including their advecting velocities. Their mean upstream profiles over passages 8–16 remain much closer than their instantaneous profiles. The following results use no-slip and CFL 0.5. Station differences compare the **time-mean** velocity vectors with the ordinary run at the same H.

| H | Startup | Steps | CL | CD | Early / late CD | Jump (W/m) | Upstream / wake RMS (m/s) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | Ordinary | 24,619 | 0.44100 | 0.12124 | 0.11988 / 0.12261 | 106.79 | — |
| 16 | Average | 24,761 | 0.43406 | 0.12009 | 0.11992 / 0.12026 | 106.23 | 0.0045 / 0.034 |
| 16 | Split | 23,883 | 0.44882 | 0.12339 | 0.12697 / 0.11983 | 106.63 | 0.0069 / 0.687 |
| 32 | Ordinary | 58,545 | 0.80794 | 0.14758 | 0.14762 / 0.14751 | 86.67 | — |
| 32 | Average | 58,376 | 0.79349 | 0.13399 | 0.13677 / 0.12931 | 81.82 | 0.0256 / 0.801 |
| 32 | Split | 60,132 | 0.79356 | 0.13896 | 0.12558 / 0.15250 | 85.16 | 0.0240 / 0.317 |

H32 drag changes by −0.01359 with the average startup despite nearly equal early and late drag in the ordinary run. A small drift within one record cannot rule out initialization sensitivity. Neither a unique long-time mean nor the size of this effect at H64 or H128 follows from these short records.

<details>
<summary>Repeat the six 16-passage runs outside the quick tests</summary>

Use the same temporary Blood workspace procedure as [the drive experiments](cascade-drive.md). In the copy with test output enabled, run the following test with `BLOOD_THREADS=1 nice -n 13 blood test --release -k "print startup measurements" --show-output --timeout 600`. The standard suite checks the ordinary history against `solve_fitted` on two passages.

```blood
namespace bw.flow
test "print startup measurements" {
    provide { std.sys.SystemStdio } {
        for h in [16u64,32] {
            let s = fitted_case(h)
            let g = fitted_mesh(s)?
            let inlet = bw.math.Vec2.new(s.tangential_m_s,s.axial_m_s)
            let op = fitted_transport(g,inlet,s.fluid.viscosity_pa_s/s.fluid.density_kg_m3,1.0,true,true)?
            let a = drag_run(s,g,op,.Inlet)?
            std.sys.Stdio.eprintln("H$h ordinary ${a.steps} ${a.mean.lift} ${a.mean.drag} ${a.early} ${a.late} ${a.jump}")
            for variant in [DragSeed.Average,DragSeed.Split] {
                let b = drag_run(s,g,op,variant)?
                let up = drag_profile(a.field.upstream,b.field.upstream)
                let wake = drag_profile(a.field.wake,b.field.wake)
                std.sys.Stdio.eprintln("H$h ${b.steps} ${b.mean.lift} ${b.mean.drag} ${b.early} ${b.late} ${b.jump} $up $wake")
                std.sys.Stdio.eprintln(std.json.encode(drag_compare(s,g,a,b)?))
            }
        }
    }
}
```

</details>

## Independent force and work checks

The [short blade replay](../pkg/flow/reference/drag_impulse_tests.blood) uses four accepted steps at H16 and H32 with both wall models. It observes all three Euler stages before blending, weighted by 1/6, 1/6 and 2/3. This short startup record tests accounting only.

**Traction minus corrected reaction.** Now let nᵢ point out of the **fluid**, scaled by length. Let mᵢ be the edge mass per unit density, Cᵢ the constrained projector (identity for no-slip and normal projector Πᵢ for slip), d the axial drive velocity increment and aᵢ the assembled advective force per density. For a wall edge the difference per stage, before weighting by density over the window duration, is

```text
Cᵢ (Δt aᵢ + mᵢ d e_z) − [no-slip] Δt ν Πᵢ (∇q nᵢ)
```

Here ν is kinematic viscosity. The pressure cancels after gradient restoration. The tangential viscous term cancels for no-slip, the normal term for slip. The reset is absent on the blade. The test integrates aᵢ on the other edges of the wall triangle. The wall basis vanishes at their midpoints, leaving the product of the basis and upwind trace endpoint differences divided by 12, times minus outward flux. This predicts the gap within 2 × 10⁻¹¹ N/m.

**Pressure from the momentum operator.** The [test weights](../pkg/flow/reference/drag_pressure_tests.blood) reuse the pressure factorization, independently of stage pressure. Let Π be the divergence and wall projection, W the wall-only projection, M the diagonal edge mass, Q the mean axial discharge functional, and eⱼ a constant unit translation. Both projectors are self-adjoint in M. For a velocity increment h before drive and projection, starting on the constraints,

```text
D* = −Π M⁻¹ Qᵀ / Q(Π e_z)              d = ⟨D*, h⟩_M
bⱼ = (Π − W)eⱼ
wⱼ = bⱼ + D* (⟨bⱼ, e_z⟩_M − [j=z] Aᵦ)
pressure impulse per density = ⟨wⱼ, h⟩_M
```

Indeed, summing the interior pressure corrections cancels opposing fluxes and leaves minus cell pressure times outward fluid normal at the wall. The term with Aᵦ restores the gradient. These weights include the feedback needed to hold discharge fixed.

For a test velocity v, take the strong derivative of q along the constant RT0 carrier on each triangle against −v, and add the broken viscous action −ν∫∇q:∇v. On each interior edge write F for signed flux from left to right and Dₗ, Dᵣ for trace endpoint differences in a common orientation. With [Dq] = Dₗq − Dᵣq, the remaining actions are

```text
centered trace correction =   F  [Dq] · (Dₗv + Dᵣv) / 24
full upwind increment     = −|F| [Dq] · (Dₗv − Dᵣv) / 24
```

Multiply by Δt and add the observed fringe reset against v. With v = wⱼ this recovers pressure within 2 × 10⁻¹¹ N/m. With v = q the centered action vanishes and the upwind term gives minus the jump loss. For stage input qₛ, unblended Euler increment δₛ and weights bₛ, the independent time remainder per step is ½‖qⁿ⁺¹−qⁿ‖²_M − Σ bₛ ⟨qₛ−qⁿ,δₛ⟩_M. Both work terms agree to 10⁻⁹ W/m. The pressure weights permit a direct split on a fixed trajectory. Full-window evaluation requires stage fields or accumulating these products during the run.

The saved gradient does identify the direct pressure response to the net drive. With kⱼ = ⟨bⱼ,e_z⟩_M − [j=z] Aᵦ, its CD contribution is −G a·k. This rises from 0.001154 to 0.001453 for no-slip CFL 0.5.

An attempt to bound the direct jump pressure from the archived loss gives little information. For a solenoidal interior edge both adjacent triangles contribute at least 2|F|/3 to the edge rate numerator. Thus Δt |F| ≤ ¾ mᵢ C where C is peak CFL. Let v = aₓ wₓ + a_z w_z and let N be the number of sampled steps in time τ. Cauchy–Schwarz and the jump formula give

```text
|CD from jump pressure|² ≤ J ρ C N/(32 τ) Σ mᵢ |[Dv]ᵢ|²
```

The resulting upper bounds are approximately 1.75 and 1.67 at H64 and H128 for no-slip CFL 0.5. Both far exceed the entire drag coefficient. The pressure change therefore cannot be assigned to the jump term from its energy loss alone.

## Two stationary flows the transport should preserve

### Exactly represented shear

In the [periodic unit channel](../pkg/flow/reference/drag_shear_tests.blood) set q = (0,W), W = 4 min(x,1−x), with zero viscosity, constant pressure and no reset. Keep x = 0, ½, 1 fixed and shift the other vertices by alternating ±¼ cell across the flow each row. Every triangle represents W exactly. Divergence, jumps and the entire wall trace vanish.

The RT0 carrier equals the rotated gradient (−∂z,∂x) of the linear nodal interpolant of a primitive of W. For counterclockwise vertices with coordinates x₁, x₂, x₃ and area A its pitch component is

```text
aₓ = −W′ (x₂−x₁)(x₃−x₁)(x₃−x₂) / (4A)
```

This gives an erroneous axial force per density −A W′ aₓ/3 on each incident edge. It reproduces the assembled acceleration to 2 × 10⁻¹³ m/s². Pressure can change only edge normals. Minimizing the remaining tangential error over all uniform drives gives a positive lower bound. At CFL 0.5 and unit density the two skew signs agree.

| n | Lower bound (m/s²) | Projected RMS (m/s²) | RMS speed error after 0.125 s (m/s) | Mean jump loss (W/m) |
| ---: | ---: | ---: | ---: | ---: |
| 8 | 0.08326 | 0.09721 | 0.007263 | 1.133e−4 |
| 16 | 0.02944 | 0.03439 | 0.002447 | 9.940e−6 |
| 32 | 0.01041 | 0.01216 | 0.000856 | 1.014e−6 |
| 64 | 0.00368 | 0.00430 | 0.000302 | 1.135e−7 |

Aligned triangles have a vertical side, so aₓ = 0. Their projected RMS acceleration stays below 3 × 10⁻¹⁴ m/s². Removing initial jumps alone cannot preserve the skew case.

### Flow confined away from the blade

The [graded-mesh test](../pkg/flow/reference/drag_bypass_tests.blood) uses the same 189 mm blade. Let r be signed pitchwise distance to the periodic seam divided by 0.2 P. The exact stationary inviscid speed is W = W₀ max(0, 1−r²)³ downstream. Pressure is constant. Set W₀ = 1 m/s, ρ = 1 kg/m³ and disable reset. Exact polynomial edge means give mean discharge speed (0.2 × 32/35) W₀. All wall triangles have zero velocity and zero local wall impulse. The test computes the instantaneous derivative at fixed discharge, without advancing time.

Reversing q preserves centered transport and negates the jump force. Half the difference isolates the jump term. Its predicted pressure agrees with the direct projection, including the induced axial drive. Scale RMS acceleration by W₀²/P, pressure force magnitudes by ρ P W₀² and loss by ρ P W₀³. The force columns are norms, so their sum need not equal the total.

| H | Acceleration | Jump loss | Total wall pressure force | Jump part | Centered part | Jump part without drive |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 0.25480 | 4.404e−3 | 1.938e−3 | 1.732e−3 | 2.063e−4 | 2.330e−3 |
| 32 | 0.14354 | 5.981e−4 | 8.802e−4 | 8.458e−4 | 3.443e−5 | 1.317e−3 |
| 64 | 0.07463 | 7.722e−5 | 4.012e−4 | 3.937e−4 | 7.547e−6 | 7.026e−4 |
| 128 | 0.03778 | 9.795e−6 | 1.935e−4 | 1.914e−4 | 2.169e−6 | 3.592e−4 |

H128 is a separate static evaluation using the same procedure. The regular test stops at H64. The pressure error persists when the drive response is removed. A falling jump loss can accompany a much slower decrease in pressure error. This is a reason to measure the pressure actions in addition to energy. The archived transient records alone cannot identify which spatial error dominates the drag trend.
