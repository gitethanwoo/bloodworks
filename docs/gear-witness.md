# When positive gear play still permits interference

**Two second-stage planets can require incompatible sun angles even
when every individual mesh passes.** The first stage also admits
tip-to-root interference at distances with positive calculated play.
These are counterexamples to using the scalar tolerance check as an
assembly guarantee. A floating ring or a different assembly position
can change the outcome. No hardware binding was measured.

## Scope of the existing checks

At revision `5f5482a` the [regression](../app/actuator/gear_witness_stack_tests.blood)
runs the production gear, worst-play and tolerance checks on four NEMA 17
layouts. All pass. The printed cases are the 6808 six-screw 8/12 mm
default and 6/11 mm search winner, and the 6807 four-screw 8/8 mm
winner. The milled 6807 four-screw winner uses 8.5/8 mm, a 4 mm
mount and a 3 mm rear flange.

All four have 12/36/84 teeth, module 0.8 mm, 20° flanks, a 19.2 mm
nominal centre distance and the same transverse profiles. Their
axial tooth intervals overlap. The [gear builder](../app/actuator/gearing.blood)
checks meshing at the nominal distance. The [motion sweep](../app/actuator/turning.blood)
checks nominal centred gearing. The [stack](../app/actuator/tolerances.blood)
tests each pair separately. It enumerates the corners of a scalar
distance and tooth-thickness model. It takes backlash from a returned
meshing record even if that record also contains faults.

Each tooth may be 0.015 mm thicker or thinner at the pitch circle.
Represent a uniform increase by subtracting it from that gear's
backlash allowance, including on the shared ring. With both teeth
thick and the distance at its tight end, the results are as follows.

| Stage, pair | Distance range (mm) | Reported minimum (mm) | Involute play at working pitch (mm) | Form warnings |
|---|---:|---:|---:|---:|
| Printed first, sun | 19.2 ± 0.15 | 0.064949 | 0.063621 | 1 |
| Printed first, ring | 19.2 ± 0.15 | 0.056796 | 0.058124 | 2 |
| Milled first, sun | 19.2 ± 0.0975 | 0.100765 | 0.099901 | 1 |
| Milled first, ring | 19.2 ± 0.0975 | 0.097322 | 0.098185 | 2 |
| Second, sun | 19.2 ± 0.04 | 0.006173 | 0.006100 | 0 |
| Second, ring | 19.2 ± 0.04 | 0.005594 | 0.005667 | 0 |

The external pair tightens at smaller separation, the internal at
larger separation. The stack adds tooth allowances at reference
pitch. At distance d the working circles multiply those allowances
by d/19.2. This correction alone changes no sign. Positive involute
play omits any contact off the involute.

## Second stage at one carrier position

Fix the carrier and ring at zero turn. Use the high tooth thickness
on all gears. In the transverse plane take +X and 120° as the first
two pin directions. Move pin 1 by −0.0149 mm and pin 2 by +0.0149 mm
along their respective counterclockwise tangents. Keep the third
pin nominal. Move the sun axis 0.0149 mm toward 60°, representing
an offset small-bearing pocket in the output carrier. Each placement
is inside the 0.015 mm estimated error. Allow the sun and each planet
to rotate independently. For these axes even the individual form
checks pass.

Start with the ring centred and the bushes centred on their pins.
Measure phase as reference pitch radius times rotation, modulo
p = π × 0.8 mm, so the sun has one common phase for both planets.
The [geometric exclusions](../app/actuator/gear_witness_phase_tests.blood)
leave the following **necessary** intervals in pitch mm.

| Pin | Planet phase relative to half a pitch | Sun phase |
|---|---:|---:|
| 1 | −0.002870 to +0.032613 | −0.075977 to −0.009822 |
| 2 | −0.032613 to +0.002870 | +0.009822 to +0.075977 |

The sun intervals miss by 0.019644 mm. The third planet cannot
repair that contradiction. Restoring the sun to the axis leaves
0.011547 mm of common interval. Restoring nominal tooth thickness
instead leaves 0.040539 mm. A positive interval leaves the question
open because other points could still interfere.

### Allow both bushes to translate

Shift the ring centre 0.0149 mm toward 60° too. This is inside both
housing bores. Placing each ring pin halfway along that translation
fits the 0.020 mm notch and even the milled 0.015 mm groove allowance,
including up to 0.006 mm extra pin radius. The [specified m6](../app/actuator/files.blood)
planet dowel can reach Ø6.012. With the drawn Ø6.020 bush, allow
any displacement within a 0.004 mm disc at each pin.

| Profile readout | Centred ring and bushes | Shifted ring, free bushes | Also vary ring phase by ±0.05 pitch mm |
|---|---:|---:|---:|
| Cubic faces | −0.019644 | −0.018419 | −0.013240 |
| Analytic involutes | −0.019644 | −0.018419 | −0.013240 |
| Chords at 0.0001 mm | −0.019495 | −0.018232 | −0.013018 |

Entries are signed overlaps of necessary sun windows. The last
column is the largest upper bound across 20 contiguous ring-angle
intervals. Each probe stays inside the ring over its entire interval.
This is an angle sensitivity trial. The table holds each ring centre
fixed. At 0.010 mm bush travel with the shifted ring and zero turn
the same test becomes inconclusive. Actual bushing bore after fitting,
bearing freedom, ring recentering and elastic deformation need evidence.

### How seven points per pin can reject every spin

A material point excludes an open interval of orientations of the
opposing gear. For a point at polar coordinates (r,θ) relative to
that axis, the interval centre is Rθ and its half-width is the
tooth's angular half-width at r times pitch radius R. For the planet
subtract p/2 from the centre. Keep only a connected union of excluded
arcs containing p/2. If it runs from a to b, the remaining window
is [b−p,a]. Discarding a disconnected exclusion only widens this window.

1. Take the ring tooth centre at radius 33.6 and both sides at 33.4.
   Their exclusions constrain the planet. Place flank probes 0.0001
   pitch mm inside the material. For a moving bush of radius h, use
   the narrower tooth at r+h and additionally subtract R asin(h/r)
   and 0.0001 mm from each exclusion half-width.
2. On the planet teeth facing the sun take the two centres at radius
   14.4 and the two inward flanks at 14.2. Keep points inside the planet
   for its **whole** remaining orientation window by subtracting its
   half-range too. Each point then excludes a sun interval.
3. Intersect the two necessary sun windows. Using 300 radii per
   profile instead gives −0.020032 and −0.019123 mm in the first
   two cases. The [section reader](../app/actuator/gear_witness_tests.blood)
   checks radial and angular monotonicity of the cubic flanks from
   their Bernstein coefficients. The other two methods evaluate
   the involute directly and intersect circles with actual facet edges.

## First stage and rounded roots

At the adverse printed distance the [strict point tests](../app/actuator/gear_witness_point_tests.blood)
find positive overlap at centred gear timing. The left axis is at
(0,0) and the planet at (d,0). Angles are first-carrier turns. Both
points are 0.001 mm inside the planet tip. The last column is
angular material margin expressed on each reference pitch circle.

| Left gear | d (mm) | Added thickness per tooth (mm) | Common point (mm) | Turn | Margin (mm) |
|---|---:|---:|---|---:|---:|
| Sun | 19.05 | 0.015 | (4.098115, 0.461331) | +2.510716° | 0.006354 |
| Ring | 19.35 | 0 | (34.307227, 0.230311) | −2.137083° | 0.002194 |
| Ring | 19.35 | 0.015 | (34.307227, 0.230311) | −2.137083° | 0.009694 |

The point and its mirror exclude every constant timing offset during
a full fixed-distance roll. Each point also lies inside both cap
triangulations at 0.005, 0.0005 and 0.0001 mm facet tolerance. At
nominal separation each point is outside the planet. Thinning both
teeth by 0.015 mm also removes these particular witnesses.

The two tight distances are independent trials. The external one
can be made locally with a centred carrier, the mount offset 0.075
mm in the housing and the motor another 0.075 mm toward planet 1.
Both nominal printed fit clearances and the screw holes permit those
offsets. This tests the assumption that the first carrier always
splits misalignment equally. The extreme internal distance depends
on relative carrier and ring float beyond the ring bore clearance
alone. It remains a pair calculation.

For the milled extremes the sampled centred tip and root margins
stay positive. With thick teeth, a 0.046 pitch mm timing shift gives
strict overlap on both pairs before their ideal half-plays of 0.05021
and 0.04884 mm. This establishes early contact in those pair trials.
It does not establish a locked assembly.

## Repeat

```sh
BLOOD_THREADS=2 BLOOD_NO_VERDICT_CACHE=1 nice -n 14 blood test --release \
  --show-output -k "gear witness" app/actuator
```

Measure the pin patterns, small-bearing pocket and all three gear
profiles together. Check backlash and contact through a full roll
with the ring and bushes allowed to move under realistic loads before
relying on the worst-case play estimate.
