# A common phase for the matched gear trial

**The [matched cuts and placements](motor-reversal.md) admit one
simultaneous, unloaded roll of both stages.** The calculated lower
bound is 0.006 mm of phase at reference pitch on each mesh, including
rounded roots. This is a sufficient margin for the proposed geometry.
It gives neither the physical flank gap nor the loaded reversal. Keep
purchasing and machining on hold.

This result uses the 12/36/84 spur train with 0.120 and 0.060 mm
total nominal play. It assumes the proposed ±0.002 mm per flank limits
the **whole finished profile** in equivalent pitch arc, including
indexing. A tooth thickness reading at one radius is insufficient.
The roots must stay within the specified cutter and fillet family.
All axes are parallel and all offsets are radial bounds relative to
the corresponding carrier throughout a turn. No supplier or assembly
measurements were available.

## One coupled motion

In radians, let the ring turn by γ and the output turn by C. Set the first
carrier and bonded second sun to 8C − 7γ and the first sun to 64C − 63γ.
At either carrier angle c, turn each planet by c − 7(c − γ)/3 + π/36.
The first term follows the carrier, the second gives rolling relative to
the ring and the last puts a tooth opposite a gap. The 120° station
offset is a whole number of pitches on each wheel. The same motion
therefore works for all six planets if each pair clears at those phases.
The [indexing tests](../app/actuator/matched_phase_tests.blood) compare
both routes to each mesh at six output positions and three ring angles.

The proof below covers every c. Even holding these gear positions at
their γ = 0 settings while the ring alone moves to either proposed stop
costs at most 33.6 × 2 asin(0.005 / 78) = 0.004308 pitch mm, leaving
over 0.00169. The flange can turn independently downstream. The motor
angle here is at the sun, after any D-shaft slip.

## Covering the contact region

Allow 0.004 mm of pin displacement and 0.006 mm of installed bush motion
in any direction. Add the sun or ring centre error to get a disc of
relative translations of the planet. This includes simultaneous motions
even when extrema for different pairs are incompatible. The check adds
0.0014 mm per wheel for a [numerical surface comparison](#surface-comparison).

| Pair | Relative disc before numerical cover, mm | Boxes visited | Accepted boxes reaching a fillet region |
|---|---:|---:|---:|
| First sun | 0.040 | 30,545 | 692 |
| First ring | 0.015 | 1,959 | 68 |
| Second sun | 0.015 | 252,101 | 1,665 |
| Second ring | 0.015 | 293,489 | 1,462 |

The [subdivision](../app/actuator/matched_gears_tests.blood) starts with
the whole possible overlap of the tip discs, using the exterior of the
tip circle for a ring. Reflection suffices for the lower half. In local
coordinates the sun or ring has centre 0, pitch radius A, and the planet
has nominal centre d = 19.2 and pitch radius B. For a point z = (x,y) use

    U(z) = A atan2(y,x) − B atan2(y,|x−d|).

This combines the two polar angles in pitch mm. At centred timing,
the distance to simultaneous tooth centrelines is half a pitch minus
the absolute remainder of U modulo pitch. Subtract both material
half-widths there. A positive result excludes that point for every spin
on the coupled motion.

Over a box, bound U from its midpoint and half-diagonal. Its gradient
has magnitude d |z−A| / (|z| |z−d|), since A+B = d externally and
A−B = d internally. Maximise the numerator and minimise each denominator.
The widest outer tooth occurs at the nearest radius, the widest ring
tooth at the farthest. Allow the planet centre to move by e as well.
The gradient of either signed edge phase has norm B/base on the involute.
Continue the formula past the tip for this bound. On a rounded outer
root the norm is hypot(B/r, dh/dr) for material half-width h. Both
terms in magnitude decrease toward the form, so use the smallest
possible r including e. Subtract e times the largest gradient norm.
The code subtracts a further 10⁻⁸ mm for arithmetic and bisects unresolved
boxes. An exhausted budget or non-finite bound fails the test.
This is floating-point enclosure work without directed rounding.

## Which profile is largest

The [section equations](../app/actuator/matched_profile_tests.blood)
use the full addendum, 0.002 mm shallower dedendum, 0.309 mm rounding
and both flanks thick by 0.002 mm. The following signs explain why
intermediate depths and radii cannot add more material.

- For an outer root let R be pitch radius, ρ the cutter radius, q the
  depth of the cutter centre and v its tangential displacement divided
  by q, between 0 and cot α with α = 20°. Write s = q + ρ/√(1+v²).
  The rolled section has r² = (R−s)² + (sv)² and
  dh/dr = [s(1+v²)−R]/(rv). The numerator stays negative up to the
  form for these non-undercut gears. At fixed r, increasing dedendum
  changes h at tan α − 1/v ≤ 0. Increasing ρ at fixed dedendum changes
  it at sec α − tan α − v/(1+√(1+v²)) ≥ 0.
- For a ring corner let L = root radius − ρ, b the base radius,
  Q = √(L²−b²) and D = √[((L+ρ)²−r²)(r²−(L−ρ)²)]. From the circle
  intersection, the derivative of h with respect to root radius is
  (R/L)[Q/b − (r²−L²−ρ²)/D]. With respect to ρ at fixed root it is
  (R/L)[(L−Q)/b − ((L+ρ)²−r²)/D]. Both vanish at the form. Farther
  out the first is negative and the second positive. The involutes
  themselves are independent of these two dimensions.

## Surface comparison

At 1,024 radii on four maximum-stock profiles, the [generated cubic
and circular faces](../app/actuator/matched_surface_tests.blood) agree
with the independent section equations within 0.00000012 pitch mm.
This part is sampled. For the 0.001 mm facets, every chord on one
repeating tooth and gap was covered by intervals at most 0.0002 mm
long. Distance from a midpoint to an explicit point of ideal material
plus half the interval length bounds the whole interval. The largest
bound was 0.001100 mm. Extending radially inward on an outer gear
can only reduce the distance. Extending outward on the ring scales
it by at most 35/32 inside the possible contact region. Both fit
the 0.0014 mm numerical cover. This checks the four generated cuts,
without assigning any extra tolerance to real parts.

## What breaks the result

- At the earlier printed pair estimate of 19.07492 mm, the matched first
  cuts give 0.023090 mm of involute play. At a first-carrier angle of
  +2.758057° the point (4.129855, 0.645524) mm lies inside both a
  planet tip and the sun root, also on the two cap triangulations.
  The axes are (0,0) and (19.07492,0) in the carrier frame.
- Restoring the [older tooth and axis errors](gear-witness.md) on
  the matched second stage separates the two necessary sun windows
  by 0.029668 pitch mm with centred ring and bushes.

Both controls lie outside the proposed matched limits. Verify installed
centres, full profiles, alignment and motion under load before using
the [reversal budget](motor-reversal.md).

```sh
BLOOD_THREADS=1 nice -n 14 blood test --release --timeout 10 \
  --show-output -k "matched gears" app/actuator
```
