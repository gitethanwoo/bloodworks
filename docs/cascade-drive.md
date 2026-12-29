# Separating a pressure gradient from the fitted drive

**Test-only experiment.** A change to how a body force enters the [fitted solver](cascade-reference.md) removes the sustained velocity error in the [gradient channel](cascade-gradient.md). A uniform acceleration still drives the correct flow in a blade-free periodic square. The blade calculations below test the same change while retaining the existing startup and wall conditions. The default solver and its report format are unchanged.

## What changes

The [assembly](../pkg/flow/reference/drive_load_tests.blood) starts with a mean acceleration f on each triangle T. Let A be its area, nᵢ the outward normal of edge i multiplied by edge length, and Nᵢ the scalar Crouzeix–Raviart basis with ∇Nᵢ = nᵢ/A. Solve one scalar problem for χ using the existing sparse solver, fixing one edge to set the gauge.

```text
sum over T of A ∇χ · ∇v = sum over T of A f · ∇v
h = f − ∇χ
```

The equations test one edge at a time. On an interior edge they equate the neighboring normal components of h. On a wall they set its normal component to zero. Since h is constant per triangle, it is a divergence-free lowest-order Raviart–Thomas (RT0) field. The scalar correction is orthogonal to all such fields, including flows with nonzero discharge around the periodic direction.

The gradient part acts on an RT0 reconstruction of the velocity test function. Integrating it by parts gives the second term of the following load on each edge, before summing over adjacent triangles. The first term uses the ordinary velocity mass.

```text
Lᵢ = (A/3) h + nᵢ (χᵢ − mean of χ on T)
```

- On a triangle the three loads sum to A f. If f is the exact cell mean of a periodic scalar gradient, the divergence theorem gives A f = ∑ nᵢ χᵢ for the exact edge averages of the scalar. These solve the scalar problem with h = 0. Shared edge terms cancel, leaving the interior load in the pressure projection's range. For nonlinear pressure the mean of three edge averages can differ from the exact cell mean.
- On a solid boundary the edge term remains in the reaction. The **trace** estimate adds just the drive's edge-minus-cell pressure to wall traction. The **adjacent** estimate keeps the existing cell pressure. Both restore the mean axial gradient at the wall midpoint.
- The normal component of h is the same on both sides of an edge. Its mass-weighted average therefore has zero divergence and satisfies wall impermeability. The velocity projection preserves that normal component. For unit axial acceleration, orthogonality gives ∫|h|² = ∫h_z = pitch × axial period × mean discharge speed.

[Marini's mixed-method construction](https://doi.org/10.1137/0722029) motivates the link between a nonconforming scalar solve and RT0 fluxes. [Apel et al.](https://arxiv.org/abs/2002.12127) describe using reconstructed test functions for pressure-robust body loads. The split above is a separate test of this solver's forcing. It makes no claim of pressure robustness for the advection or reset.

## Which work can be preserved?

Weighting the **entire** axial load by RT0 while retaining the original edge mass gives a discharge response of 2.25 on a periodic square with equally divided right triangles. The exact response and the split response are both 1.

There is also a constraint that a force change alone cannot satisfy. Set the velocity to one in the axial direction on a single vertical interior edge, and zero elsewhere. It is tangent to that edge. Its divergence and discharge are zero. With the original positive diagonal edge mass, any force that gives uniform unit acceleration after projection does positive work on this velocity. The discharge-based work is zero. The [test](../pkg/flow/reference/drive_load_tests.blood) checks this counterexample directly.

The [driven replay](../pkg/flow/reference/drive_trial_tests.blood) measures discrete work using the actual assembled force dotted into the initial velocity of each stage. The constrained part of the changed force also enters wall reaction. Each quarter uses the existing time weights. The separate discharge-based work uses the imposed volume flux times the pressure drop through one axial period. Agreement of the energy budget tests internal consistency only.

## Sustained pressure balance

[The same channel integration](../pkg/flow/reference/gradient_tests.blood) runs with two loads. A transverse acceleration of W²/P balances a linear pressure gradient. The axial speed W, pitch P, molecular viscosity, CFL 0.5, full trace upwinding and averaging over passages 8 to 16 match the original check. The ordinary discretization samples the acceleration at edge midpoints. The split solves for χ once and applies the projected response including its pressure impulse at each stage.

The second channel mesh alternates the diagonal in neighboring squares and displaces interior vertices by ±0.10 cell across the flow and ±0.28 cell along it. The two walls stay straight and the periodic seams coincide. Both grids keep the original 2,000-step cap.

| Mesh | n | Steps | RMS speed error (m/s) | Adjacent force error | Trace force error | Upwind loss (W/m) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Straight, ordinary | 8 | 330 | 0.48238 | 11.11% | — | 4.6613 |
| Straight, ordinary | 16 | 662 | 0.24109 | 5.55% | — | 2.3289 |
| Straight, ordinary | 32 | 1324 | 0.12044 | 2.78% | — | 1.1626 |
| Straight, split | 8 | 330 | 3.76e−14 | 8.33% | 4.88e−15 | 8.44e−28 |
| Straight, split | 16 | 662 | 1.42e−13 | 4.17% | 3.55e−15 | 1.38e−26 |
| Straight, split | 32 | 1324 | 3.44e−13 | 2.08% | 5.64e−14 | 6.68e−26 |
| Skew, ordinary | 8 | 488 | 0.53669 | 9.59% | — | 4.0903 |
| Skew, ordinary | 16 | 968 | 0.27577 | 4.78% | — | 1.9750 |
| Skew, ordinary | 32 | 1935 | 0.14316 | 2.38% | — | 0.9685 |
| Skew, split | 8 | 482 | 1.32e−13 | 8.33% | 1.60e−14 | 1.75e−26 |
| Skew, split | 16 | 964 | 1.98e−13 | 4.17% | 1.98e−14 | 1.06e−25 |
| Skew, split | 32 | 1930 | 3.22e−13 | 2.08% | 2.22e−15 | 7.88e−25 |

Force errors are relative to the analytical load magnitude. The split reproduces cell pressure for a linear field. The adjacent-cell estimate retains the expected 2/(3n) offset from the wall. Restoring the gradient pressure on each wall edge reduces this error to roundoff.

The ordinary skew cases **fail** both original 10⁻¹⁰ checks. From n = 8 to 32 the dimensionless reaction error falls from 1.91e−5 to 2.57e−6. The magnitude of the unwanted axial acceleration is 2.44e−5, 1.26e−7 and 8.88e−7 in units of W²/P. The table reports those runs for diagnosis. All six split cases meet both checks with errors below 4e−13.

The [other checks](../pkg/flow/reference/drive_balance_tests.blood) combine the transverse gradient with an axial acceleration of 0.75. Both meshes return the uniform axial response and zero transverse response. On the actual blade mesh a quadratic periodic pressure supplies an affine acceleration. Evaluating that acceleration at each centroid integrates its cell mean exactly. The test compares the reconstructed pressure to exact edge means including the blunt base and checks residual speed below 10⁻⁹.

## Unit axial response on the blade

The table uses the no-slip blade. The middle columns give mean discharge speed per unit acceleration impulse. The last column gives the work of the split load against its own projected velocity, divided by the full periodic rectangle area. The reconstructed flux satisfies the separate h identity above.

| H | Ordinary | Split | Discrete edge work per area |
| ---: | ---: | ---: | ---: |
| 16 | 0.927034 | 0.917881 | 0.915340 |
| 32 | 0.924292 | 0.919572 | 0.918776 |
| 64 | 0.923007 | 0.920034 | 0.919774 |
| 128 | 0.922166 | 0.920161 | 0.920069 |

The additional [scalar solve](../pkg/math/sparse.blood) runs once per mesh for the axial source. It requests a relative tolerance of 10⁻¹³. The solver's roundoff bound governs the final residual, which ranges from 2.72e−12 at H16 to 7.49e−11 at H128. Iteration counts are 249, 484, 938 and 1,839 respectively.

## Driven blade

The [no-slip](cascade-reference.md#matched-16-passage-runs) and [slip](cascade-slip.md) baselines use the 189 mm section, design inlet, 256 probes, full trace upwinding and passages 8–16 of a 16-passage run. Each split case starts from the ordinary projected initial state. Only the load used to enforce axial discharge changes during integration. Adjacent and trace estimates use the same trajectory. Drift compares passages 8–12 against 12–16 with the late value as denominator.

| Wall | H | CFL | Ordinary CL / CD | Split adjacent CL / CD | Split trace CL / CD | Split adjacent drift CL / CD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| No slip | 16 | 0.5 | 0.44100 / 0.12124 | 0.43615 / 0.12075 | 0.43622 / 0.12080 | 3.07% / 1.13% |
| No slip | 16 | 0.25 | 0.44094 / 0.12123 | 0.43619 / 0.12076 | 0.43626 / 0.12080 | 3.07% / 1.14% |
| No slip | 32 | 0.5 | 0.80794 / 0.14758 | 0.98812 / 0.16349 | 0.98805 / 0.16352 | 0.34% / 6.00% |
| No slip | 32 | 0.25 | 0.85701 / 0.15393 | 0.93230 / 0.14985 | 0.93224 / 0.14988 | 14.32% / 20.88% |
| No slip | 64 | 0.5 | 1.02448 / 0.12930 | 0.76057 / 0.14121 | 0.76053 / 0.14122 | 49.23% / 9.11% |
| No slip | 64 | 0.25 | 1.02116 / 0.11670 | 1.01412 / 0.10756 | 1.01405 / 0.10758 | 9.75% / 23.53% |
| Slip | 16 | 0.5 | 0.80770 / 0.14892 | 0.87491 / 0.14635 | 0.87509 / 0.14643 | 0.77% / 6.76% |
| Slip | 16 | 0.25 | 0.78011 / 0.14052 | 0.87094 / 0.14629 | 0.87111 / 0.14636 | 0.0536% / 6.68% |
| Slip | 32 | 0.5 | 0.85672 / 0.06096 | 0.87451 / 0.06140 | 0.87444 / 0.06143 | 3.06% / 5.51% |
| Slip | 32 | 0.25 | 0.86930 / 0.06028 | 0.84049 / 0.05961 | 0.84042 / 0.05963 | 4.53% / 0.34% |
| Slip | 64 | 0.5 | 1.29449 / 0.02576 | 1.29691 / 0.02549 | 1.29682 / 0.02551 | 0.0032% / 0.0153% |
| Slip | 64 | 0.25 | 1.29449 / 0.02576 | 1.29691 / 0.02549 | 1.29682 / 0.02551 | 0.0032% / 0.0153% |

At CFL 0.5 the no-slip lift change reverses sign between H32 and H64. On H64 the early and late split means are 0.91646 and 0.61412. Their difference exceeds the change from the ordinary mean. Halving the initial CFL lowers split CL and CD by 5.65% and 8.34% on H32. On H64 it raises CL by 33.34% and lowers CD by 23.83%. These changes include sampling different wake histories.

For slip, halving the initial CFL changes CL and CD by 3.89% and 2.93% on H32 and by less than 0.000006% each on H64. Refining H32 to H64 at CFL 0.5 still changes CD by 141% of its fine value.

### Work and reaction

The first four numerical columns after the step count give W/m. Δwork subtracts the ordinary mass load evaluated on the **same split trajectory** from the assembled work. The gap is the norm of traction minus reaction, with the mean axial gradient times blade area added to the periodic reaction. The gradient equals minus the cut work divided by pitch, axial period and axial speed.

| Wall | H | CFL | Steps | Assembled work | Cut work | Δwork | Upwind loss | Gap adjacent → trace (N/m) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| No slip | 16 | 0.5 | 24665 | −111.209 | −111.268 | −0.166 | 106.50 | 0.1119 → 0.1105 |
| No slip | 16 | 0.25 | 49325 | −111.213 | −111.272 | −0.166 | 106.49 | 0.1119 → 0.1105 |
| No slip | 32 | 0.5 | 59267 | −225.185 | −225.411 | −0.400 | 90.30 | 0.0244 → 0.0262 |
| No slip | 32 | 0.25 | 115866 | −216.878 | −217.073 | −0.368 | 83.60 | 0.0238 → 0.0256 |
| No slip | 64 | 0.5 | 147654 | −181.941 | −182.067 | −0.116 | 71.79 | 0.0128 → 0.0136 |
| No slip | 64 | 0.25 | 282869 | −242.260 | −242.390 | −0.179 | 61.21 | 0.0193 → 0.0207 |
| Slip | 16 | 0.5 | 31546 | −208.075 | −208.496 | −0.861 | 101.87 | 0.0537 → 0.0514 |
| Slip | 16 | 0.25 | 63150 | −207.346 | −207.756 | −0.852 | 102.62 | 0.0536 → 0.0513 |
| Slip | 32 | 0.5 | 85372 | −225.563 | −225.849 | −0.275 | 45.15 | 0.0509 → 0.0527 |
| Slip | 32 | 0.25 | 169076 | −218.637 | −218.892 | −0.255 | 44.84 | 0.0504 → 0.0522 |
| Slip | 64 | 0.5 | 199260 | −316.242 | −316.629 | −0.278 | 16.55 | 0.0452 → 0.0466 |
| Slip | 64 | 0.25 | 398516 | −316.242 | −316.629 | −0.278 | 16.55 | 0.0452 → 0.0466 |

All split early, late and mean momentum residuals are below 2e−11 N/m. Mean energy residuals are below 2e−11 W/m. Restoring the drive pressure trace changes CD by less than 0.00008 and slightly widens the traction gap on H32 and H64. A closed budget does not establish convergence of either force estimate. The exact channel balance addresses one source of error. The results do not justify changing the default blade calculation or using it for physical validation.

## Reproduction

Run `blood test --release -k "fitted drive" --slowest 7` and `blood test --release -k "fitted gradient" --slowest 3`. The short driven test checks the unmodified replay against `solve_fitted` on both walls, then checks the split work and momentum balances.

<details>
<summary>Measure the controls and full blade cases</summary>

The long runs are outside the test suite. The H64 half-step trials alone took about 11 minutes with no slip and 17 minutes with slip on one thread. Start at the repository root. The temporary workspace enables output only for its test copy.

The code prints all split cases and repeats the ordinary H16 and H32 half steps. The other ordinary cases come from the linked baseline tables. Multiply `cut_work_w_m` by minus the corresponding `correction` to obtain the axial force to add to the periodic reaction.

```sh
(
set -e
mkdir -p target
base=$(mktemp -d target/drive.XXXXXX)
mkdir "$base/pkg"
cp -R pkg/flow pkg/math "$base/pkg/"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > "$base/workspace.blood"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$base/pkg/flow/package.blood"
cd "$base"
cat > pkg/flow/reference/report_tests.blood <<'END'
namespace bw.flow
test "print drive measurements" {
    provide { std.sys.SystemStdio } {
        for n in [8u64,16,32] {
            for skew in [false,true] {
                for split in [true,false] {
                    let t = gradient_measure(n,split,skew)?
                    std.sys.Stdio.eprintln("n=$n skew=$skew split=$split steps=${t.steps} speed=${t.speed} adjacent=${t.pressure} trace=${t.traced} upwind=${t.upwind} reaction=${t.reaction} drive=${t.axial_drive}")
                }
            }
        }
        let unit = bw.math.Vec2.new(0.0,1.0)
        for h in [16u64,32,64,128] {
            let s = fitted_case(h)
            let g = fitted_mesh(s)?
            let p = fitted_projection(g)?
            let raw = p.discharge
            let load = drive_load(g,Vec.filled(g.cells.len(),unit))?
            drive_response(g,load,mut p)
            let area = g.pitch*g.height
            let edge = drive_power(p.response,load.force)/area
            let blade = area
            for t in g.cells { blade -= t.area }
            let factor = blade/(area*s.axial_m_s)
            std.sys.Stdio.eprintln("H$h ordinary=$raw split=${p.discharge} edge=$edge correction=$factor iterations=${load.iterations} residual=${load.residual}")
        }
        for h in [16u64,32,64] {
            for slip in [false,true] {
                for cfl in [0.5f64,0.25] {
                    let s = fitted_case(h)
                    s.laplacian_slip = slip
                    s.cfl = cfl
                    if cfl == 0.25 && h < 64 {
                        let b = drive_trial(s,false)?
                        std.sys.Stdio.eprintln("ordinary H$h slip=$slip cfl=$cfl ${std.json.encode(b)}")
                    }
                    let t = drive_trial(s,true)?
                    std.sys.Stdio.eprintln("H$h slip=$slip cfl=$cfl ${std.json.encode(t)}")
                }
            }
        }
    }
}
END
BLOOD_THREADS=1 nice -n 10 blood test --release -k "print drive measurements" --show-output --timeout 4200
)
```

</details>
