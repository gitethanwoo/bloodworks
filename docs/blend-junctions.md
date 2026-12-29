# Fillet junctions and setbacks

Use `bw.blend.fillet` or `fillet_sized` for a corner where four or more straight sharp edges meet. Select **every edge at that vertex**. If their radii agree there and one sphere touches all the incident planes, the fillets meet on one spherical face. This also works inside a recess. A pyramid with a base incircle and its apex directly above the centre is one example. Its edges may have unequal lengths and meet at unequal angles.

## Setting the transition distance

A setback moves the end of the ordinary fillet away from the original vertex. A rolling ball changes radius between that station and the spherical corner. The corner radius may be larger or smaller than the edge radii.

This box has three different edge radii. From its upper corner at (10, 15, 10) mm the ordinary fillets resume 6 mm along −Y, 7 mm along −X and 8 mm along −Z.

```blood
let box = bw.solid.Solid.block(width: 20.0, depth: 30.0, height: 10.0)?
let at = bw.solid.v3(10.0, 15.0, 10.0)
let corner = bw.blend.Setback {
    at, radius: 1.5, distance: 6.0
    along: [("block +y side", "block top", 7.0), ("block +x side", "block +y side", 8.0)]
}
let part = bw.blend.fillet_sized(box, edges: [
    bw.blend.Sized { between: ("block top", "block +x side"), sizes: [(at, 1.0)] }
    bw.blend.Sized { between: ("block top", "block +y side"), sizes: [(at, 1.1)] }
    bw.blend.Sized { between: ("block +x side", "block +y side"), sizes: [(at, 1.2)] }
], setbacks: [corner], tolerance: 0.001)?
let step = bw.step.trace(part)?.step("setback box")
```

For a single ordinary radius, pass `setbacks: [corner]` to `fillet` with `edges:` or `all: true`. Give one `Setback` per vertex. `distance` is measured in mm along the original sharp edge from that vertex. Each `along` entry overrides it for one incident edge named by its two faces in either order. A setback at the opposite end must leave a stretch of ordinary fillet between them.

## Supported geometry

- All incident edges are straight and sharp. They form a single ring of planar faces and are either all outer or all inner. A setback needs at least three such edges with a constant ordinary radius on each. At least one edge radius must differ from the specified corner radius. The selected edges must be roundable in one operation without staging a larger or mixed corner first.
- Three independent plane offsets determine the centre. Every plane must touch the same sphere to within 0.00000001 mm. Increasing the facet tolerance does not change this test. Each projection of the centre onto a sharp edge must lie strictly inside that edge. The contact arcs must go once around the direction from the centre to the old vertex.
- Each setback must lie beyond this projection, before the other end and clear of its trimming. On the intervening length `L`, the radius follows `r₀ + (r₁ − r₀)(10u³ − 15u⁴ + 6u⁵)` with `u` ranging from zero to one. The slope and second derivative vanish at both ends. This gives tangent joins between the spherical corner, the transition patches and the cylindrical fillets.
- Short transitions are screened over their whole length. For angle `θ` between the two outward normals, set `k = sec(θ/2)` and `Δ = |r₁ − r₀|`. The bounds are `1.875 Δ / L < 0.9` and `(1 + k) max(r₀, r₁) 10 Δ / (√3 L²) < 1`. They conservatively exclude folds in the rolling envelope. Increase the distance or reduce the radius change if refused.
- For two symmetric ridges alternating with two valleys, use the [four-edge saddle](blend-turns.md). Partial rings, curved supports and general mixed turns remain outside these constructions. The existing three-edge, smooth continuation and chamfer rules still apply outside this class.

## Checking the result

The cap and the neighboring fillets share their boundary vertices. The finished solid must pass the mesh inspection and true-edge trace. The trace must recover one tangent edge per incoming fillet. Both ends and the midpoint of each seam are checked against both surfaces and their directed normals.

Run `blood test --release -k junction` and `blood test --release -k setback`. The pyramid tests apply Steiner’s formula to the smaller inner offset. Setback tests integrate the signed volume of the rolling envelope, with analytic integrals over its circular arcs and Simpson integration along each edge. The box also has a separate numerical sweep check.

The following STEP exports were read by Open CASCADE 7.9.3.1. Each produced one valid solid and one shell with no faulty faces. The box transferred without warnings. For each pyramid the reader reported adding a missing seam edge, increasing the imported edge count.

| Shape | Faces | Reference volume (mm³) | Open CASCADE (mm³) |
| --- | ---: | ---: | ---: |
| Square pyramid | 18 | 1197.168927460 | 1197.168927460 |
| Irregular pentagonal pyramid | 22 | 1105.506255601 | 1105.506255601 |
| Hexagonal pyramid | 26 | 1040.990423767 | 1040.990423767 |
| Box with three setbacks | 13 | 5983.139655531 | 5983.139655546 |
| Square pyramid with larger corner | 22 | 1230.748122985 | 1230.748123237 |
| Irregular pentagonal pyramid with smaller corner | 27 | 1106.042664854 | 1106.042664894 |
