# Toroidal fillets with fitted STEP rims

A revolved fillet may have a fitted cubic boundary where it meets a cone
or a plane. On the fan drum, the distance of one rim from the axis varies
by about 0.002 mm. Replacing it with a circle would move the trim. The
writer keeps the spline, its start and the neighbouring face unchanged.

## When a meridian works

The writer can open a regular ring torus along one exact minor circle
arc if both boundary starts already lie on the same half-plane through
the axis. Each boundary must be one closed edge with an isolated start
and one opposite use on a plane or a coaxial cone. At least one is a
cubic spline. Any circular rim must adjoin a plane.

For a spline, recover the joins omitted at double knots and check that
the written knots still increase. On each cubic span the projected
radius vector and its derivative are convex combinations of controls
and control differences. A strict common sign for every cross product
proves monotone angular travel. An open half-plane per span and a total
turn of 2π prove the rim crosses the cut just once.

Bound the squared distance to the axis using degree-six Bernstein
coefficients. Together with the height interval this gives a rectangle
in an axial section. Its nearest and farthest distances to the tube
centre bound the residual throughout the span. Bisect inconclusive
spans at most ten times, then decline the cut if the bound still
exceeds the existing 0.00001 mm fit budget. Check the adjacent surface
too. Separate height intervals keep the two complete rims disjoint.

The two rims must wind in opposite directions. The first rim and the
face sense select the directed arc into the fillet, shorter than π.
The STEP loop uses this arc once each way. Unproven cases keep the
previous bounds and can still trigger importer warnings.

The file audit counts this extra edge only after checking its owning
face and loop, opposite uses, adjacent openings, closed rim records,
vertices, arc direction, centre and radius. The continuous fit proof
belongs to the writer. The audit does not repeat it on arbitrary files.

## Checks

Run `blood test --release -k "ribbon seam"`. The controls include
a translated and tilted frustum, a reversed cavity, displaced starts,
damaged cubic handles, lost knot precision and balanced but incorrect
STEP references.

Compared with `b424b21`, Open CASCADE 7.9.3.1 reported two fewer
missing seam edges on the drum. The two remaining warnings were on
the inside and outside cones. Both versions yielded one valid solid,
one shell, 187 faces, 268 loops, 525 edges and 349 vertices. Volumes
were 95936.87294168842 and 95936.87294168853 mm³.

Nine additional comparisons used the revolved test profile, its
cavity and a version with a side drilling, each in three poses.
Warnings fell from three to one on each. All had unchanged topology
and zero faulty faces. The largest absolute volume change was under
0.002625 mm³. Integrating π times the squared profile radius over
height gives 29432.4578503 mm³ for the undrilled solid. Its three
imports measured 29432.44874 to 29432.45738 mm³. The 179 contact
exports and manifest were byte-identical.

## A cone between two fitted fillets

A cone can use a straight generator between two certified ribbon starts
when both rims turn once about the cone axis in opposite senses. The
writer checks that their height ranges are disjoint and both starts
follow the same ray on the positive side of the tip. No point moves.

Any side opening must already have an independently verified cylindrical
bore ending on the cone. Its entire control hull must be between the rims
and strictly behind the tangent plane containing the proposed generator.
A hole across the cut leaves the previous separate bounds in place.

The audit checks the directed line against the cone radius and angle.
It allows a fourth incident edge at either start only when both adjacent
toroidal cuts are accounted for and each window belongs to a bore mouth.
Run `blood test --release -k "cone ribbon"` for clear and obstructed
openings, altered records and reversed edge uses.

Against `d6ec832`, the outer cut removed the drum outside warning in
Open CASCADE 7.9.3.1. Counts and measured volume were unchanged at
95936.87294168853 mm³. The inside wall still required a separate cut.
