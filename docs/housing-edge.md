# What the 1.95 housing factor measures

**The 8/8 mm, four-screw 6807 drive remains on hold.** Its largest reported
housing stress is at the end of machine fixing 1. A 0.175 mm shift in where the
spring engages moves the high stress along the wall. Even at the same
integrated stiffness, two assumed supports give 15.94 and 7.70 MPa on
the same local grid while their forces on fixing 1 differ by about 0.11 N.

The [four-screw winner](actuator-roots.md) passed 508 findings. On the
[archived four run](fixing-rechecks.csv), report SHA-256
`e5fdce81f9593cae69f25d4f7b92ab459e73865200fc923ea3b411d0e9749e0b`,
the retained housing stress was 6.47 MPa, factor 4.02, fine/coarse ratio
1.000. The raw maximum was 13.34 MPa, factor 1.95. The
[existing check](../app/actuator/strength.blood) uses 52 MPa nominal
yield, a 0.5 layer factor and a 2.50 safety target, giving 10.4 MPa.
It excludes fixing nodes within 4 mm of an axis
above Z = 48.1 mm and a separate region at the pin grooves. The ratio
compares retained maxima only. This study changes no limit or exclusion.

## Reconstructing the node

Four screws join the housing halves. **Six** M4 inserts fix the front
housing to the machine. The first 5.6 mm pilot is centred at (37.95, 0)
and extends from the mounting face Z = 59.1 to the blind floor Z = 49.1
in mm. The example insert engages 8.1 mm down to Z = 51.0. The last
1.9 mm of the pilot is free.

[Rebuild the fine mesh](../app/actuator/edge_model_tests.blood) at the
production 1.4 mm sizing and 0.42 mm minimum, retaining the curved
midpoints on the 763,148 tetrahedra. Only one node among all the
corners and unique midpoints has report coordinates `(36.2, -2.2, 51.0)`.
A synthetic ambiguity check includes a curved midpoint shared by two
cells. The 13.34 MPa stress comes from the archive. This step repeats
the mesh only.

* **A**, the actual node, lies at (36.231773842, −2.210814074,
  51.011535668) mm on `fixing thread 1 wall`, radius 2.8 mm, azimuth
  232.145948°. It is the midpoint of a wall edge from Z = 50.904133
  to 51.118938. The midpoint and upper endpoint are held.
* Along this edge let t run from the lower to the upper endpoint.
  Its axial coordinate is linear. The displacement is the free end
  displacement times `(1−t)(1−2t)`. At the start of the support,
  t = 0.446297, this coefficient is +0.05947. At t = 0.75, between
  the two fixed nodes, it is **−0.125**. The nodal restraint can
  therefore leave motion on the nominally fixed part of the wall.
* **B** keeps the [earlier probe](actuator-peaks.md) at 235°, 0.05 mm
  into the material, now at the end Z = 51.0 for this drive. Both A
  and B stay in place for every support and mesh.

## Loading and support alternatives

The [housing parents](../app/actuator/edge_housing_tests.blood) retain
the two bearing pressures and three pin pressures for 200 N and 15 N·m
from the [equilibrium study](actuator-equilibrium.md). The flange force at
Z = 67.6 mm gives [bearing forces](seat-6807.md) of +454.545 and
−254.545 N along X at the front and rear. The strength model of the
front housing omits holes outside the main load path. All six
support reactions balance (−200, 0, 0) N and (0, 0, 15000) N·mm
about the flange centre within 10⁻⁶ N and 1 N·mm.
The fine report gives fixing 1 a transverse force of 231.59 N, axial
force of −60.21 N and moment (345.077, 1036.554, −12.528) N·mm at
the mounting face. See the [separate screw bounds](fixing-flex.md).

The baseline holds the engaged wall rigidly. Three alternatives
use [illustrative bilateral springs](actuator-compliance.md) acting
against a stationary insert. The PETG-CF model has E = 5200 MPa and
ν = 0.38. Full normal and shear stiffness per area are E/g and G/g,
14857 and 5383 MPa/mm. The example insert's 6.3 mm outside diameter
and 5.6 mm pilot give a radial overlap g = 0.35 mm. This sets a length
scale only. No installed stiffness has been measured.

Let z = Z − 51 mm. All three start unloaded below z = 0. The step
engages at once. The smooth case rises with `(1−cos(πz/g))/2` until
z = g and stays at full stiffness thereafter. The delayed step
engages abruptly at z = g/2. Smooth and delayed have the same integrated
stiffness, equivalent to 7.925 mm of full engagement. A [pure twist
control](elastic-transfer.md) motivates this comparison. The parents
use seven constant bands at the taper midpoints, with fourteen as a
check. Each [local patch](../app/actuator/edge_layer_tests.blood)
integrates the smooth profile directly.

## Similar forces can hide different peaks

Use a 223,050-cell housing with 2.5 mm sizing, 0.75 mm minimum
and 12° turn. Compare first fixing reactions in N, plus local
von Mises stress in MPa on the n = 32 sector. The
[local measures](#what-the-local-solve-measures) include a 0.35 mm depth gauge (RMS) and a peak within 0.30 mm of
the support start. The first 0.35 mm force includes the whole bore
circumference.

| Support | Fixing 1 (Fx, Fy, Fz) | First 0.35 mm | A | B | RMS | Local max |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Rigid | −226.11, 50.24, −60.11 | — | 26.69 | 12.65 | 6.101 | 80.59 |
| Step | −219.80, 50.84, −56.47 | −23.35, 8.97, −4.58 | 11.79 | 6.81 | 4.118 | 16.24 |
| Delayed | −218.27, 50.79, −56.30 | −13.93, 5.31, −2.54 | 4.11 | 3.86 | 3.724 | 15.94 |
| Smooth | −218.38, 50.79, −56.30 | −14.30, 5.46, −2.58 | 4.71 | 4.18 | 3.655 | 7.70 |

The three local spring maxima occurred near (36.354, −2.302, 51.002),
(36.354, −2.302, 51.175) and (36.436, −2.357, 51.226) mm in
table order. The delay moves the sharp peak to the new edge.
The smooth trial raises stress at A compared with the delay.
The four surrounding stations use the same 235° ray and 0.05 mm depth
as B.

| Support | z = −0.50 | −0.125 | +0.125 | +0.50 mm |
| --- | ---: | ---: | ---: | ---: |
| Rigid | 2.99 | 7.11 | 8.57 | 5.34 |
| Step | 2.24 | 4.36 | 6.22 | 4.60 |
| Delayed | 1.90 | 3.01 | 5.78 | 5.19 |
| Smooth | 1.92 | 3.14 | 5.66 | 5.16 |

To isolate the local support law, impose the **same outer displacements**
from the seven-band parent at n = 24. The step, delayed and smooth
local maxima are then 16.42, 14.79 and 7.68 MPa. Re-solving each
parent with its own law gives 15.23, 14.87 and 7.68 MPa. The delayed
and smooth cases are well separated in both tests. A common cut is
a sensitivity check only. It prevents force redistribution outside
the sector in response to the changed local support.

The whole 223,050-tet housing gives another comparison. With the
rigid restraint the raw and retained maxima are 8.795 and 6.444 MPa.
The raw maximum is at (36.468, −2.376, 50.889) mm on fixing 1.
With the seven-band restraint the 8.791 MPa raw maximum is instead
at (39.309, −2.531, 27.225) on the first pin groove. The retained
maximum is 6.458 MPa and the maximum in the excluded fixing region
is 5.174 MPa. No reduction at the fixing resolves the groove.

## Separating mesh, cut and support effects

Vary the parent while keeping the local patch at n = 24 and L =
1.25 mm. Each cell lists the recovered stress at A followed by B
in MPa. The last two columns use the same integrated stiffness.

| Parent size / minimum / turn | Tets | Rigid | Step | Delayed | Smooth |
| --- | ---: | ---: | ---: | ---: | ---: |
| 5 / 1.25 mm / 24° | 62,419 | 24.83 / 12.41 | 11.19 / 6.64 | 4.02 / 3.78 | 4.62 / 4.09 |
| 3 / 0.9 mm / 16° | 137,933 | 25.24 / 12.69 | 11.43 / 6.78 | 4.10 / 3.84 | 4.70 / 4.15 |
| 2.5 / 0.75 mm / 12° | 223,050 | 25.00 / 12.67 | 11.45 / 6.79 | 4.12 / 3.85 | 4.72 / 4.17 |

On the 223,050-cell parent, n = 8, 16, 24, 32 give these **local**
maxima in MPa. The step and delayed step still have a [traction
jump](elastic-edge.md). The smoothed result represents only the
specified taper and patch. Doubling the parent bands from seven to
fourteen moves its n = 32 maximum from 7.696 to 7.697 MPa.

| n | Rigid | Step | Delayed | Smooth |
| ---: | ---: | ---: | ---: | ---: |
| 8 | 31.24 | 10.92 | 10.78 | 7.51 |
| 16 | 51.54 | 13.73 | 13.31 | 7.66 |
| 24 | 67.34 | 15.23 | 14.87 | 7.68 |
| 32 | 80.59 | 16.24 | 15.94 | 7.70 |

A separate rigid **cut artefact** appears where the imposed housing
motion meets the locally fixed bore. At n = 24 the rigid mismatch
is at most 0.000348 mm. Correcting only the wall nodes gives a
159.01 MPa unrestricted maximum at (37.230, −2.707, 50.998) mm.
Spread that correction over g in depth and down the wall with the
product of cubic weights `1−3t²+2t³` for 0 ≤ t ≤ 1. The maximum
drops to 67.05 MPa at (36.329, −2.285, 50.998). The local maximum
changes from 67.34 to 67.05 MPa, A from 25.00 to 24.92 and B from
12.67 to 12.61. Moving the cuts alone to L = 1.10 mm gives
71.75, 25.38 and 12.69. The unrestricted patch peak is especially
sensitive to this mismatch.

## The production coarse mesh has a different maximum

The 2 mm parent (0.6 mm minimum, 9° turn, 394,410 cells) gives
6.472 MPa retained. This agrees with the archived fine reading of
6.47 MPa and the reported mesh ratio at the precision shown.
Its single raw reading above 10.4 MPa is **10.453 at pin groove 2**
(−17.300, 35.064, 27.285) mm. The largest excluded fixing stress is
9.665 MPa at (36.763, −2.536, 50.958). The coarse parent itself reads
7.690 and 7.629 MPa at A and B. The 1.4 mm archived maximum belongs
to a different feature. Dividing these two raw maxima would mix
a loaded groove corner and a restraint transition.

Refine the rigid sector on that 2 mm parent. At n = 32, A gives
27.023 MPa using regular chords, 27.092 with a ray through A and
27.073 with that ray retained on 16 angular intervals. Now keep
these 16 intervals fixed. The local maximum stays on the free side
at azimuth 231.67°, approaching z = 0. The unrestricted maximum
stays at the side cut near (37.22, −2.70, 51.00) mm.

| n | A recovered / direct | B recovered / direct | RMS | Local max | z at max (mm) | Unrestricted |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 32 | 27.07 / 26.92 | 12.75 / 12.55 | 6.136 | 81.38 | −0.001058 | 217.02 |
| 48 | 27.33 / 27.20 | 12.72 / 13.03 | 6.134 | 103.63 | −0.000654 | 339.16 |
| 64 | 27.85 / 27.77 | 12.71 / 12.73 | 6.133 | 122.18 | −0.000471 | 461.83 |

These are MPa under an ideal continuous rigid restraint in the sector.
The gauge changes little. A still changes by 0.52 MPa on the last
refinement, more than on the previous one. Neither maximum settles.
These results explain why the mesh ratio of 1.000 cannot clear the
joint. They do not predict the actual stress at an installed knurl.

## What the local solve measures

The [sector](../app/actuator/edge_patch_tests.blood) runs 0 to L into
the wall, ±0.8L in circumferential distance at the bore about the
235° ray, and ±L axially. L = 1.25 mm unless stated. The five
artificial cuts take displacements from the parent quadratic mesh.
The blind floor and the mounting face lie outside the sector. If a
point on the true bore misses the quadratic skin, use `2u(h)−u(2h)`
from the material side, h = 10⁻⁵, 10⁻⁴ or 10⁻³ mm, logging the
count and largest h. At most one node per cut set needed this,
with h = 10⁻⁵ mm. A missing interior cut stops the test.

The sector uses the independent [trilinear bricks](actuator-lip.md)
with 2×2×2 quadrature. Grade n intervals radially and 2.5n axially
towards z = 0 and g/2. Use n angular intervals unless stated.
Integrate the wall springs on clipped faces with two points around
the bore and four along Z. Check force, moment, work and element
orientation. There is no feedback from a patch into the housing.
The parent checking loop also compares the interpolated displacements
at all five 235° stations with the original field.

* [Point readings](../app/actuator/edge_local_tests.blood) use
  volume-weighted recovered stresses. The direct gradient uses the
  first containing brick and can differ on a shared face. At n = 32
  a wall chord undershoots the bore at A by at most 0.000175 mm. A
  repeat puts an angular grid line through A, keeping B and all
  physical cuts in place.
* The local maximum uses **unsmoothed Gauss points** within 0.30 mm
  of the bore at 235°, z = 0. The unrestricted patch maximum includes
  artificial cut junctions. Both are recorded.
* The [fixed gauge](../app/actuator/edge_gauge_tests.blood) is
  `√(∫σ_vm² dV / V)` over radial depth 0 to g and circumferential
  and axial offsets ±g about that same origin. Integrate directly in
  clipped bricks before smoothing. Check the volume against the sum
  of annular chord sectors. This is a diagnostic with no independent
  strength threshold.

## Independent checks

[On a flat half-space](../app/actuator/edge_controls_tests.blood),
take x into the solid, r = √(x² + z²), `u_y = √(2(r−z)) / G`.
This harmonic anti-plane field is free on x = 0 below z = 0 and
fixed there above it. Its shear magnitude is 1/√r. The exact
von Mises stress at (0.05, 0) is √60 = 7.746 MPa. Integrating
3/r over the gauge gives `√(6 ln(1+√2)/g)` = 3.8871 MPa RMS.
From n = 8 to 32 the peak rose from 18.50 to 47.54 MPa while the
point went from 7.942 to 7.793 and the gauge from 3.902 to 3.889.
The same tests verify constant strain and the spring area and first
moment, and reject missing cuts and out-of-range gauges.

For the [curved sector](../app/actuator/edge_reference_tests.blood)
take displacements on all five cuts from the [separated torsion
solution](actuator-compliance.md) with 256 axial modes. Compare signed
shear at B for this verification load only. The ring and bearing loads
enter the housing study separately.

| Spring | 256 modes τzθ / τrθ (MPa) | n = 8 | n = 16 |
| --- | ---: | ---: | ---: |
| Step | −1.430 / 0.888 | −1.402 / 0.836 | −1.445 / 0.863 |
| Smooth | −0.933 / 0.189 | −0.901 / 0.204 | −0.920 / 0.189 |

## What would be needed to release the joint

The bilateral layers can pull and transmit shear with no slip.
Evaluate the nominal spring law on the wall displacement at 235°,
using the true radial direction. The force integral in the solve
uses the normals of the individual facets.
For a smooth contact carrying the same load, Coulomb friction alone
would require `μ ≥ |τ| / p` in the absence of residual pressure.
At z = 0.175 mm, the n = 32 delayed step gives p = 1.046 MPa and
tangential and axial tractions of −4.826 and −1.177 MPa just inside
the step. The required μ is about 4.75. Smooth gives 0.512, −2.366
and −0.577 MPa, again requiring about 4.75.

This ratio tests the assumed transfer mechanism. It cannot identify
the friction or pressure of a knurled insert. For any proposed
positive μ the additional compression required at the stated shear
would be at least `max(0, |τ|/μ − p)` absent mechanical interlock.

Check the installed insert profile, depth, actual bore and extent of
material engagement at the lower end. Measure pressure, slip or knurl
transfer versus axial position and side load on a representative
[printed coupon](insert-coupon.md), including clamp preload, mounting
face contact and time under load. The stationary support with elastic
springs omits those effects and screw flexibility. Across-layer
strength and a validated local damage criterion are still needed.
None of these stresses supplies a new design allowable.

## Repeating the study

The seven short tests run without a whole housing solve. Each optional
case uses one worker in a separate process. The 1.4 mm location check
builds the mesh only. The 2 mm case used about 4 GiB in this run.
Clear the study variable for the regular gate.

```sh
export BLOOD_THREADS=1 BLOOD_JOBS=1 BLOOD_NO_VERDICT_CACHE=1
unset BW_HOUSING_EDGE
nice -n 14 blood test --release --show-output --timeout 10 -k "housing edge" app/actuator
BW_HOUSING_EDGE=location nice -n 14 blood test --release --show-output --timeout 650 \
  -k "housing edge locate" app/actuator
for mode in small-rigid small-step small-delayed small-smooth \
            middle-rigid middle-step middle-delayed middle-smooth \
            large-rigid large-step large-delayed large-smooth large-twice production-rigid
do
  BW_HOUSING_EDGE="$mode" nice -n 14 blood test --release --show-output --timeout 650 \
    -k "housing edge refined" app/actuator || exit 1
done
```
