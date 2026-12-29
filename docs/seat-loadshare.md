# How the flange screws and the front shoulder share moment

**Measure the four screw tensions under load and the dowel reaction together.** A change of 1 mm in the line of action of the 200 N shear changes the required shoulder moment by 200 N·mm at unchanged screw forces. One set of simulated readings permits either half or full face contact. Keep fabrication on hold.

## What equilibrium requires

Use the [8 / 8 mm drive](seat-6807.md), with +200 N along X at Z 67.6 mm. Take a cut around the output flange, leaving the dowels with the hub. Assume one opposing lateral force within the 6 mm of flange engagement, axial tension through the four screw axes and compressive normal pressure on the front inner ring. Exclude friction, any separate bending couple on the flange, and other axial stops. If bearing force reverses within the flange, even the assumed range of the shear plane may fail.

At distance s above the press face at Z 57.1, the remaining moment about Y is `M = 200 (10.5 − s)` N·mm. In the [six flange positions](../app/actuator/train.blood) the two dowels occupy ±X. Each screw therefore has lever x equal to **half** the pitch radius. Denote the sums of the two screw tensions on each side by L at −x and R at +x. With shoulder coordinate X, pressure p, axial resultant C and first moment Q,

`C = L + R = ∫p dA` and `Q = ∫X p dA = M − x (L − R)`.

These are loaded forces. Tightening alone gives a different clamp C₀. The [screw calculation](../app/actuator/calculation.blood) uses `M/(4x)` at s = 0. This equals the change per screw with four equal, taut screws carrying the entire moment by differential tension. If Q = 0, nonnegative tension requires at least twice that value on average on the higher pair, 182.6 / 150 N for 6807 / 6808. If the shoulder takes moment the split changes.

### Bounds independent of spring stiffness

Use nominal [shoulder radii](seat-resolution.md#shoulder-and-stack-geometry) a–b of 17.8–18.9 / 20.3–21.4 mm, screw lever x of 5.75 / 7 mm, area A and second moment I about Y. The endpoints s = 0 and 6 are limiting reaction positions.

| Bearing | s (mm) | M (N·mm) | C infimum (N) | Peak floor (MPa) | C minimum, affine (N) | Peak floor, affine (MPa) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 6807 | 0 | 2100 | 85.19 | 1.838 | 143.19 | 2.258 |
| 6807 | 6 | 900 | 36.51 | 0.788 | 61.37 | 0.968 |
| 6808 | 0 | 2100 | 73.94 | 1.386 | 122.35 | 1.698 |
| 6808 | 6 | 900 | 31.69 | 0.594 | 52.43 | 0.728 |

- Any finite nonnegative pressure needs `C > M/(b+x)`. Equality would concentrate all compression at the rim point X = b.
- For peak pressure P, `M ≤ ∫(X+x)p dA ≤ P ∫max(X+x,0) dA`. Pressure P on X > −x alone and two equal pulls at −x attain the peak floor on this free body. [Independent polar integration](../app/actuator/axial/share_bounds_tests.blood) checks that construction. The clamp and peak minima need different pressure fields.
- A fully compressed affine pressure `C/A + QX/I` requires `|Q| ≤ kC` with `k = I/(Ab)`. Then `C ≥ M/(k+x)`. Since k > x here, minimizing `(C + |Q|/k)/A` gives `2M/[A(k+x)]` at that minimum clamp.

The table supplies no upper bound on pressure. The [earlier all-shoulder limit](seat-6807.md#clearance-shoulders-and-unresolved-loads) sets L = R. Adding that moment to another path would double count the demand.

### The dowels need a counter-moment

The [two free pins](../app/actuator/axial/share_pin_tests.blood) have 7.5 mm in the hub and 6 mm in the flange, separated by 0.5 mm. If the flange pushes the pins in +X at s, the hub must balance `200 (0.5 + s)` N·mm about its front edge. With transverse normal pressure alone, it must push in **both directions**. The +X component must reach at least `200 (0.5 + s)/7.5` N, or 13.33–173.33 N total. The −X component must be 200 N greater.

A peak pressure P over two Ø5 mm pins allows at most `H = 2 × 5 P` N/mm along X on either engagement. Put `w = 200/H`. In length l, the maximum reach of the force from the centre is `(l² − w²)/(4w)`. To attain it, load one semicircle at the cap for `(l−w)/2`, then the opposite semicircle for the rest. A one-direction force can reach only `(l−w)/2`. At the minimum possible peak the two reaches sum to the 7.25 mm centre separation. Solving this equality gives the following sharp limits for the pins alone.

| Allowed reversal | Least possible peak (MPa) | s at that peak (mm) |
| --- | ---: | ---: |
| Hub only | 8.542 | 1.171 |
| Hub and flange | 7.451 | 0.318 |

These constructions balance force and moment. Elastic pin and hole contact could require higher pressure. No force from the separate torque case enters this calculation.

## What screw readings leave unknown

If s is known, measured L and R determine Q under the cut assumptions. For a face law proportional to `max(d + vX,0)`, the area fraction follows from `|Q|/C` without knowing stiffness. Up to k the whole face bears. Above k, orient X toward the compressed side and find the cut t for pressure proportional to `max(X−t,0)`. Its centroid increases strictly with t because `A I − (∫X dA)² > 0` on each remaining patch. Reject `|Q| ≥ bC`.

For example, the first row below gives L = 104.376 N and R = 0. At s = 0 that requires Q = 1499.84 N·mm and **50.38%** face contact. The same readings give full coverage from s = 2.846 mm onwards on the flange cut. That requires at least 7.096 mm reach from the hub engagement centre, hence a hub pin pressure peak of at least **10.75 MPa** under the free-pin assumptions. Changing s can also change the readings in the complete assembly. Without a face law, even known C and Q [leave area undetermined](seat-resolution.md#shoulder-and-stack-geometry).

## Coupled contact control

The [test model](../app/actuator/axial/share_balance_tests.blood) lets the flange tilt relative to the hub at an ideal shear hinge. Keep the rolling reactions at the bearing midplanes with no rolling couples. The hub must deliver −254.545 / +454.545 N through radial contact. The front strip centre lies 0.1 mm behind its ring centre, so the strip and adjacent axial faces together must supply a further 45.45 N·mm about the strip centre. Internal moments cancel on the complete assembly. This isolates the radial component of the [load cases](actuator-equilibrium.md).

Use small motions, fixed nominal contact radii and rigid parts with [local normal springs](../app/actuator/axial/share_laws_tests.blood). A journal has pressure `kᵣ max(δ + (u+θz)cos φ,0)` at radial fit δ, translation u and tilt θ of hub relative to ring. Measure z about each strip centre. Each shoulder has pressure `kₐ max(d+vX,0)`. For rear and front tilts r and f and flange tilt β, slopes v from stop to flange are `−r, (r−f)/2, (r−f)/2, f+β`. The free spacer bisects ring rotations. Each screw pulls `kₛ max(e−βX,0)`. Solve for both translations, three tilts and three independent face closures, keeping `e + Σd = C₀ [1/(4kₛ) + 4/(kₐ A)]`. At C₀ = 0 the assembly starts just touching, with no slack.

Set kᵣ from [uniform Lamé pressure](seat-reference.md) per mm of fit. Normalize the rotational stiffness of one face `H = kₐ I` and all screws `B = 4kₛ x²` by `K = π radius kᵣ length³ / 12` for the front journal. Ratios 4 and 40 are decade sensitivity trials. Use `C* = M/(b+x)` as a force scale. Selected results at s = 0, δ = 5 µm follow.

| Bearing | H/K | B/K | C₀/C* | Loaded C (N) | Q/M | Front face bearing | Taut screws | Higher pull each (N) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6807 | 40 | 40 | 0 | 104.38 | 71.4% | 50.4% | 2 | 52.19 |
| 6807 | 40 | 40 | 1 | 125.00 | 65.8% | 75.0% | 2 | 62.50 |
| 6807 | 40 | 40 | 4 | 340.77 | 22.2% | 100% | 4 | 156.20 |
| 6807 | 40 | 4 | 4 | 340.77 | 73.1% | 100% | 4 | 109.78 |
| 6807 | 4 | 40 | 4 | 341.53 | 6.5% | 100% | 2 | 170.76 |
| 6808 | 40 | 40 | 0 | 90.34 | 69.9% | 50.9% | 2 | 45.17 |
| 6808 | 40 | 40 | 4 | 295.77 | 22.2% | 100% | 4 | 132.27 |

Full shoulder coverage can coexist with two slack screws. At 6807 and H/K = B/K = 40 the [exact closed solution](../app/actuator/axial/share_controls_tests.blood) first loses screw tension as C₀ falls below 284.02 N. Changing B/K to 4 makes the front face open first at 172.10 N. Re-solving 0.1% either side checks both transitions. These model values are unsuitable for setting preload.

### Limits and reproduction

The [96 cases](../app/actuator/axial/share_tests.blood) include both shear planes and 1 / 5 µm fits. Separate force and moment checks cover flange, rings, spacer and hub. Refining axial quadrature from 32 to 128 panels per interval changed Q by at most 0.000035 N·mm and the front journal contact fraction by under 0.000030. Two discrepancies matter more.

- With no shoulder transfer, the local spring control at 1 µm fit gives openings of 1658 / 2217 nm versus [0.370 / 0.471 nm](seat-6807.md#elastic-contact-on-the-inner-journals) for distributed loading of elastic rings. Matching uniform compliance fails to reproduce local deformation. Discard these springs for predicting journal coverage.
- A straight rigid pin in the nominal 7.5 and 6 mm engagements permits at most `diametral play × (1/7.5 + 1/6)` relative tilt to first order. Eight hinge solutions exceed the 1.8 mrad drawn limit. Twenty-six exceed 0.6 mrad for the [matched pin example](motor-reversal.md). Meeting this necessary condition still allows pin bending and a reaction couple.

Record installed play, shoulder flatness and pressure, screw loads before and during loading, dowel contact and bending, ring fits, temperature and rolling load distribution. Check the drilled hub and deformable housing under combined duty before relying on support or peaks. The tests change no rating, geometry or acceptance rule.

```sh
BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 nice -n 14 \
  blood test --release --show-output --timeout 10 -k "seat load share" app/actuator
```
