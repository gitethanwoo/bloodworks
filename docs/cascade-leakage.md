# How much fluid crosses a constrained blade?

**Opposing flows cancel inside single contour panels.** On the unshifted 256-cell grid, the two halves of one blunt base panel carry +0.00042852 and −0.00042852 m²/s on average. Splitting the panel cuts the base's absolute flow by 93.6%. The nose still exchanges fluid in both directions. The [load changes](cascade-method.md#the-blunt-trailing-edge) and the local flow changes measure different effects of the constraint.

## What crosses the contour

Use blade-frame pitch and axial velocities (v, w). The 189 mm CAD section runs clockwise in (x, z) with x = −arc. Integrating

```text
dS = −v dz + w dx
```

gives signed volume flow per metre of span in m²/s. Positive is outward from the fictitious blade interior. For a wall segment let S = ∫dS and A = ∫|dS|. Outward and inward flows have magnitudes (A + S)/2 and (A − S)/2. Form both on the instantaneous field before weighting the accepted time steps by their durations.

[Panel constraints](cascade-method.md#the-blunt-trailing-edge) make S vanish on each complete panel up to numerical error. The last one follows from closure. Adjacent portions of a panel can still exchange fluid in opposite directions. For the whole contour either one-way rate is then A/2. Compare it with the inlet flow per pitch P w₀ = 1.247772 m²/s. This counts local crossings, including any recrossings. It cannot tell how much fluid traverses the blade from one side to the other. [Blade reaction](cascade-budget.md) comes from wall impulses in N/m. A crossing rate alone cannot predict lift or drag.

## Paired runs

All cases use the default upwind transport, contour wall, zero explicit tangential traction, CFL 0.35 and skin spacing 1.25 cells. Each case runs 16 passages at design speed. The observer samples the accepted velocity after the full Heun update over passages 9–16, like `between_rms_m_s`. The first eight passages make no contribution.

The straight 0.30494 mm base spans just 0.296 cells at 128 cells per pitch and 0.592 cells at 256. Each pair splits only this base, holding the 102 or 204 skin panels fixed. This introduces one independent constraint during initialization and every stage. The results describe exchange at a subcell feature on these grids and cannot predict the effect on finer grids.

At phase zero all four cases reproduce the step counts, mean loads, early and late CL and CD, and energy terms in the [earlier base comparison](cascade-base.csv) exactly. That comparison used [earlier length weights](cascade-method.md#curved-wall-quadrature) for the separate quarter-point RMS.

Use the polygon-length parameter s of the [Hermite wall](cascade-method.md#curved-wall-quadrature) to keep the observation bands fixed across grids. The nose extends c/16 either way from CAD sample 32. The trailing skin combines c/16 inward from each skin endpoint. Here c/16 = 4.021 mm, measured along s. The straight base is separate. These bands cut across panels, so an individual band can have signed flow even though each whole panel has zero net flow.

The table gives time-mean A and one signed half-base flux S in 10⁻³ m²/s. N counts grid cells per pitch, B counts base panels and phase is in grid cells. The first half runs from sample 64 to the base midpoint. The second half carries the opposite signed flow. The last column gives the flow in either direction over the whole contour as a percentage of inlet flow.

| N | Phase | B | Nose | Trailing skin | Other skin | Base | S, first half of base | Total | One way / inlet |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 0 | 1 | 10.59977 | 3.77118 | 6.91536 | 0.40005 | +0.19987 | 21.68636 | 0.8690% |
| 128 | 0 | 2 | 10.87116 | 4.87384 | 6.99470 | 0.01910 | ≈0 | 22.75879 | 0.9120% |
| 128 | 0.5 | 1 | 12.34033 | 5.36018 | 6.44704 | 0.35286 | +0.17616 | 24.50040 | 0.9818% |
| 128 | 0.5 | 2 | 12.15908 | 3.98105 | 6.37111 | 0.02505 | ≈0 | 22.53630 | 0.9031% |
| 256 | 0 | 1 | 2.22666 | 2.59772 | 2.00555 | 0.85857 | +0.42852 | 7.68850 | 0.3081% |
| 256 | 0 | 2 | 2.28055 | 1.20405 | 1.92164 | 0.05497 | ≈0 | 5.46120 | 0.2188% |
| 256 | 0.5 | 1 | 2.96940 | 2.32852 | 1.97969 | 0.82720 | +0.41298 | 8.10480 | 0.3248% |
| 256 | 0.5 | 2 | 3.06036 | 1.57942 | 1.80876 | 0.07769 | ≈0 | 6.52623 | 0.2615% |

On the unshifted grid, refining from 128 to 256 cells with one base panel reduces total exchange while **more than doubling exchange at the base**. The mean absolute normal speed over the base rises from 1.312 to 2.816 m/s. At 256 cells, its 0.305 mm length accounts for 11.17% of all absolute flow. After the split each half has zero net flow to numerical precision, yet together they still exchange 0.05497 × 10⁻³ m²/s in absolute terms.

The adjacent skin responds differently to the added constraint. At 128 cells the trailing skin's A rises 29.24%, more than offsetting the reduction at the base. Total A rises 4.95%. Moving the grid half a cell reverses the total change to −8.02%. At 256 cells without a shift the trailing skin's A falls 53.65%, and total A falls 28.97%. The corresponding changes in CL and CD are +12.35% and −5.23%.

The nose band contains a similar cancellation on the unshifted 256-cell grid with one base panel. The mean signed flow is +0.00475 × 10⁻³ m²/s. The outward and inward rates are 1.11571 and 1.11096 × 10⁻³ m²/s. Doubling the base panels raises the nose's A by 2.42%.

### Lift remains sensitive to placement

At 256 cells the split also reduces base A by 90.61% and total A by 19.48% on the shifted grid. Yet the half-cell lift change grows in magnitude. Each percentage below uses the corresponding unshifted value as denominator.

| N | B | CL at phase 0 | CL at phase 0.5 | Change | Passages 9–12 | Passages 13–16 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 1 | 0.980374 | 1.016917 | +3.73% | +3.76% | +3.70% |
| 128 | 2 | 1.057532 | 1.117474 | +5.67% | +5.50% | +5.84% |
| 256 | 1 | 1.126360 | 1.130234 | +0.34% | +0.47% | +0.21% |
| 256 | 2 | 1.265491 | 1.190768 | −5.90% | −5.87% | −5.94% |

At 256 cells with a split base the lift change exceeds the [2% screen](cascade.md#when-to-trust-the-numerics) in both windows. The shifted run also has the largest drift in total A, 3.79% of its later value. These two windows do not quantify sampling uncertainty. Suppressing local exchange alone gives no basis for adopting the split as a correction to the loads.

## Check the normal speed

The solver's quarter-point diagnostic samples twice per panel. Compare it with an independent integration using the solver's pointwise spline weights at 9, 18 and 36 Gauss–Legendre nodes per smooth piece. For each run compute

```text
RMS = √( Σ dt ∫ (u · n)² dℓ / (T L) )
```

Here T is the averaging duration and L is the corresponding wall length. The two local columns use only the nose band and base, each with its own length. Speeds are in m/s. The inlet speed is 30.89389 m/s, so the [2% screening value](cascade.md#when-to-trust-the-numerics) is 0.617878 m/s.

| N | Phase | B | Quarter points | 36-point integral | Quarter / inlet | Integral / inlet | Nose RMS | Base RMS |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 0 | 1 | 0.579783 | 0.533619 | 1.8767% | 1.7273% | 1.9781 | 1.5835 |
| 128 | 0 | 2 | 0.602895 | 0.550283 | 1.9515% | 1.7812% | 2.0256 | 0.0760 |
| 128 | 0.5 | 1 | 0.647395 | 0.635421 | 2.0955% | 2.0568% | 2.2704 | 1.4300 |
| 128 | 0.5 | 2 | 0.617992 | 0.595759 | 2.0004% | 1.9284% | 2.2597 | 0.1021 |
| 256 | 0 | 1 | 0.235214 | 0.248329 | 0.7614% | 0.8038% | 0.4308 | 3.2724 |
| 256 | 0 | 2 | 0.139223 | 0.131409 | 0.4506% | 0.4254% | 0.4486 | 0.2140 |
| 256 | 0.5 | 1 | 0.244112 | 0.243767 | 0.7902% | 0.7890% | 0.5786 | 3.1588 |
| 256 | 0.5 | 2 | 0.190629 | 0.170457 | 0.6170% | 0.5517% | 0.6018 | 0.2986 |

At 128 cells with a half-cell shift and the ordinary single base panel, both estimates exceed 2%. With a split base the estimates straddle 2%. **The existing criterion still uses the quarter points.** The split remains a diagnostic, and its lift changes 5.67% under the same shift.

The largest contributions move with refinement. At phase zero with one base panel, the nose occupies 6.13% of the perimeter and contributes 84.22% of the integral of squared normal speed at 128 cells. At 256 cells its share falls to 18.45%. The base occupies only 0.232% of the perimeter yet contributes 40.30% at 256 cells. The adjacent trailing skin adds 39.66%. Splitting the base reduces its own share to 0.62% and the nose accounts for 71.43%.

Relative to the 36-point result, the quarter-point RMS differs by −5.28% to +11.83% across these cases. The corresponding length estimates differ by less than 0.003% from the integrated perimeter of 131.38996 mm. RMS changes stay below 1.10 × 10⁻¹³ m/s from 9 to 18 nodes per piece and below 2.64 × 10⁻¹⁴ m/s from 18 to 36 nodes. This checks spatial quadrature on these grids. The time and mesh [convergence checks](cascade.md#full-duration-refinement) remain separate.

## Integrating through a sign change

The [observer and tests](../pkg/flow/cascade_leakage_tests.blood) use the unsharpened [spline reconstruction](../pkg/flow/cascade_wall.blood). Split each panel at CAD knots, observation boundaries, coordinate extrema and every integer cell crossing. Separating the monotone stretches first catches crossings even when the endpoints lie on the same side of a grid line.

Within one cell the velocity uses a cubic cardinal spline along its component and a quadratic spline across it. Substituting a cubic Hermite path with local parameter t gives degree at most 15. Multiplication by the quadratic tangent makes f = dS/dt a polynomial of degree at most 17. Use Bernstein products to assemble its 18 coefficients b on the unit interval. Nonnegative Bernstein basis functions each integrate to 1/18, giving

```text
S = Σ bᵢ / 18
|S| ≤ A ≤ Σ |bᵢ| / 18
```

Bisect with de Casteljau subdivision, scaling each child's coefficients by ½. Stop when the local half-width is at most 10⁻¹⁵ m²/s or after 24 levels. Sum interval midpoints and half-widths separately. This bounds the absolute-value integration error in exact arithmetic. It excludes floating-point errors and errors in the underlying flow or geometry.

Across all eight cases the largest instantaneous |S| of any complete panel was 2.05 × 10⁻¹⁵ m²/s, including the closing panel whose flux follows from the others. Whole-contour closure was within 2.15 × 10⁻¹⁵ m²/s. On independently enforced panels the polynomial integral agreed with the solver's axis-aligned flux integral within 8.27 × 10⁻¹⁷ m²/s. The summed absolute-flow half-width stayed below 1.17 × 10⁻¹³ m²/s at every sampled step.

A nine-node Gauss rule is exact for polynomials through degree 17. The three Gauss rules reproduce the time-mean S of each band within 3.65 × 10⁻¹⁵ m²/s. The kink in |f| where f changes sign makes A harder to sample. Relative to the bounded Bernstein calculation, the largest discrepancies in whole-contour A are 0.1074%, 0.0263% and 0.0035% at 9, 18 and 36 nodes. Using only the two quarter points per panel would overestimate A by 6.19% to 12.08%.

The controls include a closed square streamline with nonzero tangential speed and a translation with known signed flow on each edge. Linear shear on a centred segment of half-length a gives S = 0 and A = a² for a unit gradient. A quadratic profile reverses twice between an endpoint and the first quarter point. The integrator recovers the extra absolute flow even though both quarter-point samples miss that reversal.

## Reproduce

Run from the workspace root with Blood 0.0.25 on PATH. These results use solver revision `eb6cd5675b5f51ae60d72581e3d8e0dee26b4af7`. The commands build paired scratch executables, keeping the checked-in solver and JSON schema unchanged. Allow time for 16 full calculations. Removing the extra observer array must restore each corresponding uninstrumented report byte for byte.

```sh
(
set -eu
export BLOOD_THREADS=1
unset BLOOD_DB
nice -n 13 blood test --release -k "cascade leakage"
mkdir -p target
d=$(mktemp -d "$PWD/target/leak.XXXXXXXX")
echo "$d"
cp -R workspace.blood package.lock app pkg "$d/"
cd "$d"
mkdir -p target
f=pkg/flow/cascade
mv "${f}_leakage_tests.blood" observer
mv "$f.blood" solve
mv "${f}_wall.blood" wall
awk '
/^pub struct CascadeResult {/ { print; print "    pub flux: Vec<f64> = []"; a++; next }
/^    let wall = row_wall/ {
    print
    print "    if s.wall != .Contour || s.cf != 0.0 || s.limited || s.dissipative || s.cells > 256 { fail .InvalidLimit }"
    print "    let plan = leak_plan(g,x,z,s.spacing,wall.points.len()+1,chord/16.0)"
    print "    let flux = [LeakWindow {},LeakWindow {}]"
    print "    let rules = [leak_rule(g,plan,9),leak_rule(g,plan,18),leak_rule(g,plan,36)]"
    print "    let quarter: f64 = 0.0"; b++; next
}
/if s.field { collect_velocity/ {
    print "                leak_step(plan,wall.points,q,dt,mut flux[window-2])"
    print "                for rule in mut rules { leak_rms_step(q,dt,mut rule) }"; c++
}
/^                    let speed = row_normal/ {
    print; print "                    quarter += dt*p.length*speed.abs()"; e++; next
}
/^    CascadeResult {/ {
    print "    let measured = flux[0].time+flux[1].time"
    print "    let values = leak_read(flux)"
    print "    values.push(quarter/measured)"
    print "    for v in leak_rms_read(rules,measured) { values.push(v) }"
    print "    values.push(perimeter)"
    print; print "        flux: values"; d++; next
}
{ print }
END { if (a!=1 || b!=1 || c!=1 || d!=1 || e!=1) exit 1 }
' solve > observed
sed '/^namespace /d; /^test "/,$d' observer >> observed
for base in 1 2
do
    awk -v n="$base" '
        { print }
        /^    let b = \(\(length\[end\]-/ {
            if (n == 2) {
                print "    if b != 1.0 { fail .InvalidGrid }"
                print "    b = 2.0"
            }
            a++
        }
        END { if (a!=1) exit 1 }
    ' wall > "${f}_wall.blood"
    for mode in observed solve
    do
        cp "$mode" "$f.blood"
        nice -n 13 blood build bw.main --release -o "./target/$mode-$base"
    done
done
for base in 1 2
do
    for n in 128 256
    do
        for phase in 0 0.5
        do
            run="$n-$base-$phase"
            for mode in observed solve
            do
                nice -n 13 "./target/$mode-$base" cascade --json --set grid=$n --set phase=$phase --set pitches=16 > "$run-$mode.json"
            done
            sed 's/"flux":\[[^]]*\],//' "$run-observed.json" | cmp - "$run-solve.json"
        done
    done
done
)
```

The temporary `result.flux` array has zero-based offsets. In each band list the order is nose, trailing skin, remaining skin, first half-base from sample 64, then second half-base toward sample 0.

- Offsets 0 and 20 start the two four-passage windows. Each records duration, maxima of absolute panel flow S, closure error, disagreement with independently constrained flux and summed integration half-width. Five triples follow, giving time means of S, |S| and A in each band.
- Offset 40 holds A over the whole contour using the ordinary quarter-point rule.
- Offsets 41, 63 and 85 start the 9-, 18- and 36-point Gauss results. Each holds five groups of four values, then total arc length and whole-contour RMS. Each group gives band length in metres and time means of signed flow, absolute flow and the arc integral of squared normal speed.
- Offset 107 holds the perimeter in metres under the quarter-point rule.
