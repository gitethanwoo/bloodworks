# Cascade time integration and mesh sensitivity

The [planar benchmark](cascade.md) still fails the mesh checks. The blade's
blunt trailing edge is narrower than one grid cell through 384 cells per
pitch. A single extra flux constraint there raised lift by 12.35% at 256
cells and 4.21% at 512 cells. [Changing skin spacing alone](#the-blunt-trailing-edge)
shifted lift by only −0.24% at 512 cells. All [acceptance limits](cascade.md#when-to-trust-the-numerics)
are unchanged.

## What changed

The contour, sharp and sheet walls start from the projection of uniform inlet
flow onto the divergence, discharge and wall constraints. A Heun step averages
the starting field with the second stage output. Starting from a penetrating
field used to leave half its normal velocity after the first step. The
initial impulse precedes the measurement window. The volume penalty still
starts from the inlet because it has no exact wall projection.

The step controller now uses both faces on each axis of every pressure cell.
For a divergence-free cell, outflow equals half the sum of the absolute face
speeds times the face area. Each staggered momentum volume averages its two
neighbours’ fluxes, so the same bound holds by the triangle inequality.
For grid spacing `h`, kinematic viscosity `nu`, pitch `P` and axial speed `w0`,
the rate in inverse seconds is

```text
U = max over cells of (max(|v_left|, |v_right|) + max(|w_bottom|, |w_top|))
rate = max(U/h + 4 nu/h², 20 w0/P)
```

The second rate bounds relaxation independently. The reported peak CFL is
the largest accepted `dt × rate` across stage inputs. Heun reserves 1% of
the requested CFL for acceleration and recomputes the predictor if its rate
exceeds the limit. Eight unsuccessful attempts return an unstable-flow error.
Rejected attempts add no work, impulse or physical time. The limited Euler
path has one stage. This check bounds flux and relaxation rates and gives
no stability guarantee for the high-order reconstruction.

The cosine fringe uses separate positions for the two velocities, half a cell
apart. Both reset and optional quadratic traction now use the stage input,
as advection and diffusion do. For pure relaxation with `x` equal to the
local relaxation rate times `dt`,
Heun multiplies the deviation from equilibrium by `1 − x + x²/2`.
The old split update gave `(1 + (1 + x)⁻²)/2`, which has a quadratic
coefficient of 3/2 instead of 1/2. The [stage tests](../pkg/flow/cascade_stage_tests.blood)
check decay against the exponential, the face offsets, force under reversed
provisional flow, a rejected predictor and a corner where the old speed
estimate was 1 m/s but the outflow of a momentum volume reached 1.125 m/s.

## Matched runs

These runs use the 189 mm CAD section at design speed, contour wall, upwind
transport, zero explicit traction and 16 passages. They discard passages
1–8, then compare 9–12 and 13–16. Each baseline uses CFL 0.35, phase 0
and target spacing 1.25 cells.

- **Earlier** uses `49869cbb1218889ef84884795cc5aa7817768f2a`. Its peak CFL
  omits the second stage.
- **Corrected** uses `e37d8d62b81d3cf7ae444d0e2521af859d305686`. This adds the
  time integration fixes and optional field sampling. Both revisions use
  the same point weights, before the [arc-length correction](#curved-wall-quadrature).

| Solver | Cells per pitch | Steps | CL | CD | Between-point RMS (m/s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Earlier | 32 | 2,521 | 0.487095 | 0.160700 | 1.2645 |
| Earlier | 64 | 5,502 | 0.845357 | 0.134157 | 0.9487 |
| Earlier | 128 | 12,202 | 0.980291 | 0.096157 | 0.5804 |
| Earlier | 256 | 25,149 | 1.126401 | 0.033697 | 0.2351 |
| Earlier | 512 | 54,814 | 1.243841 | 0.016597 | 0.2254 |
| Corrected | 32 | 2,634 | 0.486983 | 0.160597 | 1.2645 |
| Corrected | 64 | 5,771 | 0.848077 | 0.134234 | 0.9492 |
| Corrected | 128 | 12,848 | 0.980374 | 0.096163 | 0.5805 |
| Corrected | 256 | 25,453 | 1.126360 | 0.033709 | 0.2351 |
| Corrected | 512 | 55,524 | 1.244247 | 0.016477 | 0.2248 |
| Corrected | 96 | 8,310 | 0.888072 | 0.073607 | 0.7768 |
| Corrected | 192 | 19,097 | 1.084334 | 0.052207 | 0.2925 |
| Corrected | 384 | 40,370 | 1.197369 | 0.021685 | 0.2137 |

The last three rows form a separate doubling sequence. Its absolute drag
increments grow from 0.02140 to 0.03052. Interleaving the sequences also
reveals a reversal. Drag rises from 0.073607 to 0.096163 between 96 and
128 cells. The two sequences give no common order of convergence.

| 128-cell change | Earlier CL | Earlier CD | Corrected CL | Corrected CD |
| --- | ---: | ---: | ---: | ---: |
| Mesh, from 64 | 13.76% | 39.52% | 13.49% | 39.59% |
| Half CFL | 0.00022% | 0.00023% | 0.00237% | 0.00073% |
| Half-cell shift | 3.72% | 1.98% | 3.73% | 1.99% |
| Marker spacing, 1.25 to 1 cell | 1.19% | 14.94% | 1.18% | 14.94% |
| Baseline drift | 0.122% | 0.030% | 0.109% | 0.029% |

Both versions also fail the shrinking drag increment and the normal velocity
check on the shifted grid. On the corrected 128-cell baseline, advection
removes 32.08 W/m, including 17.17 W/m around the blade. Viscosity removes
2.11 W/m. The numerical work and placement sensitivity warrant further
spatial resolution tests before interpreting the load physically.

```sh
blood test --release -k cascade
blood build bw.main --release -o ./target/bw
./target/bw cascade --study --set grid=64 --set pitches=16 --json
./target/bw cascade --study --set grid=128 --set pitches=16 --json
```

Both studies should exit 1. The [older results](cascade-results.csv) use
the earlier time integration. Keep all grids and sensitivity cases in a
study on one revision and use matching physical windows.

## A spatial advection check

`--set transport=dissipative` selects a two-stage alternative to the default
`upwind`. In Blood set `CascadeStudy.dissipative` to true and leave `limited`
false. The alternative prevents the **spatial advection operator** from
adding kinetic energy on a periodic divergence-free field. It retains the
same uniform-speed flux in either direction. Individual faces can still
return energy. The time integration, drive, reset, wall and viscous work
remain separate terms in the measured balance.

Consider the face between samples `qᵢ` and `qᵢ₊₁`. Let `a, b, c` be the three
forward differences centred on that face and its two neighbours, with
`b = qᵢ₊₁ − qᵢ`. Let `L, U, R` be the corresponding signed carrier speeds.
The momentum flux is

```text
F = U (qᵢ + qᵢ₊₁)/2
  + ((L+U) a − (U+R) c)/24
  + ((|U|+|R|) (c−b) − (|L|+|U|) (b−a))/24
```

The contribution to spatial energy loss is `−b F` times `dt/h`. The centred
term vanishes when summed across both axes because the carrier is
divergence-free. The `a b` and `b c` terms of the second line cancel between
adjacent faces. Shifting the first difference of the last line by one face
leaves a sum of `(|L|+|U|) (b−a)²/24` on each periodic line. With constant
positive speed, the last two lines reduce to `−U (b−a)/6`. Negative speed
gives `−U (c−b)/6`.

The [regression](../pkg/flow/cascade_dissipation_tests.blood) forms a discrete
curl of `cos(x+z) + cos(x) − cos(2x+z)/4` plus uniform flow `(1.25, 2.5)`
on a 128 × 256 periodic grid of pitch 2π. The original variable-speed flux
adds energy even though both carrier components are positive. The alternative
matches an independent sum of squared differences for forward, reversed
and mixed-sign carriers. Both methods meet the same moving-vortex accuracy
and momentum tests.

```sh
./target/bw cascade --study --set grid=128 --set pitches=16 --set transport=dissipative --json
```

On the same 16-passage windows this command also exits 1.

| Transport | 128-cell CL | CD | Mesh CL | Mesh CD | Shift CL | Spacing CD |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Upwind | 0.980374 | 0.096163 | 13.49% | 39.59% | 3.73% | 14.94% |
| Dissipative | 0.980011 | 0.101567 | 12.01% | 39.59% | 4.21% | 12.03% |

The alternative's half-CFL changes are 0.0141% in lift and 0.0047% in drag.
Its mesh, shrinking drag increment, shifted lift, shifted between-point
normal velocity and spacing drag checks still fail. Nonnegative advection
loss alone does not establish more accurate forces.

## Resolving the blade profile

The [CAD samples](../app/bw/fan01_sections.blood) put the trailing endpoints
0.30494 mm apart. The circle through zero-based samples 31, 32 and 33
has radius 0.46974 mm. This estimates the local scale around the nominal
nose. It is sensitive to sample choice. Using 30, 32 and 34 gives 0.52011 mm.

| Cells per pitch | Cell (mm) | Three-point radius (cells) | Blunt base (cells) |
| ---: | ---: | ---: | ---: |
| 96 | 1.37445 | 0.342 | 0.222 |
| 128 | 1.03084 | 0.456 | 0.296 |
| 192 | 0.68722 | 0.684 | 0.444 |
| 256 | 0.51542 | 0.911 | 0.592 |
| 384 | 0.34361 | 1.367 | 0.887 |
| 512 | 0.25771 | 1.823 | 1.183 |

### Curved wall quadrature

Each panel's quarter points use the cumulative length `s` of the input
polygon as the parameter of the Hermite curve `r(s)`. Between input
samples the curve can stretch or contract. Normal velocity RMS and optional
tangential traction now use the physical length element `|r′(s)| ds`.
The [right-angle test](../pkg/flow/cascade_tests.blood) checks the weighted
normal against a polynomial derivative. The integrated flux constraint
still follows from the endpoints alone.

The correction in `bd145f8c4a72a3b5784cfd0259ffd838d430c5a5` changed
the 128-cell baseline between-point RMS from 0.58045 to
0.57978 m/s. All six mean forces were identical with `cf=0`. In a separate
64-cell comparison (`--field --json`, 16 passages, zero traction), the
outputs from `e37d8d6` and `a0142493dd2d05c3ef2f9df30811ccbe2f50a0a0`
differed only in `between_rms_m_s`. The sampled pressure and wake
velocities were byte-identical. Nonzero traction uses the new weights in
the update. At 64 cells with `cf=0.00365` the lift changed from 0.84556848
to 0.84556833 and drag from 0.13545538 to 0.13545548. The following nose
and spline diagnostics used the earlier point weights and zero explicit
traction.

### Sensitivity to the nose

One diagnostic run kept the corrected upwind method, the same contour,
panel count and trailing-edge treatment. It moved the nearest panel
boundary to the nominal nose and redistributed the other boundaries at
equal intervals on each skin. At 128 cells the nose originally lay 51.5625
panels along the 102 skin panels, so the diagnostic assigned 52 panels to
the first skin and 50 to the second. The periodic translation stayed fixed.

The 16-passage lift and drag changed to 1.031815 and 0.064045. The shifted
lift sensitivity fell to 1.63% and between-point RMS fell from 0.5805 to
0.4177 m/s on the unshifted grid. The 64-to-128 drag change rose to 72.43%
and spacing still changed drag by 8.38%. This large effect at fixed panel
count is a reason to resolve the nose in future comparisons. The diagnostic
placement was discarded. Neither these trials nor the energy identity
validate a physical wall model.

### Spline smoothness

A second diagnostic raised both cardinal spline degrees by two to quintic
along and quartic across each component. The filter `[−1, 14, −1]/12`
on both axes cancels the added second moment of 1/6 cell². Three-point
Gauss quadrature integrates each polynomial interval of the transverse
kernel. The diagnostic passed the flat-plate impulse and discrete flux tests.
With the original contour spacing and 16-passage windows at 128 cells,
the half-cell lift change fell to 0.658%, but the half-cell drag change
rose to 5.00129%, above the 5% limit. The mesh drag change reached 47.59%
and spacing changed drag by 12.28%. The original spline remains in use.

### Holding the skin boundaries fixed

To isolate the drag reversal between 96 and 128 cells, keep one base
panel and the same physical skin boundaries on both grids. Multiply each
96-cell target spacing by 4/3 on the finer grid to keep the panel count
fixed. The [case data](cascade-base.csv) use the same corrected solver,
phase and windows as above.

| Skin panels | CD, 96 cells | CD, 128 cells | Normal RMS / inlet, 96 cells | Normal RMS / inlet, 128 cells |
| ---: | ---: | ---: | ---: | ---: |
| 77 | 0.073607 | 0.062673 | 2.515% | 1.303% |
| 96 | 0.115096 | 0.093944 | 1.706% | 2.006% |

At either fixed panel count drag falls as the grid is refined. Increasing
the panel count from 77 to 96 instead raises drag by 56.37% on the
96-cell grid and 49.90% at 128 cells. The signs persist in both windows.
At the default spacing the mesh change also moves the skin boundaries,
from 77 to 102 panels. This helps explain why that comparison gives a
drag increase. Two of the four controls exceed the 2% normal speed limit.

### The blunt trailing edge

Each grid uses `ceil(base length / (spacing × cell size))` base panels.
The last constraint follows from the other fluxes around the closed
contour. At 512 cells, switching from 1.25 to 1.0 cell spacing brings the
base from one to two panels, introducing an independent flux constraint.
Both spacings give one base panel through 384 cells. A [manufactured
linear shear](../pkg/flow/cascade_tests.blood) crosses a 1.2-cell base with
zero net flux but opposite normal speeds of ±0.3 m/s averaged over its halves.

The [paired runs](cascade-base.csv) compare one closing panel with two equal
panels, keeping all skin boundaries and 16-passage windows fixed within a
pair. Each uses revision `e37d8d6`, the corrected upwind method with the
earlier RMS weights. Each split adds one independent marker. The base check
points and the support for the local advection diagnostic change too, but
neither affects the update at `cf=0`.

| Cells | Skin spacing | CL, one base panel | CL, two | CD, one | CD, two |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 32 | 1.25 | 0.486983 | 0.799065 | 0.160597 | 0.146429 |
| 64 | 1.25 | 0.848077 | 1.030531 | 0.134234 | 0.121362 |
| 128 | 1.25 | 0.980374 | 1.057532 | 0.096163 | 0.092252 |
| 256 | 1.25 | 1.126360 | 1.265491 | 0.033709 | 0.031947 |
| 256 | 1.00 | 1.136333 | 1.270694 | 0.032582 | 0.031041 |
| 512 | 1.25 | 1.244247 | 1.296587 | 0.016477 | 0.016555 |
| 512 | 1.00 | 1.241212 | 1.297930 | 0.016964 | 0.016902 |

At 256 cells adding only the extra base constraint raised lift by 12.35%
and lowered drag by 5.23% at the default spacing. The ordinary spacing
check changed lift by only 0.89% because it kept a single base panel on
that grid. At 384 cells the spacing check also kept one base panel, yet
drag rose 7.23%. Skin spacing alone can still matter.

At each of the two finest grids, call the one- and two-panel loads at
spacing 1.25 **A** and **B**, and those at spacing 1.0 **C** and **D**.
The signed changes below divide by `|A|`. The interaction measures how
much the effect of splitting the base changes with skin spacing. The
ordinary spacing test compares A with C at 256 cells and A with D at 512.

| Cells | Load | Base B−A | Skin C−A | Interaction D−C−B+A | Both D−A |
| ---: | --- | ---: | ---: | ---: | ---: |
| 256 | CL | +12.35% | +0.89% | −0.42% | +12.81% |
| 256 | CD | −5.23% | −3.34% | +0.65% | −7.92% |
| 512 | CL | +4.21% | −0.24% | +0.35% | +4.31% |
| 512 | CD | +0.48% | +2.95% | −0.85% | +2.58% |

At 256 cells the split raised lift by 11.82% even at tighter spacing,
using C as the denominator. Separating the two averaging windows at the
default spacing gives lift changes of +12.25% and +12.45%. The drag
changes of −4.16% and −6.28% straddle the 5% limit in magnitude. The CSV
gives the early and late forces separately. These windows check drift
and provide no confidence interval.

At 512 cells the split raised lift by 4.21% at the default spacing and
4.57% at tighter spacing, relative to A and C respectively. Refining the
skin after splitting added only 0.10% relative to B. At the default
spacing the split's lift effect was positive in both windows (+4.30% and
+4.12%). Its drag effect changed sign (−0.58% and +1.57%).

Holding both choices fixed across the 256-to-512 refinement still fails
both mesh limits in every case. Each change below is absolute, divided
by the corresponding 512-cell load.

| Skin spacing | Base panels | CL change | CD change |
| ---: | ---: | ---: | ---: |
| 1.25 | 1 | 9.47% | 104.58% |
| 1.25 | 2 | 2.40% | 92.97% |
| 1.00 | 1 | 8.45% | 92.07% |
| 1.00 | 2 | 2.10% | 83.65% |

#### Isolating the initial projection

The [projection test](../pkg/flow/cascade_tests.blood) keeps all skin
weights identical. It first projects with one panel on the base. If that
projector is `P` at zero discharge and `j` measures flux through the first
half, imposing the extra constraint changes a projected velocity `u` by
`−(j u) P jᵀ/(j P jᵀ)`. The test compares this independent correction with
the joint solve at every face. The remaining half-panel flux then vanishes
by closure. It also checks that `j P jᵀ` equals both the squared norm of
`P jᵀ` and the square of the final diagonal of the joint Cholesky factor.

At spacing 1.25 the one-panel projected inlet has an average normal speed
over the first half of the CAD base of 6.015 m/s at 256 cells and
12.564 m/s at 512. The largest changes in a face velocity after the
correction are 34.27 and 38.57 m/s respectively. On both grids the
corrected field and joint projection agree within 1.2 × 10⁻¹⁰ m/s at
every face.

To measure sensitivity to the initial velocity, project the uniform
inlet with two base panels, then use one panel at every stage, including
the first. The CSV records these cases with `initial_base_panels=2` and
`base_panels=1`. Spacing stays at 1.25 cells. All percentages below use
the one-panel run, including its one-panel start, as the baseline.

| Cells | CL, split start only | CD, split start only | CL, split throughout | CD, split throughout |
| ---: | ---: | ---: | ---: | ---: |
| 32 | +0.642% | +0.063% | +64.09% | −8.82% |
| 64 | +0.034% | −0.032% | +21.51% | −9.59% |
| 128 | +0.00088% | +0.00127% | +7.87% | −4.07% |
| 256 | +0.00916% | −0.00303% | +12.35% | −5.23% |

The startup effect stays below 0.01% on the two finest grids in this
control, though it increases from 128 to 256 cells. The large change in
the paired runs depends on keeping the constraint active during the
time steps. The test provides no estimate of the startup effect at 512.

#### Reproducing the skin and base comparisons

Use Blood 0.0.25 at the repository root. The script builds the original
and three variants in a fresh scratch directory. For each pair it uses the
original executable at its natural base count and the corresponding
variant for the other count. The 512-cell cases take tens of minutes each.
For a quick check, run only the 64-cell cases at the end. That replay
produced byte-identical JSON for all three archived 64-cell runs.

```sh
(
set -eu
export BLOOD_THREADS=3
unset BLOOD_DB
mkdir -p target
work=$(mktemp -d target/cascade-base.XXXXXX)
git archive e37d8d62b81d3cf7ae444d0e2521af859d305686 | tar -x -C "$work"
cd "$work"
mkdir -p target
nice -n 10 blood build bw.main --release -o ./target/bw
cp pkg/flow/cascade_wall.blood target/original
for panels in 1 2
do
    other=$((3 - panels))
    cp target/original pkg/flow/cascade_wall.blood
    patch -p0 <<PATCH
--- pkg/flow/cascade_wall.blood
+++ pkg/flow/cascade_wall.blood
@@ -130,3 +130,4 @@
     let m = (length[count-1]/(spacing*g.h)).ceil()
     let b = ((length[end]-length[count-1])/(spacing*g.h)).ceil()
+    if b == $other.0 { b = $panels.0 }
     if !(m >= 4.0 && m+b <= 800.0) { fail .InvalidGrid }
PATCH
    nice -n 10 blood build bw.main --release -o ./target/bw-"$panels"
done
sed -n '/^priv fn row_markers(/,/^}/p' pkg/flow/cascade_wall.blood |
    sed 's/^priv fn row_markers(/priv fn startup_markers(/' > target/startup
cp target/original pkg/flow/cascade_wall.blood
cat target/startup >> pkg/flow/cascade_wall.blood
cat >> pkg/flow/cascade_wall.blood <<'BLOOD'
fn split_start(g: RowGrid, x: [f64], z: [f64], wall: RowWall, s: CascadeStudy) -> RowWall fails { Error } {
    if s.wall != .Contour || s.cf != 0.0 { fail .InvalidGrid }
    let init = wall.clone()
    init.points = startup_markers(g,x,z,false,s.spacing,false)?
    if init.points.len() != wall.points.len()+1 { fail .InvalidGrid }
    init.factor = row_factor(g,init.points)?
    init
}
BLOOD
patch -p0 <<'PATCH'
--- pkg/flow/cascade.blood
+++ pkg/flow/cascade.blood
@@ -272 +272,2 @@
-    let q = row_initial(g,s,mut wall,mut phi)
+    let start = split_start(g,x,z,wall,s)?
+    let q = row_initial(g,s,mut start,mut phi)
PATCH
nice -n 10 blood build bw.main --release -o ./target/bw-start
run_cascade_skin() {
    nice -n 10 ./target/bw cascade --json --set grid="$1" --set spacing="$2" > "target/$1-skin-$3.json"
}
run_cascade_pair() {
    for panels in 1 2
    do
        bin="bw-$panels"
        if [ "$panels" = "$3" ]; then bin=bw; fi
        nice -n 10 ./target/"$bin" cascade --json --set grid="$1" --set spacing="$2" > "target/$1-$2-$panels.json"
    done
}
run_cascade_skin 96 1.25 77
run_cascade_skin 96 1.0 96
run_cascade_skin 128 1.6666666666666667 77
run_cascade_skin 128 1.3333333333333333 96
for n in 32 64 128 256 512; do run_cascade_pair "$n" 1.25 1; done
run_cascade_pair 256 1.0 1
run_cascade_pair 512 1.0 2
for n in 32 64 128 256
do
    nice -n 10 ./target/bw-start cascade --json --set grid="$n" > "target/$n-start.json"
done
pwd
)
```
