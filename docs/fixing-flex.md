# How much of the mounting moment reaches a screw?

**The recorded 1,151.88 N·mm does not determine screw bending.**
In one trial the screw carried only 95 N·mm at the housing face but
1,109 N·mm under its head. In another it carried 233 and 371 N·mm
at the same two sections. Transverse force acting through a free
length of screw explains much of this difference.

These are local challenges to the [fixing checks](fixing-reactions.md).
They preserve a measured housing reaction while changing the means
of carrying it. A change of support can redistribute all six reactions
in the [complete housing](actuator-compliance.md). Neither trial
predicts a fitted machine or changes a design check.

## Inputs at fixing 1

Use the 1.4 mm mesh, printed PETG-CF, 15 N·m and 200 N. Both drives
have **six** machine fixings, even when four screws join the housing
halves. The forces act on the housing. Moments are about the fixing
axis on the mounting face. Positive Z points toward the machine.

| Bearing, housing screws, planet widths | Transverse V (N) | Axial P (N) | Mx, My, Mz (N·mm) |
|---|---:|---:|---|
| 6808, six, 6/11 mm | (−235.707, 43.364) | −46.313 | 361.683, 1093.623, −10.081 |
| 6807, four, 8/8 mm | magnitude 231.59 | −60.21 | 345.077, 1036.554, −12.528 |

The first vector comes from the [rigid band](actuator-compliance.md#the-largest-fixing-loads).
The second design's full strength report gives only the transverse
magnitude. The bounds below hold at every azimuth. The later sweep
samples 36 directions at 10° intervals.

## What equilibrium requires

Suppose a direct M4 screw spans a 5 mm plate and transfers load
4.05 mm into the insert. Write `g = 5`, `e = 4.05`, `L = g + e`.
If no shank contact acts along that span, a transverse screw force Q
gives a difference vector of length L|Q| between the two internal end
moments measured with the same section sign convention. The larger
end moment must be at least L|Q|/2, whatever the clamp force,
friction or rotational stiffness.

The [calculation](../app/actuator/calculation.blood) uses 640 MPa
yield and a factor of 2.5, giving 256 MPa. As a sensitivity test
replace its 8.78 mm² tensile area by a solid circle of equal area.
This gives section modulus W = 3.6695 mm³. At 256 MPa, even with
zero tension, |Q| cannot exceed 2W × 256/L = 207.60 N.

| Design | Minimum pure bending stress if Q = V | Minimum transverse load carried elsewhere |
|---|---:|---:|
| 6808 | 295.54 MPa | 32.06 N |
| 6807 | 285.58 MPa | 23.99 N |

A smooth 4 mm rod gives W = 6.2832 mm³ and 172.60 and 166.79 MPa.
Neither circle establishes the actual thread, fillet or head strength.
A shorter span, bore contact or distributed thread load also changes
the bound.

### A second bound for a narrow contact ring

Assume compression only on a housing ring of radii 3.15–3.95 mm and
under a head of radius R = 3.5 mm. Let D = (My, −Mx), T be tension,
and B and H the first moments ∫rp dA of the face and head pressures.
Then T = P + ∫p_face dA, |H| ≤ RT and screw bending at the face is
D − B. Under the head it is −H. Linear extrapolation to the thread
gives `(1 + e/g)(D − B) + (e/g)H`.

Project onto D and call that coordinate x. Set a = 1 + e/g and
b = (e/g)R − W/A, with A the screw area. To keep the nominal
thread normal stress T/A + |M_thread|/W below σ, it is necessary that

```text
peak face pressure × ∫ring max(0, ax + b) dA ≥ a|D| − bP − Wσ.
```

At σ = 256 MPa the equal-area circle requires **at least 20.67 MPa**
on the 6808 face and **19.46 MPa** on the 6807 face. The 4 mm circle
gives 9.76 and 8.50 MPa. These are necessary pressures for this
footprint. The housing's 10.4 MPa stress screen does not establish
an allowable contact pressure. A larger patch or a flush insert
bearing directly on the machine changes the result.

## A finite contact model

The [trial geometry](../app/actuator/fixing_footprint_tests.blood)
puts Ø4.8 holes on a Ø75.9 circle in a hypothetical Ø86/68 × 5 mm
annular plate, with M4 × 14 cap screws and no washers. A Ø7 head
bears outside radius 2.4 mm. The narrow ring ends at the plate bore.
For the wider case a 7.6 mm radial by 18 mm tangential rectangle
excludes the same Ø6.3 insert. Both fit at fixing 1 clear of the
housing nut pockets. Neither is a measured pressure footprint.

The [joint solver](../app/actuator/fixing_flex_tests.blood) uses
two rigid planes on independent compressive springs. For positive
opening w and a tilt vector s toward increasing compression, each
pressure is `max(0, T₀/area + k(s·r − w))`. The trial preload T₀
is 200 N. The 375 N housing screw assumption does not specify machine
fixing preload. Use k = E/t with 5,200 MPa over 4.05 mm for the
printed face and 68,900 MPa over 5 mm under the head. The surfaces
can open independently. The six unknowns are two openings and four
tilt components.

A shear-flexible circular beam uses E = 206,000 MPa, ν = 0.30 and
shear correction 0.9. Its energy under transverse load Q and bending
M at the thread is

```text
½ ∫₀ᴸ |M − zQ|²/(EI) dz + ½ L|Q|²/(0.9 GA).
```

Add axial compliance L/(EA) and any insert compliance at the thread.
Differentiating gives the end motions. Equate them to pad motions,
balance T against both pad forces and require D = B − H + gQ.
Newton iteration uses the stiffness on the closed areas only.

### Transverse load paths

First keep the insert rigid relative to the housing. Each row uses
the **same 6808 reaction**. Screw means all shear crosses the screw,
face means all crosses the housing pad, stick fixes both lateral
translations. Elastic uses a lumped shear stiffness GA/t per pad
based on its nominal area. Normal stress includes tension and the
larger end bending. It omits stress concentrations, shear and torsion.

| Patch, path | Q (N) | T (N) | Peak face pressure (MPa) | Bending at face / thread / head (N·mm) | Normal (MPa) | Minimum μ |
|---|---:|---:|---:|---|---:|---:|
| Narrow, screw | 239.7 | 451 | 67.19 | 94 / 900 / 1272 | 398 | 0.531 |
| Narrow, elastic | 71.7 | 282 | 46.26 | 412 / 150 / 764 | 240 | 0.512 |
| Wide, screw | 239.7 | 445 | 16.00 | 95 / 1061 / 1109 | 353 | 0.539 |
| Wide, face | 0 | 287 | 12.21 | 251 / 251 / 251 | 101 | 0.719 |
| Wide, stick | 23.0 | 282 | 11.99 | 265 / 359 / 150 | 130 | 0.799 |
| Wide, elastic | 27.8 | 292 | 12.50 | 233 / 125 / 371 | 134 | 0.626 |

For a common friction coefficient, μ must be at least
`max(|V − Q|/(T − P), |Q|/T)`. The table gives this necessary lower
bound. The tests also distribute shear in proportion to pressure
and add a pressure-weighted spin about each centre of pressure to
carry Mz. On the wide elastic case this distribution would require
at most 0.740. This checks static admissibility. Slip, rolling under
the head and actual friction remain unknown.

Moving the thread plane from 2.025 to 4.05 to 6.075 mm in the
wide screw case gives 337, 353 and 450 MPa. Replacing the entire
span by a smooth Ø4 rod gives 208, 213 and 273 MPa respectively.

### Insert edge and sensitivity

The [band test](../app/actuator/fixing_band_tests.blood) adds the
[distributed sleeve compliance](actuator-compliance.md#spring-sensitivity)
in series at depth 4.05 mm. Use the Ø5.6 × 8.1 mm bore band, with
normal and tangential stiffnesses E/0.35 and G/0.35, then a tenth
of both. To test edge sensitivity, also multiply the stiffness by
`1.5(1 − (2z/8.1)²)` with z from the band centre. This preserves
translation stiffness and changes the weighted mean z² from
8.1²/12 to 8.1²/20 mm².

| Wide elastic 6808 | T (N) | Screw normal (MPa) | Lower edge traction (MPa) | Largest sampled band traction (MPa) |
|---|---:|---:|---:|---:|
| 1× abrupt | 289.5 | 134.7 | 2.41 | 2.41 |
| 1× tapered | 289.6 | 134.8 | 0 | 3.44 |
| 0.1× abrupt | 272.8 | 138.1 | 2.34 | 2.34 |
| 0.1× tapered | 273.9 | 139.2 | 0 | 3.28 |

The table samples traction magnitudes at 256 angles and 65 heights.
Housing von Mises stresses require a solid model. Tapering removes the
imposed jump and raises the interior load. A real termination still
needs evidence. The [edge solution](actuator-compliance.md#a-finite-traction-jump)
shows why a finite spring alone cannot bound local stress.

With the 1× abrupt band, varying preload from 50 to 375 N changes
the wide elastic result from 140 to 133 MPa and the friction lower
bound from 0.770 to 0.479. Varying the face spring depth from 2.025
to 8.1 mm at 200 N changes the result from 94 to 186 MPa. For the
6807 at the baseline 200 N and 4.05 mm, the azimuth sweep gives
334–405 MPa for screw transfer and 109–162 MPa for elastic transfer.
These samples do not bound untested stiffnesses or directions.

## Verification and decisions still needed

The [independent checks](../app/actuator/fixing_bounds_tests.blood)
use circular segments and polar cells for the pressure inequality.
Full contact agrees with the closed annulus stiffness to 10⁻⁹ N·mm.
At 32 and 64 angular panels per sector, integration over 16,384
Cartesian strips differs by less than 0.001 N and 0.003 N·mm for
both screw-transfer footprints. Normal stress changes by less than
0.0001 MPa against 256 panels. Separate integration of beam curvature
and shear checks motion. Direct force and moment sums close to
10⁻⁷ N and N·mm. The bore traction also reproduces spring work.

```sh
BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 nice -n 14 blood test --release \
  --show-output -k "fixing flex" app/actuator
```

The model needs the actual support plate, head seating, thread
section and engaged length, retained preload, friction and conditioned
insert stiffness. Check slip and contact area under representative
loads and rerun the housing with that restraint. These trials supply
no mounting torque, supplier approval or hardware clearance.
