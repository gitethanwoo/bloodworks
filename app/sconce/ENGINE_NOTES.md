# What the sconce found in `bw.solid`

Problems 1, 2, 3 and 8 are mended: `walls` lists every thin place, the camera no longer mirrors, white is a material and an
unknown material is refused. They stay here as a record of what was found. 4 to 7 are open.

## Wrong

**1. `Solid.walls` leaves out thin places.** It joins places that are separate and tells of the thinnest only. That one
is right, but on six parts of the sconce it lists 43 of the 59 thin places. Among the missing are the carrier's screw holes to
its outside (2.742 mm) and the sleeve at its thread (1.893 mm). In case 1, a bar with two holes 50 mm apart, each 5 mm from the
same side, gives one place that reaches from end to end.
- Cause: `chk_same_place` (`checks_walls.blood`, line 389) lets two lines that start on edges join although they lie between
  different faces, as long as they share one face and run about the same way. Along a round edge neighbour joins neighbour,
  and so a screw hole ends up in the same place as the chamber beside it.
- Tried: without that rule all 59 places are listed and the bar gives two. No test of the engine notices that it is gone. It
  is there for the bottom of a groove, whose lines may belong to either flank, so such a place may now be listed twice.
  Perhaps it should ask that the two faces that differ meet at that edge.
- Related: `ChkShape.outside_edge` (`checks_wall_edges.blood`, line 304) gives a line the whole length of its edge as its
  stretch, so the lower place on the bar still claims z 0 to 100.
- Meanwhile: `thin_places` in `checks_solid.blood` gives every triangle a face of its own and gathers the pairs again. Two
  places between the same two faces count as one there. It can go when this is mended.

**2. `Camera.rig` mirrors left and right.** Seen from +y with z up, a point at x 10 comes out right of the middle.
- Tried: `let right = v3(0.0 - k, 0.0 - s, 0.0)`. All three photos match exactly as well as before, with the camera on the
  other side.
- Meanwhile: `wall_on_left` in `photos.blood` asks the engine which way round it is, so the sconce works either way.

**3. A material that the renderer does not know shines like the lamp.** "steel" and "white" both render as 254, 254, 254. A
spelling mistake does the same. It should be refused.
- White is missing, and the sleeve and lampholder are white. They are drawn as brass and look like a brown column in the
  glass.
- Tried: "white" as a fifth material that sends light in every direction alike. The column turns pale grey, as in the
  photos. Its upper end can still be made out. The pictures are in `output/white-sleeve`. When the engine has it, `Part.finish`
  in `pictures.blood` should give it to the sleeve and the lampholder.
- The patch only adds white. A name that the renderer does not know still shines with it.
- Dark rubber is missing too.

**8. The floor of a fading groove missed its ramp.** Where the outline turns along a groove, the floor turns a little sooner or
later. The floor was cut at the same fraction of its length as the outline, so on the arm it met the ramp in the wrong place,
with a corner 0.002 mm off the ramp. The STEP export found it: the corner was not on both surfaces. Now the floor is cut at the
point beside the outline, and the channel is 5.338 mm from the end of the flute instead of 5.349.

**4. A groove could fade only within its last edge, and only in a curve.** `ramp: .Straight` rises at one slope and cuts away
half; `.Curved`, the default, is the parabola as before. A fade is measured along the outline and crosses as many edges of that
name as it needs, with one face for each. The sconce still uses the curve.

**5. A smooth sweep swung out where the points were uneven.** A step longer than its neighbour is taken for a straight run, and
no step is entered faster than its length allows. After 100 mm, steps of 50 mm and a corner of 0.3 rad the bar dips 0.66 mm
instead of 1.09, and steps of 10 and 15 mm build. Spacing by chord length or its square root was compared: both swing out
further. Even points give the same curve as before. Where a path bends, put the points about evenly. `Sketch.curve` still wants
even points.

**6. Asking whether something fits all the way into a blind hole.** `passage` called a blind hole not clear, and there was no
short way to ask. `seating` pushes a round pin straight in and tells whether it gets to its depth with a wall round its tip,
what it lands on, how much room is left, and the thickest pin that would fit. For a path that bends, `Passage.reaches` says
that the probe gets to the end, whatever lies beyond. `enclosed` is exact along the path now, looking in 16 directions; a slit
narrower than that can still be missed.

**7. Counting, telling apart and listing parts.** `Health.holes` counts the holes that go through, from the Euler number of each
shell. Voids do not count, a hole with three mouths counts as two, and a solid that is not sound gets no number. Every `Face` of
a scene has its `part`. `Sheet` and `Look` take a `palette`; `Palette.spread(n)` makes one. Marks that are hidden, cut away or
off the plane of a cut are dashed, and the drawing says so. A `Group` keeps parts and their names in one list for every check.

**9. STEP export refused many swept bars.** "No curve fits", for sharp and for rounded corners. There were two causes. The pieces
of a seam ended at equal fractions, never where the bend of the path changes. And where two faces go on into each other
smoothly, the place where they cross says little about where the seam is. Now a seam along the edge of a patch is read from the
patch itself, and so is a corner on it; elsewhere the pieces may also end at the corners of the facets.

## Falls short

**7. What is left of it.** `walls` leaves out the 2 mm front edge of the bracket's spigot, between two chamfers. That is within
its documented limit of 50 degrees, but such an edge is worth a finding.

## Looked into, and not the engine

The arm is up to 0.098 mm off the old drawing at its chamfers. The engine is right: at y 28 its chamfer measures 0.700 mm, as
asked, and its side lies at x 25.4541, as the taper says. The old tool widens the chamfer with the taper, to 0.849 mm there.
