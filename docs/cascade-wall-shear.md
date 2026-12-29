# Viscous traction on grouped openings

**A linear shear test needs both a wall law and a velocity transfer.** On a tilted strip at N64 the [open momentum](cascade-open.md) midpoint transfer left 13.21% wall traction error even with exact normal opening speeds and an affine-exact viscous law. Recovering the transverse first moment reduced this to 8.7e−15 as a fraction. These are test-only operators. No blade drag, boundary-layer resolution or time-step convergence follows from this result.

## Forces and work

The [viscous stage](../pkg/flow/cut/shear_stage_tests.blood) uses [transport groups](cascade-groups.md) of area at least 0.5 h². Here all geometry is divided by h, so area A is in grid squares, w is length in grid units, d runs from centroid to face midpoint and m is the outward normal times w. Use the nearest periodic image on each side. U is the group mean and ν the kinematic viscosity.

Fit each velocity gradient by width-weighted least squares on differences to open neighbors and prescribed wall midpoints. Interpolate a common trace Y from the two center values by averaging, then shifting to the actual aperture midpoint with the mean of the two gradients. Prescribe Y directly at a wall. Reject deficient stencils and check closure and first moments. Compute the following for each group.

```text
H = Σ (Y − U) ⊗ m / A                  r = Y − U − H d
D = ν Σgroups [2 A |sym H|² + 2 Σsides w |r|²]
```

D is power lost per density and span. The second term uses a fixed half-grid distance to penalize departures from a linear field. It is numerical dissipation. Assign F = −∂(D/2)/∂U to groups and T = ∂(D/2)/∂Ywall to walls, differentiating through **both** reconstruction steps. Internal forces are equal and opposite. T acts on the fluid. Thus ΣF = ΣT and Σ U·F + D = Σ Ywall·T. Rigid rotation and translation have zero D. For affine data the penalty vanishes and every side gives the integrated symmetric Newtonian stress. The [controls](../pkg/flow/cut/shear_cases_tests.blood) include torque, mixed strain and the failure of two-point graph diffusion on rotation and Couette flow.

## Transfer to the staggered field

For a divergence-free linear velocity, the missing first moment at an opening of physical length ℓ is t ℓ³ ∂ₜuₙ / 12, with t a unit tangent. The [transfer](../pkg/flow/cut/shear_transfer_tests.blood) fits a plane to differences of same-axis normal speeds on the two incident groups and their open neighbors. Weight observations by aperture width and each intervening width. Add the moment to one volume integral and subtract it from the other. A one-opening chamber with no usable slope stencil fails closed.

Call `op = shear_transfer(groups.grid)?` once. Supply `(f, extra) = op.stage(speed, mean, wall, nu)?` using retained link speeds, their `piece_mean` and ordered wall midpoint velocities. For a stationary blade use zeros. Apply dt F/Aphysical to each member with the ordinary [mass adjoint](cascade-moments.md), then add dt times `extra` to the retained links. This second adjoint keeps the work of the recovered moments and contributes zero net momentum. Subtract dt ΣT from the pressure reaction for the blade load. The [single-stage checks](../pkg/flow/cut/shear_sampling_tests.blood) verify work and both momentum components after projection at N32 and both placements. They leave the existing open study unchanged.

## Tilted channels

The [strip](../pkg/flow/cut/shear_channel_tests.blood) spans x = 1/8 to 7/8 m with vertical depth 1/2 m and slope s. Let b be the perpendicular gap, η the normal distance from the lower wall divided by b and ν = 1/32 m²/s. Prescribe viscous data at end midpoints and supply exact throughflow moments at the ends separately. Unit-speed Couette flow η gives opposite wall tractions of magnitude ν/b. The tests cover slopes 1, 1/2 and −1/2 and vertical shifts 0, 3/8, 1/2 and 2⁻²⁰ cells.

For [Poiseuille flow](../pkg/flow/cut/shear_profile_tests.blood) at s = 1/2 the speed is 4η(1−η), the pressure drop per density and length is 8ν/b² and both walls exert −4ν/b along the stream. Compare exact area means, reconstructed means from exact aperture fluxes, and a stationary vector diffusion solve from rest with that constant body acceleration. The last solve has no pressure projection or discrete divergence constraint. Errors sum absolute vector differences over both tilted walls divided by their combined exact traction magnitudes. The table shows the worst across the four shifts.

| N | Exact means | Apertures | Stationary solve | Solved RMS speed error m/s | Relative power error |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 8.85% | 7.87% | 2.45% | 0.01774 | 1.77% |
| 32 | 4.41% | 3.89% | 1.05% | 0.00444 | 0.434% |
| 64 | 2.20% | 1.93% | 0.471% | 0.00111 | 0.108% |

The end treatment matters. At N64 and shift 3/8 the vertical-end traction error with exact segment averages instead of midpoint data reached 0.19655% of the tilted wall reference, just above an exploratory 8/N² check (0.19531%). Midpoint data give 0.18107%. Keep the distinction when interpreting the refinement.

## Viscous rates

The [rate check](../pkg/flow/cut/shear_rate_tests.blood) applies −h²/ν times the viscous acceleration. Its mass-weighted quadratic form reproduces D after rescaling. Exhaustive absolute row sums bound the unprojected spectral radius on small grids. Restriction to retained links and orthogonal projection at zero discharge cannot increase its maximum Rayleigh quotient. The grouped kick and the member kick differ by a pressure gradient. The test compares their projected results.

| Blade N | Before projection | Projected | Row bound, rounded up |
| ---: | ---: | ---: | ---: |
| 16 | 5.788 / 7.839 | 4.607 / 6.289 | 15.655 / 21.495 |
| 32 | 7.198 / 6.520 | 5.320 / 5.296 | 16.685 / 18.496 |
| 64 | 9.900 / 7.604 | 5.534 / 5.608 | — |
| 128 | 7.800 / 7.077 | 6.387 / 5.541 | — |

Pairs are phases 0 / 0.5. The first two columns of rates are **estimates** after 40 power iterations. The largest projected residual norm is 0.104 rounded up. Six is too small as a universal bound. The N16 strip with a retained opening of width 2⁻²⁰ h has an unprojected estimate of 5.441 and a row bound below 13.404. On full cells a transverse alternating wave decays at exactly 4ν/h², while the hidden alternating circulation still has zero loss. These checks cover viscosity alone. They cannot certify a step with advection, reset and numerical filtering.

Run `blood test --release -k 'cut wall shear' pkg/flow`.

<details>
<summary>Reproduce the numbers in an isolated copy</summary>

The pressure columns are the three traction errors, solved RMS speed error, solved power error and the two end errors. Rates with `row_bound` zero skip the exhaustive calculation.

```sh
(
set -eu
mkdir -p target
d=$(mktemp -d "$PWD/target/wall.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > pkg/flow/cut/measure_tests.blood <<'EOF'
namespace bw.flow

test "shear row measurements" {
    provide { std.sys.SystemStdio } {
        for phase in [0.0f64,0.375,0.5,1.0/1048576.0] {
            for n in [16u64,32,64] {
                let c = shear_channel(n,0.5,phase)?
                let nu = 0.03125f64
                let w = shear_ends(c)
                let direct = shear_report(c,c.parabola,w,true,nu)?
                let solved = shear_report(c,shear_steady(c,nu)?,w,true,nu)?
                let avg = shear_report(c,shear_steady(c,nu,true)?,shear_ends(c,true),true,nu)?
                let raw = shear_sampled(c,false)?
                let linear = shear_sampled(c,true)?
                let sampled = shear_sampled(c,true,true)?
                std.sys.Stdio.eprintln("linear $phase $n ${raw.traction} ${linear.traction}")
                std.sys.Stdio.eprintln("pressure $phase $n ${direct.traction} ${sampled.traction} ${solved.traction} ${solved.speed} ${solved.power} ${solved.ends} ${avg.ends}")
                if n == 16 {
                    let r = shear_rates(c.grid,true)?
                    std.sys.Stdio.eprintln("strip $phase $n ${std.json.encode(r)}")
                }
            }
        }
        for n in [16u64,32,64,128] {
            for phase in [0.0f64,0.5] {
                let g = open_blade(station_case(n,phase))?
                let d = piece_groups(g)?.grid
                let r = shear_rates(d,n <= 32)?
                let p = shear_projected(g)?
                std.sys.Stdio.eprintln("blade $phase $n ${std.json.encode(r)} ${p.estimate} ${p.residual}")
            }
        }
    }
}
EOF
BLOOD_THREADS=1 nice -n 15 blood test --release -k "shear row measurements" --show-output --timeout 60 pkg/flow
)
```

</details>
