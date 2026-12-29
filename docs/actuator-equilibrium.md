# Where the actuator loads act

The output and housing are separate stress models. All moments here use the
centre of the output flange face as origin, including moments of the holding
forces on the housing threads. A support reaction is a force **on** the
model. Coordinates are in mm, forces in N and moments in N mm.

## Independent free bodies

Let the radial load be `P` along +X at flange height `L`. For bearing
midplanes `A` (front) and `B` (rear), the carrier takes
`−P(L−B)/(A−B)` in X at A and `+P(L−A)/(A−B)` at B. The housing takes
the opposite forces. Their resultant passes through the flange centre
because each contributes `(z−L) Fx` about Y, with equal and opposite values.
For the default `L=71.6, A=57.6, B=46.6`, these carrier forces are
−454.545 and +254.545.

Let `T` be the positive torque in N mm and `r` the radius to the planet pins.
The three tangential forces at 0°, 120° and 240° are 1.30, 0.85 and 0.85
times `T/(3r)`. Their sum is `D=0.45 T/(3r)` along +Y. At the bush centre
`z_p`, this gives a holding moment `(z_p−L)D` about X. The independent
lever in the pin calculation puts the centre half a tooth width plus two
side clearances below the plate. With `r=19.2` and `z_p=25.2`, the default
reaction targets are

| Held body | Force (X, Y, Z) | Moment (X, Y, Z) |
| --- | --- | --- |
| Output flange | (200, −117.1875, 0) | (−5437.5, 0, −15000) |
| Housing fixing threads | (−200, 0, 0) | (0, 0, 15000) |

The output side force belongs to the unequal planet shares. The housing
uses three equally loaded ring pins. These are separate component load
cases. Combining them would require the remaining gear and shaft loads.

## Error with the old uniform face loads

An even pull acts through the loaded area's centroid. The shortened
carrier seat centred the front load 0.25 mm low. The retainer clearance at
the housing rear seat moved its load 0.175 mm high. The pin patch centred its
load 0.2 mm below the bush centre. The outside half of each groove put the
ring load beyond the pin axis. The other two bearing seats were centred.

| Reaction component | Original coarse | Original fine | Target |
| --- | ---: | ---: | ---: |
| Output X moment | −5460.938 | −5460.937 | −5437.500 |
| Output Y moment | −113.636 | −113.636 | 0 |
| Housing Y moment | +44.545 | +44.545 | 0 |
| Housing Z moment | +15626.987 | +15626.987 | +15000 |

The previous checks on magnitudes of flange X force and Z moment both
passed. The old production meshes were 3 and 2 mm on the output, 2 and
1.4 mm on the housing. Mesh refinement alone left the lever errors intact.

## What a groove can transmit

For a groove of radius `g` on pitch radius `R`, the housing bore of radius
`b` leaves the arc `−a ≤ θ ≤ a` about the outward radial direction, where
`cos a = (b²−R²−g²)/(2 R g)`. The default `R=39, g=2.55, b=39.1` gives
`a=89.623°`. Every compressive normal has a positive outward component.
Purely tangential force on that pin cannot come from normal pressure alone.

The arc centroid lies `d=g sin(a)/a=1.6302` mm beyond the pin axis. The old
spread therefore predicts `T(1+d/R)=15626.988`, within 0.002 N mm of both
measured torques. A uniform pull plus a pure couple on the groove can move
the moment back to the pin axis. For the solver's linear twist traction the
component along the load is at least `g/(g+d)=0.610` times the uniform one.
However the normal component pulls on half the arc and pushes on the other
half. The couple increases that component by `g²/(g²−d²)=1.69`. This makes
the couple a useful sensitivity case and a poor model of pin pressure.

For one-sided cosine loading take `θ` towards the tangential load. Pressure
is proportional to `sin θ` on `0 < θ < a` and zero elsewhere. Integrating
its components gives

```text
Ft = T/(3 R)                               = 128.205 N
Fr = Ft sin²(a)/(a − sin(a) cos(a))        =  82.303 N
```

The three radial forces cancel, and each passes through the origin in plan.
The tangential forces still transmit the rated torque.
The resultant is 152.35 N per pin. The actual radial load remains unknown.
This estimate depends on the assumed pressure profile.

## Supported pressure bands

`app/actuator/strength.blood` uses `bw.fea.Load.Bearing` on each named
face, with axial limits inside its supported material. The default strips
below use the widest symmetric interval around each design plane. For the
ring pins the interval is the actual pin length.

| Loaded face | Available interval in Z | Applied interval in Z |
| --- | --- | --- |
| Carrier front seat | 54.4 to 60.6 | 54.6 to 60.6 |
| Carrier rear seat | 43.4 to 49.8 | 43.4 to 49.8 |
| Housing front seat | 54.4 to 60.8 | 54.4 to 60.8 |
| Housing rear seat | 43.45 to 49.8 | 43.45 to 49.75 |
| Second planet push face | 19.4 to 30.6 | 19.8 to 30.6 |
| Housing pin groove | 2.2 to 30.2 | 2.2 to 30.2 |

The 6808 rings span 7 mm each. Exclude 0.3 mm at each chamfer, then
intersect with the hub ending 0.5 mm short (`Layout.hub_end` in
`train.blood`) or the rear housing seat starting 0.35 mm late
(`CLAMP` in `housing.blood`). The unsupported ends remain in the design.
See [axial engagement](actuator-fit.md). The small remaining asymmetry
is removed from the loaded band only, so the pressure centre is at the
bearing midplane.

The planet bush starts at 19.0 and ends at 31.4. The pin starts at 19.4.
The simplified solid's named push face ends 1 mm below the plate where
the pin root starts. The groove spans 0 to 31.5, but `pieces.blood` puts
the 28 mm ring pin 0.2 mm above the 2 mm spigot. No load is applied beyond
the pin ends. At the +X position the housing sees (+82.303, −128.205, 0)
from the ring pin, and the carrier sees the planet push along +Y on the
−Y side of its own pin. The front bearing pushes the carrier along −X on
its +X side, the rear along +X on its −X side. The housing sees opposite
forces on the same sides.

For a pin length `ℓ=28` the ideal profile's maximum is
`Ft / (g ℓ (a/2 − sin(2a)/4)) = 2.306 MPa`. The separate projected
groove check in [calculation.blood](../app/actuator/calculation.blood)
uses the same stock length, giving an average `Ft / (2.5 × 28) = 1.832 MPa`.
Using the full available groove depth of 29.3 mm previously gave 1.75 MPa.
Neither estimate bounds contact stress at the lip.

## Engagement of the pins and fixings

In the 6 / 11 mm drive, the ring pins occupy Z 2.2–26.2 mm. The solid,
pressure study and projected pressure calculation all use 24 mm of stock.
For 128.205 N per pin, this changes the projected average from 1.95 to
2.14 MPa and the nominal factor from 26.67 to 24.34. With ten times that
pin force in isolation, counting unused length gave 2.67 and would pass
a 2.50 limit. The actual pin gives 2.43 and fails. This is a diagnostic
overload on one joint. A wider planet helps only if a longer stock pin
fits, so the advice no longer assigns a continuous width correction.

The housing support and fixing calculations use the same engaged length.
Each of the six printed holes is 10 mm deep. Its M4 insert occupies the
first 8.1 mm from the front face, leaving 1.9 mm free. For a tapped
aluminum housing the assumed engagement is 1.5 diameters, or 6 mm.
The restrained portion remains rigid in this idealization. Actual
load sharing and the compliance of the fastener, insert and surrounding
material need separate evidence.

The [regressions](../app/actuator/equilibrium_tests.blood) exercise both
materials, stock changes, the overload and the absence of reaction below
the insert. The whole-field peak, coordinates and factor are reported
alongside the filtered stress assessment. A peak below the target factor
requires a local review even if every internal check passes.

## Numerical comparison

The following housing results at `799284a` use rigid support on the whole
10 mm hole. They isolate the change in how the load is applied. The current
solver restricts that support to the engaged length above. At `24b74ea`
the default 8 / 12 mm housing gave 6.017 and 5.961 MPa. The fine peak
remained at (43.477, −1.422, 6.418) mm, the largest movement was
0.04792 mm, and the reaction moment about the flange centre was
(−0.010, 0, 15000) N mm. The output results were unchanged. For the
lighter 6 / 11 mm proposal the [local study](actuator-peaks.md) finds
a higher stress at the new restraint edge and a factor below 2.5.

These are filtered von Mises peaks in MPa, using the original exclusions
at the pin roots, fixed faces, fixing threads and grooves.

| Body and loading | Coarse | Fine |
| --- | ---: | ---: |
| Output, old uniform | 29.213 | 27.994 |
| Output, supported pressure | 28.432 | 27.701 |
| Housing, old uniform | 2.459 | 2.701 |
| Housing, uniform with correcting couples | 4.974 | 5.432 |
| Housing, same bearing couples and normal pressure over whole grooves | 7.254 | 7.352 |
| Housing, supported pressure | 5.956 | 5.904 |

For the couple study each meshed face received `(P−C) × F`, where P is
on the design line and C is the face area centroid. On the fine housing
grid both uniform cases peaked at (42.588, 0.122, 0). XY shear changed
from −1.557 to −3.131 MPa. Full-groove pressure moved the peak to the
outer wall at (−20.251, 38.499, 0.608), with hoop tension 7.56 MPa.
Loading just the supported lengths gave a peak at (43.477, −1.422, 6.418)
with hoop tension 6.79 MPa. The supported model is sensitive to the
contact assumption. It provides neither a bound on peak pressure nor a
prediction of actual load sharing, opening or slip.

The production check retains the two 2% flange limits with the correct
signs. It also checks both bodies' signed reaction vectors on their finer
meshes. For the sum `S` of the magnitudes of the applied forces, the
force residual limit is `10⁻⁶ S` and the moment limit is `0.001 mm × S`,
adding the single-load arm allowance from `pkg/fea/loads_tests.blood`.
The one-sided pressure routine in `pkg/fea/spread.blood` allows a small
uniform correction for approximate mesh normals, capped at 0.1% of the
requested force. The nominal reaction errors across all four grids were
below 3 × 10⁻⁹ N and 0.023 N mm. No design or mesh acceptance limit changed.

Regular tests sum the actual support reactions about the world origin on
coarser grids. They include the previous front seat loading as an adverse
case. To run the current four production solves separately, run

```sh
BW_ACTUATOR_STUDY=1 BLOOD_NO_VERDICT_CACHE=1 BLOOD_THREADS=2 \
  blood test --release --show-output --timeout 500 \
  -k "actuator equilibrium transfer on production grids" app/actuator
```
