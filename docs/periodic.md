# Periodic curves and surfaces

For a closed cross section, choose `bw.solid.PeriodicSpline`. For a wall that wraps around a bore or a ring that closes in both directions, use `bw.solid.PeriodicSurface`. Keep one editable copy of each control. Moving a point near the seam changes both sides together. A simple seam of degree p has matching derivatives through order p − 1, so cubic curves keep position, slope and curvature continuous wherever the tangent is regular. See [McNeel’s explanation of periodic knots](https://developer.rhino3d.com/en/guides/opennurbs/periodic-curves-and-surfaces/).

## A hollow sleeve

This example uses short names inside `bw.solid` and requires a tasks context for sewing. The four corners control a rounded outline. The curve passes inside the corners, so the control dimensions exceed the outside dimensions.

```blood
let outside = PeriodicSurface {
    u: .Clamped(Knots.uniform(1,2)?), v: .Periodic(Cycle.uniform(3,4)?), net: []
}
let inside = outside.clone()
for z in [0.0f64,10.0] {
    for (x,y) in [(1.0f64,1.0f64),(-1.0,1.0),(-1.0,-1.0),(1.0,-1.0)] {
        outside.net.push(v3(6.0*x,6.0*y,z))
        inside.net.push(v3(4.0*x,4.0*y,z))
    }
}
let part = outside.sleeve(inside)?
let health = part.inspect()
```

The walls share the same circumferential degree, knots, direction and seam. Align the start of both walls. The two rims join corresponding points with straight lines. This creates a through-hole. Specify the second wall yourself when a particular clearance or wall thickness matters.

For a wall that changes shape along its length, use `PeriodicSurface.loft([base, waist, lip])?` with two to four periodic profiles sharing the same cycle. The output wraps in u and interpolates the profiles at equally spaced stations in v. As with [ordinary lofts](freeform.md#loft-and-reuse-a-boundary), check for overshoot and nonpositive weights.

For a doubly periodic net such as a toroidal grip, call `surface.solid()?`. This splits each direction in half and sews the four faces. Each shared edge has two separate owners. Both solid constructors use the [ordinary sewing checks and mesh limits](freeform.md#sew-a-closed-shell). Their default mesh tolerance is 0.02 mm.

## Parameters and edits

- `Cycle.uniform(3,8)?` generates eight equal intervals on [0,1] for eight unique controls. For nonuniform spacing, supply N + 1 boundaries for N controls, for example `Cycle { degree: 3, values: [-2.0,-1.5,0.75,1.0,2.0] }`. The first span uses controls 0 through p. Each following span advances the control window around the loop. Use at least three controls and more than the degree. Keep the endpoints simple. A repeated interior knot of multiplicity m lowers continuity to p − m.
- A curve takes `cycle`, `points` and optional positive `weights`. Surface axes take `.Periodic(cycle)` or `.Clamped(knots)`. In the surface `net` and optional `weights`, v varies fastest. Use ordinary Cartesian coordinates in mm.
- `curve.at(t)?` returns a point. `surface.at(u,v)?` returns a point and both first derivatives. Periodic parameters wrap through any number of turns. Clamped coordinates stay within their original domain.
- `curve.insert(t)?` or `surface.insert(.V,t)?` adds a control or row without moving the shape. Insert strictly inside the domain. Move the resulting controls with `curve.edited(i,point)?` or `surface.edited(i,j,point,.Some(weight))?`. Each operation returns a new value.
- Call `clamped()?` once to work on a single period with ordinary `Spline` or `Nurbs` operations. This uses [repeated knot insertion](https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/NURBS-knot-insert-M.html) on an extended net with cyclic controls and translated knot intervals. It preserves the rational geometry and parameter range up to roundoff. Editing the clamped copy can break the seam. Keep the periodic definition for subsequent edits.

## Verification

Run `blood test --release -k periodic`. The [shape tests](../pkg/solid/shape/periodic_tests.blood) compare weighted cubic points with an independent cardinal formula and compare derivatives on both sides of the cut after edits and refinement. The [sleeve test](../pkg/step/periodic_tests.blood) checks eight spline faces, one bore and volume before and after a Bloodworks STEP round trip. Integrating the four cubic spans of the unit outline gives area 122/45, so the reference volume is 10 × (6² − 4²) × 122/45 ≈ 542.22 mm³.

STEP contains joined faces and follows the [solid kernel’s patch conversion rules](freeform.md#what-reaches-a-step-file). The editable periodic net stays in Blood. The test uses the Bloodworks reader and does not establish compatibility with an external CAD importer.
