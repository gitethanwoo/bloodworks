# Does fitted drag depend on the initial edge velocities?

**Changing only the initial edge tangents cut the H64 to H128 drag difference by 30%.** The drop in CD was 0.07690 with the ordinary start and 0.05380 with the changed start. Relative to the finer result these are 146.7% and 92.4%. Both exceed the [5% mesh limit](fitted-study.md#interpret-the-result).

The runs use the [189 mm section and operating point](cascade-reference.md#same-physical-inputs), 256 probes, no-slip walls, trace transport, full upwinding and target CFL 0.5. Each run spans 16 passages of the blade pitch relative to the inlet. The means cover passages 8–16, with early and late windows of 8–12 and 12–16.

**Ordinary** starts from the projected uniform inlet. **Average** applies the [fixed-flux startup](fitted-drag.md#same-fluxes-different-initial-tangents) once, replacing each unconstrained edge tangent by the area-weighted average of its adjacent Raviart–Thomas (RT0) velocities. This leaves all edge fluxes, the carrier velocity, discharge and fixed wall values unchanged to roundoff. Each run then uses the same solver and adapts its own time steps.

| H | Start | Steps | CL | CD | Early / late CD | Jump loss (W/m) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 64 | Ordinary | 129,638 | 1.02448 | 0.12930 | 0.12407 / 0.13434 | 63.16 |
| 64 | Average | 132,802 | 1.02928 | 0.11204 | 0.14885 / 0.07620 | 62.63 |
| 128 | Ordinary | 318,053 | 1.12803 | 0.05241 | 0.05228 / 0.05253 | 25.63 |
| 128 | Average | 311,721 | 1.13568 | 0.05824 | 0.05683 / 0.05960 | 28.58 |

Both ordinary reports matched the archived [fitted controls](cascade-reference.md#reproduce-the-comparison) byte for byte. The comparison below uses Average minus Ordinary. Relative changes divide by Ordinary. Station differences are RMS differences of the time-mean velocity vectors over the 256 probes. Cp uses 65 fixed probes at 1.030835 mm from the section.

| H | ΔCD | Relative ΔCD | Early / late ΔCD | Cp RMS | Upstream / wake RMS (m/s) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 64 | −0.01727 | −13.35% | +0.02477 / −0.05813 | 0.0574 | 0.1185 / 0.9749 |
| 128 | +0.00583 | +11.13% | +0.00455 / +0.00706 | 0.0365 | 0.0400 / 0.4277 |

At H64 the change reverses sign between windows. At H128 the two runs individually pass the 5% drag drift check, with early-to-late differences of 0.48% and 4.65% relative to late CD. They still differ by 11.13% in mean drag. All four runs exceed the 2% limit on quarter-point wall-normal RMS speed.

## When the trajectories separate

Let δq be the ordinary minus average Crouzeix–Raviart (CR) edge field. The overlap ⟨δq(0),δq(t)⟩ / ‖δq(0)‖² measures the component along the initial perturbation, using one third of each incident triangle's area as edge weight. CR and RT0 columns give vector RMS differences over the fluid in m/s. Snapshots interpolate accepted endpoints without changing the time steps. Quarter boundaries use the exact accepted fields.

| Passage | H64 overlap | H64 CR | H64 RT0 | H128 overlap | H128 CR | H128 RT0 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 1.000 | 1.620 | 0.000 | 1.000 | 1.624 | 0.000 |
| 0.01 | 0.286 | 0.694 | 0.532 | 0.166 | 0.610 | 0.579 |
| 0.25 | −0.008 | 0.561 | 0.558 | −0.009 | 0.570 | 0.568 |
| 1 | 0.004 | 0.586 | 0.560 | −0.002 | 0.840 | 0.834 |
| 4 | −0.060 | 2.735 | 2.690 | 0.030 | 2.897 | 2.877 |
| 8 | 0.024 | 4.724 | 4.671 | 0.029 | 2.981 | 2.962 |
| 12 | 0.112 | 6.095 | 6.075 | −0.037 | 3.151 | 3.148 |
| 16 | 0.033 | 5.384 | 5.347 | −0.026 | 3.007 | 2.997 |

The initial RT0 difference is below 1.5 × 10⁻¹⁵ m/s on both meshes. By a quarter passage, the overlap magnitude has fallen below 1%, yet the carriers already differ by about 0.56 m/s. The subsequent growth shows that startup differences can spread into the advecting flow. The two short records at each resolution establish sensitivity to the initial state. They cannot establish a long-time mean or assign a fraction of the mesh error to startup.

## Reproduce the comparison

Run the [small history test](../pkg/flow/reference/drag_history_tests.blood) with `blood test --release -k 'fitted drag history'`. The long jobs used a separate copy of [the full solver](../pkg/flow/reference/fitted.blood) instrumented at the same points. It saved the complete reports, including control planes, and additional half-passage observations. To reproduce the tables using the test harness, run the following in the repository root. The two larger job limits apply only to a temporary copy. The step cap matches the production solver. The four runs took about 2 h 40 min in total on one core with Blood 0.0.25.

<details>
<summary>Run the four histories on one core</summary>

```sh
(
set -eu
mkdir -p target
w=$(mktemp -d target/history.XXXXXX)
mkdir -p "$w/pkg/flow/reference"
cp -R pkg/math "$w/pkg/"
cp pkg/flow/*.blood "$w/pkg/flow/"
cp pkg/flow/reference/*.blood "$w/pkg/flow/reference/"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > "$w/workspace.blood"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$w/pkg/flow/package.blood"
p=pkg/flow/reference/drag_history_tests.blood
sed 's/s.panels > 32/s.panels > 128/;s/steps >= 150000/steps >= 2_000_000/' "$p" > "$w/$p"
cd "$w"
cat >> "$p" <<'END'

test "print paired passage histories" {
    provide { std.sys.SystemStdio } {
        for h in [64u64,128] {
            let s = fitted_case(h)
            let g = fitted_mesh(s)?
            let inlet = bw.math.Vec2.new(s.tangential_m_s,s.axial_m_s)
            let op = fitted_transport(g,inlet,s.fluid.viscosity_pa_s/s.fluid.density_kg_m3,1.0,true,true)?
            let a = drag_run(s,g,op,.Inlet)?
            let b = drag_run(s,g,op,.Average)?
            std.sys.Stdio.eprintln("H$h ordinary ${a.steps} ${a.mean.lift} ${a.mean.drag} ${a.early} ${a.late} ${a.jump}")
            std.sys.Stdio.eprintln("H$h average ${b.steps} ${b.mean.lift} ${b.mean.drag} ${b.early} ${b.late} ${b.jump}")
            let up = drag_profile(a.field.upstream,b.field.upstream)
            let wake = drag_profile(a.field.wake,b.field.wake)
            let square: f64 = 0.0
            for i in 0..a.field.pressure.len() {
                square += (a.field.pressure[i].cp-b.field.pressure[i].cp).pow(2.0)
            }
            let cp = (square/a.field.pressure.len().to_f64()).sqrt()
            std.sys.Stdio.eprintln("upstream $up wake $wake Cp $cp")
            std.sys.Stdio.eprintln(std.json.encode(drag_compare(s,g,a,b)?))
        }
    }
}
END
BLOOD_THREADS=1 nice -n 15 blood test --release -k "print paired passage histories" --show-output --timeout 28800
)
```

</details>
