# Tangent circles on the fan drum

The three outer fillet contacts in the [drum sketch](../app/fan/head.blood)
are circles. At `ec0e12e` the trace used a surface walk on these edges
while resolving contacts in the body. At tangency the normal error grows
quadratically with sideways motion. A walk could drift along an axial
section while still meeting the ordinary surface checks.

For each ring on the standalone drum, all 168 original vertices matched
the starting radius and height within 8 × 10⁻¹⁵ mm. The largest distances
from those parallels after walking were 0.000743, 0.000118 and 0.001033 mm, going
from the back to the front. The fitted spline at the front wandered even
farther. Its sampled radius in the assembled fan ranged from 54.364586
to 54.366745 mm. The [ribbon writer](step-ribbons.md) preserves such
splines when they are already part of a traced boundary.

## Where the discrepancy comes from

Open CASCADE 7.9.3.1 imported both archived files without warnings.
On the assembled drum, face 3, wire 1, use 3 (edge 9), at parameter
288.19501635638386 the 3D curve and lifted trim differed by
0.00162735311 mm. The edge tolerance was 0.00000184783 mm. The 3D
point itself lay just 2.04 × 10⁻¹¹ mm off the torus. The trim's azimuth
error of 0.0000299329 radians accounts for 0.00162735302 mm of travel.
On edge 5 both incident faces showed about 0.00035254 mm disagreement.

There was also a much smaller spatial fit error. In a local axial frame
with height `h` and radial distance `ρ`, check the torus directly with
`hypot(ρ − R, h) − r` and the cone with
`(ρ − R₀) cos α − h sin α`. Sampling each 3D spline knot interval in
512 steps found a 0.00000157226 mm torus residual on edge 3, above the
imported 0.00000121194 mm tolerance and below Blood's 0.00001 mm fit
budget. An azimuth correction alone would leave this error in place.

## When tracing preserves the circle

The [ring check](../pkg/step/seams/tangent.blood) applies after a walk
fails the usual circle test. In an axial section, a parallel plane or
coaxial cone gives a line. The foot of the perpendicular from the tube
centre to this line must coincide with the unchanged start and lie one
minor radius away. The cone must be on its positive side. A discrepancy
δ in that distance also has to satisfy `2 r δ < MEET²`, bounding the
squared half-chord of a nearby secant. The roundoff allowance for the
support and original vertices is capped at 10⁻¹² mm.

Both incident faces must follow the entire unbranched ring. Every
original vertex must lie at the same height and radius. Steps advance
in one sense, each less than a quarter turn, through one full turn.
The original points must pass the existing circle fit. Failure keeps
the ordinary walk. No spline controls are rewritten.

For a meridian past 90°, both full circles must be verified parallels,
one at a pole of the tube section beside a plane and one at a cone
contact. The fixed starts, opposite uses and face sense must select a
short directed arc. The plane still has to contain the pole within
`SAME`. Writing it through a point on its other rim can shift the plane
by about 3.4 × 10⁻¹¹ mm on readback.

## Verification

Run `blood test --release -k "tangent parallel"`. Controls include a
transverse cut, a reversed cavity, reflections, altered axes, doubled
or broken rings and positive and negative 10⁻¹⁰ mm perturbations that
pass the ordinary circle fit. The fan test checks the three centres
and radii against the sketch in two poses through three readbacks.

For each face use, compare the imported 3D curve with its lifted trim
at 1,025 equally spaced parameters, the ends and quarter points of each
knot interval in either representation, and points near both ends.
The following are sampled maxima over the six uses of the three rims.
Counts above tolerance cover all 1,048 uses on the drum.

| Drum pose | Old maximum (mm) | New maximum (mm) | Uses above tolerance, old → new |
| --- | ---: | ---: | ---: |
| Standalone | 0.00163234 | 1.92 × 10⁻¹³ | 20 → 14 |
| Assembled | 0.00162735 | 5.53 × 10⁻¹³ | 19 → 14 |

Both poses, a further rotation and translation, and a reflection each
passed direct import and three native re-exports. All 16 imports gave
one valid body, one shell, 187 faces, 268 wires, 524 edges and 348
vertices, without warnings. Across the six affected uses the largest
sampled mismatch was below 3.45 × 10⁻¹¹ mm. Fourteen other uses still
exceeded tolerance in each file. Native tracing kept 514 edges, with
ten extra seam edges in STEP.

For a separate volume check, Open CASCADE's Gauss–Kronrod integration
at requested relative precision 10⁻¹⁰ gave 95936.872944 and
95936.868699 mm³ for the archived standalone and assembled drums.
The regenerated values were 95936.880143 and 95936.880144 mm³.
Native boundary integration gave 95936.880226 mm³ in both poses.
These are numerical measurements with residual differences.

The two affected exports had the following SHA-256 digests in isolation.

| File | Archived | Regenerated |
| --- | --- | --- |
| `fan/step/drum.step` | `e62bc006b82e29eeba89b315a964be58fd6db88564d1cb01012b613b9c65d268` | `e76a8b49a1997f1439818fed794ac0aebea34d428138ca6943036e3f80d6dffb` |
| `fan/desk-fan.step` | `8041084976e7818da7ee74deb71473fa1719813ee4a249fabb207519a3affedc` | `f8092fba1a9d10f45d1bf191a2a208768e6be61b984d611affc167ed252bb4e5` |

The other 30 regenerated fan parts were byte-identical. Reading the
archived standalone and assembled drums and re-exporting each drum
three times produced byte-identical results with the old and new code.
A scan of all 365 archived exports found these same two files had the
only torus-to-plane or torus-to-cone spline rims. None of 125 torus
faces had two uncut single-circle bounds. This inventory was a check
of existing files, separate from the fan regeneration.
