# Pressure projection around a diamond

**A nearly closed face can have a large speed error even when the surrounding cells are large.** At 32 cells per pitch, opening a gap only 2⁻²⁰ of a cell wide raises the maximum velocity error from 0.00213 to 0.10227 m/s. The weighted RMS error changes by less than 2 × 10⁻⁹ m/s. These test-only cases check a projection step with prescribed input. They do not establish the physical accuracy of a blade simulation.

## Exact solution

The [grid](../pkg/flow/cut/analytic_grid_tests.blood) is periodic in both directions with pitch 1 m and axial period 2 m. Use h = 1/n, a square grid spacing. The phase (a,b) moves the solid and the solution together by (ah,bh) from the center. The diamond is |X| + |Z| ≤ 1/4 in these translated coordinates. The [fixture](../pkg/flow/cut/analytic_tests.blood) accepts n = 8, 16, 32, 64 or 128 and phases in [0,1) that are multiples of 2⁻²⁰. This keeps intersection decisions exact in binary arithmetic.

The [graph](../pkg/flow/cut/graph_tests.blood) has a pressure per connected fluid fragment. Two triangles meeting only at a solid tip remain separate, even in one square. The [geometry checks](../pkg/flow/cut/analytic_checks_tests.blood) integrate the exterior faces of every fragment to recover its area and centroid. The fluid area is 15/8 m² and the wall length is √2 m.

Use unit velocity and pitch scales. Write Φ for pressure times the step divided by density.

```text
ψ = B(X) + [cos(4πX) + cos(4πZ)] / (4π)
(u,w) = (−∂ψ/∂Z, ∂ψ/∂X)
Φ = sin(π(2X + Z)) / π
```

For |X| ≤ 1/2 set t = max(0,4|X|−1) and B(X) = sign(X) t³(10−15t+6t²)/2. Extend by B(X+1) = B(X)+1. Thus ψ is zero along the solid and increases by one across a pitch. Its endpoint differences give exact fluxes. Each axial traverse carries 1 m²/s and each transverse traverse carries zero. The wall has zero normal velocity and clockwise circulation 4/π m²/s.

For each open interval of length ℓ the predictor adds the exact mean normal derivative of Φ to the mean normal speed. A sinusoid averaged on a straight segment equals its midpoint value times sinc(Δθ/2), where Δθ is the phase change and sinc(s) = sin(s)/s with sinc(0) = 1. This also gives exact pressure on each wall segment. Integrating ∇Φ over the diamond in coordinates X+Z and X−Z independently gives the pressure integral on the fluid.

```text
∫ Φ n_into_fluid ds = (2,1) sinc(3π/8) sinc(π/8) / 8
                    = (0.1910530561, 0.0955265280) m³/s
```

## Projection and errors

The [independent reference](../pkg/flow/cut/analytic_projection_tests.blood) pins one pressure in this connected domain. Each link from i to j contributes ℓ/h times the two-node Laplacian. Solve for pressure so that adding (pᵢ−pⱼ)/h to each predictor velocity gives zero net flux per piece. The solve leaves axial discharge free. Supplying the corresponding discrete pressure differences as input recovers the known field to roundoff. All tables use the continuous face gradients instead.

The [comparison](../pkg/flow/cut/analytic_compare_tests.blood) uses hℓ to weight normal velocity errors. The velocity error is the orthogonal projection of the mismatch between the analytic gradient and the difference of exact square-center samples. Tests check its norm bound and orthogonality. Pressure errors use the parent square center, even when the square is split, and subtract the fluid-area-weighted mean offset. Wall errors compare adjacent pressure against exact wall averages, weighted by length. Force error is the norm of the pressure integral error divided by the exact integral's magnitude.

At phase (3/8,1/8), the RMS velocity and square pressure errors decrease by about four on each doubling. Peak velocity and wall pressure errors decrease by about two.

| n | Velocity RMS (m/s) | Peak (m/s) | Pressure RMS (m²/s) | Wall RMS (m²/s) | Force error | Bulk speed minus 1 (m/s) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 0.018895 | 0.11811 | 0.003220 | 0.03300 | 3.467% | 0.000970 |
| 16 | 0.004757 | 0.05934 | 0.000757 | 0.01571 | 0.8758% | 0.000425 |
| 32 | 0.001191 | 0.02915 | 0.000185 | 0.007854 | 0.2210% | 0.000137 |
| 64 | 0.0002976 | 0.01430 | 0.0000462 | 0.003952 | 0.05579% | 0.0000393 |
| 128 | 0.0000743 | 0.00704 | 0.0000116 | 0.001985 | 0.01407% | 0.0000107 |

At n = 32 the 64 phases (i/8,j/8) for i,j = 0…7 give RMS speed errors of 0.001018–0.001208 m/s and peak errors of 0.002127–0.074545 m/s. The force errors span 0.0448–0.3066%. Even exact square-center pressures give 0.0247–0.4206% when applied to the adjacent walls.

## Three small-opening checks

Use n = 32 and ε = 2⁻²⁰. The [tip tests](../pkg/flow/cut/analytic_tip_tests.blood) distinguish two placements of the same throat.

- **Opening on a grid line.** Moving from phase (0,0) to (ε,0) opens an axial link of length εh between two pieces of area greater than h²/2. The exact normal pressure gradient tends to zero at the left tip. The difference of the two square-center samples divided by h tends to −sin(πh) sinc(πh/2) = −0.09798 m/s. The computed pressure jump divided by h on the closed grid predicts −0.10227401 m/s, within 3 × 10⁻⁷ m/s of the observed signed error on opening.
- **Opening inside a square.** At phase (0,1/2) each lobe beside the left tip has its own pressure. At (ε,1/2) one pressure covers both lobes. Peak error rises from 0.01634 to 0.03596 m/s. To check the lower lobe separately, retain the exact predictor shape within each face and apply one constant pressure correction per open link. Its lower and western inflows then require an additional −0.001327 m²/s across the throat for balance. The exact flow there is −5.58 × 10⁻¹⁵ m²/s. This inference depends on the stated reconstruction. The graph specifies only whole-link means.
- **Small fragment.** At phase (3/8,3/8 ± ε) the smallest triangle has open legs εh and area (εh)²/2. Its open length divided by area is 4/(εh). Peak flux imbalance divided by open length stays below 1.1 × 10⁻¹³ m/s. Dividing by area instead gives peak divergence of 1.38 × 10⁻⁵ and 9.24 × 10⁻⁶ s⁻¹ for the minus and plus phases respectively. These last digits depend on the pressure solver and roundoff.

## Reproduction

Run `blood test --release -k "analytic cut" --slowest 9`. To check a different projection use `t = analytic_cut(n,shift)?`, pass `t.grid` and `t.input` to the solver, then call `analytic_error(t,velocity,pressure)`. Set the target bulk to 1 m/s for a constrained comparison.

<details>
<summary>Print the reference values, including the phase sweep</summary>

Start in the repository root. Only the temporary copy enables test output.

```sh
(
set -e
mkdir -p target
base=$(mktemp -d target/analytic.XXXXXX)
mkdir "$base/pkg"
cp -R pkg/flow pkg/math "$base/pkg/"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > "$base/workspace.blood"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$base/pkg/flow/package.blood"
cd "$base"
cat > pkg/flow/cut/output_tests.blood <<'EOF'
namespace bw.flow
test "print analytic controls" {
    provide { std.sys.SystemStdio } {
        let a = 1.0f64/1048576.0
        for n in [8u64,16,32,64,128] {
            let cases: Vec<(f64,f64)> = [(0.375,0.125),(0.0,0.0),(a,0.0),(0.0,0.5),(a,0.5),
                (16.0*a,0.5),(0.375,0.375-a),(0.375,0.375+a)]
            if n == 32 {
                for i in 0..64u64 { cases.push(((i%8).to_f64()/8.0,(i/8).to_f64()/8.0)) }
            }
            for (x,z) in cases {
                let t = analytic_cut(n,bw.math.Vec2.new(x,z))?
                let (u,p) = analytic_project(t,t.input)?
                let d = analytic_error(t,u,p)
                std.sys.Stdio.eprintln("$n $x $z ${std.json.encode(d)}")
                if z == 0.5 && x < 0.5 {
                    let q = -analytic_stream(bw.math.Vec2.new(-0.25-x*t.grid.h,0.0))
                    std.sys.Stdio.eprintln("neck exact=$q correction=${analytic_neck(t,p)}")
                }
            }
        }
    }
}
EOF
BLOOD_THREADS=1 blood test --release -k "print analytic controls" --show-output --timeout 60
)
```

</details>
