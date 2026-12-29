# How the housing responds to compliant fixings

The [rigid insert study](actuator-peaks.md) found a strong stress peak at
the end of a fixing. Making the restraint compliant reduced that peak,
but **the six fixings shared the load unevenly in every trial**. On the
fine mesh one fixing took 209 to 240 N sideways across the three support
models. The simple formula estimates 99 N. Finite spring stiffness also
leaves the local edge stress unresolved. These trials change no design
or acceptance limit.

## Joint assumptions

The 6 mm / 11 mm housing model has six 5.6 mm fixing holes, each 10 mm
deep. The [example M4 insert](../pkg/parts/inserts.blood) is 6.3 mm
across and 8.1 mm long. The 1.9 mm relief beyond each insert stays free.
These are the [F4 coupon](insert-coupon.md) dimensions. The 5.7 mm
candidate drawing bore is a separate control. The purchase and
fabrication hold remains in effect.

For a small relative displacement, take the traction opposing it to be
the local displacement times a stiffness per unit area. Use normal
stiffness `k_n = E / t` and shear stiffness `k_s = G / t`. The
[PETG-CF model](../pkg/fea/lib.blood) uses E = 5200 MPa and Poisson
ratio 0.38, so G = 1884.06 MPa. The nominal radial overlap of 0.35 mm
sets an illustrative length t. This gives 14857 and 5383 MPa/mm.
A second case uses a tenth of both. Neither the overlap nor the material
table measures joint stiffness. These two values establish sensitivity
only. The supports transmit both tension and compression, without
opening, slip, bolt preload, creep or facing friction.

## Independent reference at an insert end

Consider a through collar with bore radius a = 2.8 mm, outer radius
b = 5.55 mm and height H = 10 mm. Here b is the distance from the
first fixing axis to the housing outside along +X. The annulus retains
the actual support transition at s = 1.9 mm from the free end. It isolates
that edge from the blind floor, neighbouring holes and global bending.
Apply a torque T = 2πa²(H−s) N mm uniformly around the outside, giving
1 MPa average tangential traction on the engaged bore. Both end faces
are free. This is a local verification load.

The [separated solution](../app/actuator/collar_tests.blood) uses angle
φ(r,z) and displacement uθ = rφ. The only stresses are τrθ = Grφᵣ and
τzθ = Grφ_z. Equilibrium and conditions at the two radii give

```text
φᵣᵣ + (3/r) φᵣ + φ_zz = 0
G b³ φᵣ(b,z) = T / (2πH)
G φᵣ(a,z) = k_s χ(z) φ(a,z)
```

The active fraction χ jumps from 0 to 1 at s. Expand the angle at the
bore as a cosine series in z with wave numbers qᵢ = iπ/H and coefficients
Cᵢ. Each nonconstant radial function fᵢ equals 1 at a and has zero slope
at b. Integrate w = −fᵢ′/fᵢ inward from b using fourth-order Runge–Kutta.
Its derivative with respect to distance inward is qᵢ² + 3w/r − w².
The constant mode gains T(a⁻²−r⁻²)/(4πGH) away from the bore.

Project the bore condition onto the same cosines. Write Iᵢ for the integral
of χ cos(qᵢz) from 0 to H. For the step, I₀ = H−s, and Iᵢ = −sin(qᵢs)/qᵢ
for i > 0. The resulting dense system is independent of the tetrahedral
mesh, spring quadrature and 3D stiffness assembly.

```text
Kᵢⱼ = k_s (I_{i+j} + I_{|i−j|}) / 2
Add G H wᵢ(a)/2 to diagonal i for i > 0.
K C = (T/(2πa³), 0, …)
```

With springs along the entire bore, this recovers the exact uniform
solution τrθ = a²/r² MPa and τzθ = 0. At the partial support, each
truncation recovers the applied torque within 10⁻⁸ N mm. Doubling the
radial integration density at 256 modes changes the 0.05 mm probe by
less than 10⁻⁶ MPa.

### A finite traction jump

Let J = k_s a φ(a,s), the tangential traction just inside the support.
Since wᵢ(a) grows as qᵢ, a jump J gives a leading coefficient
`Cᵢ ≈ 2J sin(qᵢs) / (G a H qᵢ²)`. Differentiating at z = s adds
terms proportional to −sin²(qᵢs)/i. Their sum gives
`τzθ(a,s) = −(J/π) log N + O(1)` for N modes. At any fixed positive
radial offset the high modes decay exponentially with that offset.

| Modes | J (MPa) | τzθ at edge | τzθ 0.05 mm in |
|---:|---:|---:|---:|
| 128 | 2.15795 | −2.15185 | −1.39999 |
| 256 | 2.15825 | −2.61803 | −1.43041 |
| 512 | 2.15819 | −3.08522 | −1.43296 |
| 1024 | 2.15821 | −3.55849 | −1.43301 |

The final doubling adds 99.4% of the predicted magnitude J log(2)/π.
As a control, make χ rise linearly from zero over 0.35 mm, preserving
the torque. Then the cosine integrals fall as 1/qᵢ², removing the jump.
At the same edge τzθ is −1.1322, −1.1356 and −1.1350 MPa with 128,
256 and 512 modes. This transition is hypothetical. The housing
trials use the step.

### Check against 3D elements

The [3D collar](../app/actuator/collar_mesh_tests.blood) uses the
same clipped support and torque. Each grid balances force within
10⁻⁶ N and moment within 10⁻⁵ N mm. The loaded area is 142.503 mm²
and its centre is at Z = 5.95 mm. Probe τzθ at 235° and Z = 1.9 mm,
at fixed depths from the bore. Stress values below are MPa.

| Size / turn | Tetrahedra | Peak von Mises | τzθ at 0.05 mm | τzθ at 0.5 mm | τzθ at 1 mm |
|---|---:|---:|---:|---:|---:|
| 0.90 mm / 14° | 10863 | 2.777 | −0.954 | −0.407 | −0.235 |
| 0.55 mm / 9° | 43286 | 3.195 | −1.143 | −0.420 | −0.240 |
| 0.35 mm / 6° | 157884 | 3.634 | −1.344 | −0.406 | −0.242 |
| 0.24 mm / 4.5° | 485616 | 3.835 | −1.364 | −0.412 | −0.241 |
| Series limit | — | Unbounded | −1.433 | −0.413 | −0.241 |

The finest grid still misses about 5% at 0.05 mm. On the baseline
`0d47ba6e8873` all four solves reported no suspect peak because that
warning logic skipped spring supports. That result cannot establish
convergence.

Separately, check normal stiffness on the same collar with the entire
bore supported, both ends constrained in Z and 1 MPa external pressure.
In plane strain σrr = A−B/r², σθθ = A+B/r² and σzz = 2νA. The conditions
σrr(b) = −1 and σrr(a) = k_n uᵣ(a) determine A and B. At radii 3.3,
4 and 5 mm, the 0.90 mm mesh gives radial motion within 0.06% of
the formula and normal stresses within 0.005 MPa.

## Six fixing holes in the 6 mm / 11 mm housing

The [housing study](../app/actuator/fixing_compliance_tests.blood)
reuses the production geometry, 15 N m torque, 200 N load and
[one-sided pressures](actuator-equilibrium.md). Only the support law
changes. At each fixing the springs cover the same Z = 53.0 to
61.1 mm band as the rigid restraint. The solver integrates on clipped
triangle areas. An equivalent nodal force can reach a node outside
the band when its shape function extends into that band.

For an independent check of spring energy, let A = 2πaL for band
length L and let k = (k_n + k_s)/2. Integrating rigid translations and
rotations on this cylinder gives diagonal stiffnesses about its centre.

| Direction | Translation | Rotation |
|---|---:|---:|
| X or Y | A k | A (k_s a²/2 + k L²/12) |
| Z | A k_s | A k_s a² |

For the measured force and moment components, sum each component
squared divided by twice its stiffness. This is a lower bound on
spring energy for the ideal cylinder with those resultants. Any
additional deformation carrying zero force and moment is orthogonal
to the rigid motions in spring work. A separate quadrature test checks
equality and the excess from an added two-lobed deformation. Compare
the sum across the six fixings with −½ Σ uᵢ·Rᵢ from the nodal reactions.

### Spring sensitivity

The grids and probes match the [rigid study](actuator-peaks.md).
Coarse and fine use 2 and 1.4 mm sizing. The curves mesh refines
small radii while coarsening the bulk. It tests mesh sensitivity.
Here 1× means the illustrative 0.35 mm layer stiffness. Each of the
five trials balances (−200, 0, 0) N to within 10⁻⁶ N, and
(0, 0, 15000) N mm about the flange centre to within 0.015 N mm.

| Trial | Max transverse (N) | Max axial magnitude (N) | Spring energy (N mm) | Minimum for measured resultants (N mm) |
|---|---:|---:|---:|---:|
| 1× coarse | 234.47 | 60.19 | 0.08396 | 0.05731 |
| 1× fine | 234.39 | 60.21 | 0.08359 | 0.05726 |
| 1× curves | 234.41 | 60.18 | 0.08341 | 0.05720 |
| 0.1× coarse | 208.58 | 48.62 | 0.41357 | 0.36163 |
| 0.1× fine | 208.56 | 48.63 | 0.41361 | 0.36166 |

All stresses in the next table are von Mises in MPa. The fixing peak
uses all nodes excluded by the fixing mask. The retained peak uses
the design's existing body check. The last column includes every node
at least 0.5 mm from the six groove lips, fixing floors and band ends.

| Trial | Raw | Fixing peak | Retained | At least 0.5 mm away |
|---|---:|---:|---:|---:|
| 1× coarse | 10.541 | 6.323 | 6.435 | 6.720 |
| 1× fine | 11.134 | 7.307 | 6.381 | 6.831 |
| 1× curves | 15.165 | 7.628 | 6.554 | 6.804 |
| 0.1× coarse | 10.700 | 3.373 | 6.522 | 6.948 |
| 0.1× fine | 11.299 | 3.631 | 6.474 | 7.098 |

All five raw peaks are at groove junctions above the 10.4 MPa
screen. The near-lip probe 0.02 mm in and 0.125 mm down reaches
10.61 MPa at 1× fine and 10.76 MPa at 0.1× fine. The midpoint of
the loaded pin wall gives 3.13 and 3.12 MPa there.

At 235° on fixing 1, 0.05 mm inside the wall at Z = 53.0, the three
1× readings are 5.392, 6.088 and 6.308 MPa. Half a millimetre higher
they are 4.806, 4.896 and 4.872 MPa. Just 0.005 mm into the wall at
the transition, the tangential motions are 0.964, 0.960 and 0.969 µm.
These offsets probe interpolated stresses and motion below the mesh
spacing. They suggest a nonzero edge displacement but do not resolve
the traction profile at the surface.

### The largest fixing loads

All reactions below act on the housing. Moments are about each
band centre at Z = 57.05 mm. Fixing 1 lies on +X and the others
follow at 60° intervals. The table uses the fine grid at the higher
of the two assumed stiffnesses.

| Fixing | Force X, Y, Z (N) | Moment X, Y, Z (N mm) |
|---:|---|---|
| 1 | −230.22, 44.06, −43.63 | 157.94, 111.14, −4.81 |
| 2 | −128.53, −2.74, 60.21 | 37.85, −111.06, −94.54 |
| 3 | −0.29, −29.02, −39.58 | −222.21, −10.56, 49.34 |
| 4 | 61.01, −86.91, 2.38 | 85.54, −211.58, 34.66 |
| 5 | 76.02, −15.04, −39.59 | 64.27, −284.12, −58.93 |
| 6 | 22.00, 89.65, 60.21 | −123.40, 37.07, 163.87 |

The [screw formula](../app/actuator/calculation.blood) divides the
side load and torque equally, giving 99.21 N across a fixing. Its
axial estimate is 14.93 N at the mating face. The spring trial gives
**234.39 N across fixing 1 and 60.21 N axially at fixing 6**. The
formula does not bound these individual reactions. The six spring
bands also carry local moments. About the band centres, the required
pitch moment is 200 × 12.55 = 2510 N mm in magnitude. The axial
forces supply 2040.89 N mm and local moments supply 469.11 N mm.

The production rigid restraint produces even larger differences on
the same fine mesh. Its raw and retained stresses reproduce 12.330 and
6.362 MPa. It balances the same loads and has zero spring energy.

| Fixing | Rigid force X, Y, Z (N) | Rigid moment X, Y, Z (N mm) |
|---:|---|---|
| 1 | −235.707, 43.364, −46.313 | 186.058, 139.011, −10.081 |
| 2 | −129.874, −5.342, 62.263 | 35.640, −118.532, −114.271 |
| 3 | 2.975, −31.258, −41.818 | −261.522, −10.063, 55.245 |
| 4 | 62.713, −87.549, 5.424 | 95.671, −248.263, 41.109 |
| 5 | 78.156, −12.128, −41.812 | 74.961, −333.536, −76.388 |
| 6 | 21.737, 92.913, 62.255 | −130.890, 47.558, 197.618 |

The largest rigid transverse load is 239.66 N on fixing 1. Substitution
in the projected wall check gives 239.66 / (6.3 × 8.1) = 4.70 MPa
and a factor of 5.54. The highest axial load is 62.26 N at fixing 2.
Using that load in the average pullout formula gives a factor of 38.63.
These averages still clear the 2.5 screen. They leave out the local
moments and edge stresses.

To refer each load to the mounting plane at Z = 61.1 mm subtract
`(0, 0, 4.05) × force` from the tabulated moment. Fixing 1 then
has a transverse moment of 1096.4 N mm at 1× and 1151.9 N mm under
rigid restraint. If a single bolt section alone carried that bending,
a 640 MPa yield strength and factor 2.5 would require 4.28 and
4.50 mm³ section modulus respectively in pure bending. The calculation's
8.78 mm² tensile area does not determine that modulus. Actual moment
sharing with the mating face, bolt and insert needs a joint model or
measurements. No test here establishes hardware clearance.

## Repeat the calculations

The routine tests include the two analytical controls, pressure check,
0.90 mm collar, support selection and energy test. The larger solves
are opt-in. Run them one at a time from the repository root.

```sh
(
  set -e
  export BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1
  nice -n 14 blood test --release --show-output -k "insert collar" app/actuator
  nice -n 14 blood test --release --show-output -k "insert compliance" app/actuator
  for mode in fine close extra; do
    BW_COLLAR_STUDY="$mode" nice -n 14 blood test --release --show-output \
      --timeout 500 -k "insert collar clipped spring band" app/actuator
  done
  for mode in coarse fine curves low-coarse low-fine rigid-fine; do
    BW_FIXING_STUDY="$mode" nice -n 14 blood test --release --show-output \
      --timeout 500 -k "insert compliance actuator housing" app/actuator
  done
)
```
