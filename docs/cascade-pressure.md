# Recovering pressure at fitted wall midpoints

**The reconstruction removes the linear sampling bias. On the driven blade it increases the difference between integrated traction and reaction in all four trials.** It remains a test-only sensitivity check. The [fitted solver](cascade-reference.md), its stored wall values and all comparison criteria stay unchanged.

## Method

The [diagnostic](../pkg/flow/reference/wall_pressure_tests.blood) fits an affine pressure field to cell means at triangle centroids. Each fit uses the wall triangle and all neighbors reachable across at most two fluid edges, up to seven cells. This keeps the patch on the fluid side even around the blunt base. Offsets use the nearest periodic copy of each centroid.

Each centroid has equal weight in the least squares fit. Evaluating the fitted plane at the wall midpoint gives signed coefficients. They must reproduce constants and both coordinates to within 10⁻¹¹ in pitch units. Reject rank-deficient fits and fits whose absolute coefficients sum to more than three. This limits amplification of bounded cell errors. The largest sum on the eight blade meshes from H16 to H128 was 2.028.

Only the periodic pressure impulse is extrapolated. The upstream gauge is unchanged. The mean gradient contribution already uses the wall midpoint. Both wall arrays use the same viscous stresses, time weights and [force integration](../pkg/flow/reference/loads.blood). No velocity, momentum flux or reaction changes.

## Exact checks

In the [slip channel](cascade-gradient.md), the exact normalized pressure force is −1. Using exact linear cell means at the wall gives −1 + 2/(3n) for n squares per side. The fit recovers −1 within 10⁻¹² for n = 8, 16 and 32. On each graded blade polygon it also recovers the exact force from an affine pressure field, blade area times pressure gradient.

With the transverse force maintained throughout the channel simulation, the computed cell pressures themselves have errors. Applying `fitted_recovered_surface(g,sum,gauge,0.5)` to the same sum as `gradient_channel` gives the following absolute errors relative to the exact force.

| n | Adjacent cell | Fitted plane |
| ---: | ---: | ---: |
| 8 | 11.11% | 0.877% |
| 16 | 5.55% | 0.438% |
| 32 | 2.78% | 0.219% |

The [smooth hydrostatic blade check](cascade-reference.md#checks-on-the-graded-blade-mesh) uses the RT0 body load and pressure p = sin(k·r) Pa. Compare length-weighted RMS midpoint errors and force errors relative to the exact integral of the sine over the polygon.

| H | RMS adjacent (Pa) | RMS fitted (Pa) | Force adjacent | Force fitted |
| ---: | ---: | ---: | ---: | ---: |
| 16 | 0.02224 | 0.002936 | 4.055% | 0.2134% |
| 32 | 0.01122 | 0.000784 | 2.099% | 0.0648% |
| 64 | 0.00560 | 0.000200 | 0.920% | 0.0159% |

Wall recovery cannot repair an inaccurate pressure field. With the same acceleration applied as a midpoint load, H64 force error grows from 57.18% to 57.56%.

## Driven blade

The [trial](../pkg/flow/reference/pressure_trial_tests.blood) uses the 189 mm section, 256 probes, full trace upwinding, CFL 0.5 and passages 8–16 for both wall conditions. The gap is the norm of traction minus reaction in N/m. For this comparison add the mean axial pressure gradient times blade area to the reaction's axial component. Reaction includes momentum transferred into constrained edges, so the gap measures disagreement between two estimators.

| Wall | H | Adjacent CL / CD | Fitted CL / CD | Gap adjacent → fitted (N/m) | RMS / peak absolute ΔCp |
| --- | ---: | ---: | ---: | ---: | ---: |
| No slip | 16 | 0.44100 / 0.12124 | 0.43146 / 0.12298 | 0.1113 → 0.3096 | 0.0408 / 0.1822 |
| No slip | 32 | 0.80794 / 0.14758 | 0.80428 / 0.14904 | 0.0319 → 0.1345 | 0.0163 / 0.1613 |
| [Slip](cascade-slip.md) | 16 | 0.80770 / 0.14892 | 0.79470 / 0.15118 | 0.0633 → 0.4086 | 0.0389 / 0.2030 |
| Slip | 32 | 0.85672 / 0.06096 | 0.85828 / 0.06331 | 0.0548 → 0.1171 | 0.0414 / 0.5107 |

RMS weights each edge by length. CD rises by 0.00146 to 0.00235. On H32 with no slip, the change is small beside the difference from [Cartesian 256](cascade-reference.md#matched-16-passage-runs), which gives CD = 0.03371. These two resolutions cannot establish the true blade load or predict how much the pressure estimate changes on finer grids.

## Reproduction

Run `blood test --release -k "fitted pressure recovery" --slowest 5`. The suite includes short driven runs that check the original lift and drag against `solve_fitted` for both wall conditions.

<details>
<summary>Repeat the four 16-passage cases</summary>

The long cases run separately from the test suite. From the repository root, make a temporary workspace under `target/` with test output enabled only for the copy. Each row prints H, slip, both CL/CD pairs, both gaps and both Cp changes in table order.

```sh
(
set -e
mkdir -p target
base=$(mktemp -d target/pressure.XXXXXX)
mkdir "$base/pkg"
cp -R pkg/flow pkg/math "$base/pkg/"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > "$base/workspace.blood"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$base/pkg/flow/package.blood"
cd "$base"
cat > pkg/flow/reference/print_tests.blood <<'EOF'
namespace bw.flow
test "print matched pressure trials" {
    provide { std.sys.SystemStdio } {
        for h in [16u64,32] {
            for slip in [false,true] {
                let s = fitted_case(h)
                s.laplacian_slip = slip
                let t = fitted_pressure_trial(s)?
                let a = t.adjacent
                let b = t.recovered
                std.sys.Stdio.eprintln("H$h slip=$slip ${a.lift} ${a.drag} ${b.lift} ${b.drag} ${t.adjacent_gap} ${t.recovered_gap} ${t.rms_cp_change} ${t.peak_cp_change}")
            }
        }
    }
}
EOF
BLOOD_THREADS=1 blood test --release -k "print matched pressure trials" --show-output --timeout 240
)
```

</details>
