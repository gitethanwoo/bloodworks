# Interior momentum in the 16-passage Cartesian cascade

**The measured change in momentum inside the blade is too small to explain the change in drag with grid refinement.** This check isolates endpoint storage. It cannot tell how much the fictitious fluid changes the exterior solution through pressure, transport or viscosity.

The [observer](../pkg/flow/cascade_window_tests.blood) records the complete velocity at 8, 12 and 16 passages and integrates both accepted Heun stages from passage 8 to 16. The [section at radius 189 mm](cascade-reference.md#same-physical-inputs) uses the contour wall, zero explicit friction, spacing 1.25, phase zero, upwind transport and CFL 0.35. The averaging interval is 0.035890534 to 0.071781068 s.

## Force from the two planes

N is cells per pitch. The [strip balance](cascade-stations.md) uses the same two cuts at 4.656077 and 101.968923 mm on every mesh. Let S be endpoint momentum change divided by time in this strip. C and T are wake minus upstream convective flux and viscous traction on the actual staggered grid. Π is the integral of the periodic pressure rise. The strip occupies fraction f = 0.368757629 of the box. Axial storage and axial viscous flux difference vanish by discrete continuity.

```text
pitch force X = Sx + Cx − Tx
axial force Z = (Cz + Π) / (1 − f)
```

This calculation uses every pressure cell at the cuts and requires no reported force or drive. All entries except N are N/m of span, with forces on the fluid.

| N | Sx | Tx | Cx | Cz | Π | X | Z |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | −0.010571 | −0.000266 | −12.248642 | 4.963924 | 10.850319 | −12.258948 | 25.052568 |
| 256 | 0.003438 | 0.000040 | −12.079002 | 1.040407 | 17.693571 | −12.075603 | 29.677948 |
| 384 | −0.006145 | −0.000005 | −12.403335 | 0.540401 | 19.298603 | −12.409476 | 31.428504 |

The two reconstructed components agree with the reported forces within 5 × 10⁻¹³ N/m. The largest absolute Sz and Tz are below 8 × 10⁻¹⁴ and 3 × 10⁻¹⁹ N/m respectively. The pressure ramp contributes f Z = 9.23833, 10.94397 and 11.58950 N/m, once per balance. For comparison, [whole-box pitch storage](cascade-budget.md#separate-the-terms-over-16-passages) is −0.03883, 0.00395 and 0.01451 N/m. Substituting those values for Sx would spoil the agreement.

## How the sampled traverses differ

All three runs also sample **256 fixed points** per traverse. At N128 the ordinary report uses 128 probes. The observer interpolates 256 values only on the two planes, leaving the [skin probes and public limits](cascade-field.md#hold-the-physical-probes-fixed) unchanged. N256 and N384 use 256 probes in the ordinary reports too.

Write δ for the discrete strip term minus the sampled term. The [profiles](cascade-field.md#velocity-and-momentum) average products of interpolated velocities at step endpoints. Their momentum term is ρ (U, w) ΔQ − ΔD, including the sampled discharge difference ΔQ and deficit difference ΔD. The strip uses the two stage inputs and numerical fluxes. Pressure uses the same stage weights for both. The residual of reported force minus the profile estimate is (Sx − Tx + δCx, δCz + δΠ). The mean pressure ramp cancels in δΠ.

| N | δCx | δCz | δΠ | Pitch residual | Axial residual |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 128 | 0.004605 | 0.078799 | 0 | −0.005701 | 0.078799 |
| 256 | 0.003548 | 0.002525 | 0 | 0.006946 | 0.002525 |
| 384 | 0.001745 | 0.006668 | −1.392 × 10⁻⁹ | −0.004395 | 0.006668 |

At N128 and N256 the samples integrate the linear pressure interpolant over each pitch exactly. At N384 the samples can miss pressure variation. The resulting pressure integration error was under 1.4 × 10⁻⁹ N/m. Almost all the axial residual there comes from the convective term. This comparison isolates differences in the estimators on the same numerical flow.

## Momentum inside the blade

For the fixed region B bounded by the Hermite skin and straight base, define the storage rate as ρ times the area integral of the velocity change divided by elapsed time. Its units are N/m. Two estimates use the same endpoint fields.

- The **spline** interpolates a divergence-free velocity. This lets us compute its area integral from the [boundary first moment](cascade-stations.md#what-could-the-fictitious-fluid-contribute). A separate calculation integrates each component's spline in x, then integrates its primitive against −dz around the clockwise boundary. This second formula also works for a velocity with nonzero divergence.
- The **clipped cells** use each face velocity as a constant over its staggered control volume. Clipping both sets of volumes to B partitions the same momentum representation used for S. Its jumps at cell edges can give different interior means.

The following storage rates are in **µN/m**. Each pair gives pitch then axial. Early covers passages 8–12 and late covers 12–16. The full-window rate is their average.

| N | Early spline | Late spline | Full spline | Full clipped |
| ---: | ---: | ---: | ---: | ---: |
| 128 | 0.341, −0.330 | 0.038, 0.022 | 0.189, −0.154 | −2.223, −0.613 |
| 256 | −3.312, −6.774 | −0.658, −3.364 | −1.985, −5.069 | −32.146, −50.935 |
| 384 | −1.148, 1.154 | −1.674, −0.068 | −1.411, 0.543 | −3.225, 1.023 |

The clipped N384 estimate illustrates cancellation. Its early and late pairs are (−31.93, −36.29) and (25.48, 38.34) µN/m.

We used 1,024 intervals on each of the 64 skin segments and on the base. The area is 299.18697 mm². From 512 to 1,024 intervals, the full-window vector changed by less than 9 × 10⁻¹³ N/m for the spline and 1.6 × 10⁻¹¹ N/m for the clipped cells. The two spline integrals agree to 6 × 10⁻¹² N/m. Over all nine endpoints the largest absolute net flux through the closed contour was 3.934 × 10⁻¹³ m²/s. Opposing fluxes can cancel, so this last value does not bound local leakage.

## Scale of the effect

On each grid, fix the [mixed-out velocity](cascade-budget.md#recover-axial-force-without-the-reported-drive) (u, w) at the reported force. The magnitude of the projection of interior storage onto either coefficient axis is bounded by

```text
‖S_inside‖ / (½ ρ c (u² + w²))
```

Use the larger of the two estimates on each grid. This gives 2.1183 × 10⁻⁶ at N256 and 1.1992 × 10⁻⁷ at N384. Even adding the magnitudes gives less than 0.019% of the CD change of 0.0120243. As a check on the choice of axes, evaluate the coefficient formula again at (X, Z) ± S_inside, including the change in u. The sum of the larger absolute CD shifts at the two grids is 1.634 × 10⁻⁶. The sum for the N128 to N256 pair is 1.631 × 10⁻⁶, against a CD change of 0.06245.

Explaining the [N256 to H64 force gap](cascade-stations.md#what-could-the-fictitious-fluid-contribute) by storage alone would require interior mean velocity changes of hundreds of m/s. The clipped N256 changes here are (−0.00320, −0.00507) m/s.

These estimates isolate the measured endpoint term. The spread between representations shows how the definition of interior momentum affects the result. It cannot bound the error in the true flow. Momentum exchange across the skin, pressure and viscous coupling to the interior, and error in the exterior solution remain unresolved.

## Reproduce

Run `blood test --release -k "cascade window"` for the short checks on sampling, signed storage, cancellation, clipping and the spline primitive. The [station tests](../pkg/flow/cascade_station_tests.blood) exercise the two-stage balance on shorter physical runs.

The 16-passage runs matched the [archived upwind rows](cascade-studies.csv) at `e37d8d6` exactly in total steps, both mean forces and the three pairs of CL and CD. The ordinary result matched byte for byte against a separate run without the observer at N128 and against saved 256-probe reports at N256 and N384.

<details>
<summary>Repeat the full runs</summary>

From the workspace root with Blood on PATH, run this shell block. It copies the two packages under `target`, adds test output capability only in the copy and instruments a test-only copy of `run_cascade`. The three observation runs took about 36, 291 and 1,473 seconds here, one thread each. Run only the first grid for a quicker check.

```sh
(
set -eu
export BLOOD_THREADS=1
unset BLOOD_DB
mkdir -p target
d=$(mktemp -d "$PWD/target/interior.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/flow pkg/math "$d/pkg/"
cp docs/cascade-studies.csv "$d/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
awk '
/^priv fn run_cascade/ {
    print "namespace bw.flow"
    print "priv fn trial(s: CascadeStudy, fine: bool) -> (CascadeResult,WindowLog,RowGrid) fails { Error } {"
    print "    let obs = WindowLog {}"
    a++; next
}
!a {next}
/if window == 2 && s.field/ {
    print
    print "        if window == 2 { obs = window_begin(s,g,q,samples,256,mut wall.pressure)? }"
    print "        if window == 3 { obs.middle = q.clone() }"
    b++; next
}
/if s.field { collect_pressure/ {
    print "                    if stage == 0 { window_stage(g,q,dt,mut obs) }"
    print "                    else { window_stage(g,tmp,dt,mut obs) }"
    c++
}
/if s.field { collect_velocity/ {print "                collect_velocity(s,mut obs.samples,q,dt)"; d++}
/^    CascadeResult {/ {
    print "    window_finish(q,wall.pressure,mut obs)"
    print "    let result = CascadeResult {"
    e++; next
}
/^}/ {print "    (result,obs,g)"; print; f++; exit}
{print}
END {if (a!=1 || b!=1 || c!=1 || d!=1 || e!=1 || f!=1) exit 1}
' pkg/flow/cascade.blood > pkg/flow/trial_tests.blood
for n in 128 256 384
do
    ref=$(awk -F, -v n="$n" '$1=="e37d8d6" && $2=="upwind" && $5==n && (($3==256 && $4=="medium") || ($3==n && $4=="fine")) {
        print $19".0,"$27","$28","$29","$30","$34","$35","$36","$37
    }' cascade-studies.csv)
    cat > pkg/flow/record_tests.blood <<EOF
namespace bw.flow
test "record interior" {
    let s = station_case($n,0.0)
    s.pitches = 16
    s.probes = .Some(std.num.min(s.cells,256))
    let (r,obs,g) = trial(s,false)?
    let f = window_flux(s,g,obs)?
    let ref: Vec<f64> = [$ref]
    let actual: Vec<f64> = [r.steps.to_f64(),r.mean.lift,r.mean.drag,r.mean.axial_n_m,r.mean.pitch_n_m,
                           r.early.lift,r.early.drag,r.late.lift,r.late.drag]
    assert actual == ref
    assert (f.force[0]-r.mean.pitch_n_m).abs() < 1e-9
    assert (f.force[1]-r.mean.axial_n_m).abs() < 1e-9
    provide { std.sys.SystemStdio } {
        std.sys.Stdio.eprintln(std.json.encode(actual))
        std.sys.Stdio.eprintln(std.json.encode(f))
        std.sys.Stdio.eprintln(std.json.encode(r.perturbation))
        for p in [512u64,1024] {
            std.sys.Stdio.eprintln(std.json.encode(window_interior(g,s,obs,p)?))
        }
    }
}
EOF
    nice -n 13 blood test --release -k "record interior" --timeout 3600 --show-output > "$n.txt" 2>&1 || { cat "$n.txt"; exit 1; }
done
)
```

In the printed directory, each `N.txt` contains the nine reference values, the strip balance, the whole-box budget and the two interior integrations at 512 and 1,024 intervals. The first array gives steps, mean CL, CD, Z, X, then early CL, CD and late CL, CD. The strip's `steps` counts only accepted steps in the averaging window. Interior velocities are area means in m/s at 8, 12 and 16 passages.

</details>
