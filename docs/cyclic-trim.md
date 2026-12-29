# A closed cubic as a trim hole

For a `bw.solid.Nurbs` surface with a unit square parameter domain, draw one
`Sketch.curve` and repeat its starting point at the end. Either direction works.

```blood
let rim = bw.solid.Sketch.start(0.5,0.625)
    .curve([(0.375,0.75),(0.25,0.625),(0.375,0.5),(0.5,0.625)])
let outline = bw.solid.Sketch.rect(width: 1.0,depth: 1.0,at: (0.5,0.5))
let face = surface.trim(outline.hole(rim))?
assert face.contains(0.5,0.625)
assert face.at(0.375,0.625)? is .None
```

The boundary belongs to the face. Coordinates are UV parameters. The four
quadrants of this Catmull–Rom curve have area `41/15` in total after scaling
the radius to one. The first quadrant in the drawing direction follows
`(1 − 2t² + t³, t + t² − t³)` relative to the centre in those units. It passes
through `(5/8,5/8)`. For a circular hole use `Sketch.circle`.

## Winding and extrema

The sketch walks an outline counterclockwise and each hole clockwise. A
periodic edge stores its common endpoint once. Reversing it keeps knot zero
fixed and sends knot `i` to `(n − i) mod n`. This keeps the endpoint, curve
and tangent consistent at the join. The closing tangent in the full edge
parameter is `n(P₁ − Pₙ₋₁)/2`. At the exact fraction `k/n` the curve
interpolates `Pₖ` even if multiplying the fraction by `n` rounds away from `k`.

Each cubic span is split at coordinate extrema for trimming and sewing.
When a derivative `At² + Bt + C` vanishes at the end, it factors as
`(t − 1)(At − C)`. The end is already a knot, so only the second factor
can supply an interior cut. A distinct nearby root still counts.

Run `blood test --release -k "cyclic trim"` for both windings, longer rings,
an extruded area check and a transposed insert on a 6 × 6 × 2 mm box.
The tests also reject repeated interior visits to the start, crossings,
insufficient clearance and an endpoint outside the knot domain.
