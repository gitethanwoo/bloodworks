# General 3D flow

`Tunnel.blow` puts any solids in a wind tunnel, grids the air by itself and gives the forces on every named face.

```
let r = bw.fluid.Tunnel { speed: 40.0, road: .Some(0.0), mirrored: true, detail: 7 }.blow([car])?
r.drag_coefficient
```

Coarser grids run first and hand their flow on. The finest stops when the mean force over 50 rounds is within 0.5% of the 50 before and of those 150 before, and not before 200 rounds. `settled` is false when the rounds ran out first: the force is then the mean of the last half of the run. `swing_n` is how far the force still moves.

## Ahmed body

The standard plain car shape, 40 m/s, without its stilts, half of it with a mirror plane.

| Slant | Model | Cells | Drag coefficient | Measured | At rest | |
|---|---|---|---|---|---|---|
| 25° | Spalart | 0.65 million | 0.310 | 0.285 to 0.300 | no, the wake swings | 3% high, mean of 3,000 rounds |
| 25° | Menter | 0.65 million | 0.283 | 0.285 to 0.300 | mean only, the wake swings | 1% low |
| 35° | Spalart | 0.65 million | 0.263 | 0.257 to 0.279 | yes | agrees |
| 35° | Menter | 0.65 million | 0.256 | 0.257 to 0.279 | no | at the low end |
| 25° | Spalart | 3.2 million | 0.230 | 0.285 to 0.300 | yes | **19% low** |
| 35° | Spalart | 3.3 million | 0.304 | 0.257 to 0.279 | yes | **9% high** |
| 35° | Menter | 3.3 million | 0.328 | 0.257 to 0.279 | no | **18% high** |

On an M5 Ultra a run with 0.65 million cells takes about a minute, 1,000 rounds and the coarser grids included, and one with over 3 million takes 2 to 3 minutes. One run keeps some 19 of 36 cores busy, so start several at once.

**Finer is not better here yet.** With over 3 million cells the drag comes to rest, and at the wrong value, so agreement with 0.65 million cells is partly luck. Use this grid to compare shapes, not to quote a drag. The fine 25° car also has less drag than the 35° one, where the measurements have more.

The 25° car by its parts, Spalart, 0.65 million cells:

| Part | Here | Measured |
|---|---|---|
| Front | 0.020 | 0.020 |
| Slant | 0.114 | 0.140 |
| Tail | 0.116 | 0.070 |
| Friction | 0.053 | 0.055 |

With 0.16 million cells the drag comes out a third low: the wake behind the tail is lost between the cells.

SOLIDWORKS Flow Simulation publishes 0.284 and 0.274 with 0.95 million cells.

What was ruled out: a finer wake or road does not cause the gap, and neither do runs that stop too soon (they did, and gave 0.205 and 0.326). Holding the eddies back inside a vortex (Dacles-Mariani) took the coarse 35° car out of the measured range and the fine 25° car further off. What is left is the kind of model: both take the wake as steady, and at 25° the air on the slant leaves and lands again in a way that is not. The next step is a run in real time that resolves the large eddies.

## See the flow

```sh
blood run view.main --release -- wind.show
```

The viewer shows the Ahmed car with pressure on its skin, a cut through the air and the paths it takes, each with a colour bar. **Design Dimensions** has the slant, the air speed and the fineness of the grid, and gives the drag. A change takes some 10 seconds to solve with 0.2 million cells.

`Gale.skin`, `Gale.middle` and `Gale.paths` give the same pictures of any solid in the tunnel, as triangles with a value at each corner. Hand them to `bw.show` with a `Scale`. The cut shows the grid's own cells: nothing between them is made up.

## Fans

`Fan.run` solves the air through one passage of an axial fan, with its hub, the gap over the blade tips, the casing and the open air before and behind it.

```
let r = bw.fluid.Fan { row, flow: 1.4, rpm: 1486.0 }.run()?
r.rise_pa
r.shaft_w
```

`BladeRow` takes blade outlines at a few radii and grids the rest by itself. It refuses blades with a sharp tail, and grids whose cells fold. `bw fan01 --air` runs it on a measured fan, see [the comparison](fan01.md#the-whole-fan-in-3d).

## NASA's wing and bump

Grids that follow the surface, with cells down to a wall unit or less, run until nothing moves. NASA's runs have a little compression and these have none, so its lift is given less the usual correction for that (Prandtl and Glauert, 1 to 2%).

| Case | Model | Lift | NASA | Drag | NASA | Time |
|---|---|---|---|---|---|---|
| NACA 0012, 0° | Spalart | 0 | 0 | 0.00816 | 0.0081 to 0.0083 | 42 s |
| NACA 0012, 10° | Spalart | 1.080 | 1.079 | 0.0121 | 0.0123 | 21 s |
| NACA 0012, 10° | Menter | 1.067 | 1.066 | 0.0120 | 0.0124 | 23 s |
| NACA 0012, 15° | Menter | 1.497 | 1.489 | 0.0208 | 0.0222 | 37 s |
| NACA 0012, 15° | Spalart | 1.5 to 1.8 | 1.529 | 0.026 to 0.037 | 0.0212 | **never at rest** |
| Bump in a channel | Spalart | 0.0246 | 0.0244 | 0.00358 | 0.00357 | 6 s |

- **Follow the load, not only the goal.** `Case.settle` stops when the momentum left over is small. At its default goal the drag of the wing is still 2% off or more, and the 15° run that never rests passes it. `Tunnel` and `Fan` watch the forces instead.
- **Lift comes to rest last.** Long steps (`cfl: 400`) get it there several times sooner, and leave ripples in the friction that a few hundred steps at 60 clear.
- Stacks of thin cells by a wall are solved in one go (`lines.blood`). Without that the bump stood still at a drag 60% too high and looked settled.

## Walls on a slant

Near a wall speed rises as a logarithm. Cells that carry it in straight lines lose half the friction as soon as the wall is not in line with the grid. Each cell near a wall therefore adds how far the logarithm bows from its line at each face, from exact means over the cut shapes (`bow.blood`). Friction coefficient times 100,000 on a flat plate, 0.5 to 1 m from its nose, where NASA's is 284:

| Tilt of the plate to the grid | In straight lines | With the bow |
|---|---|---|
| 10° | 183 | 286 |
| 35° | 150 | 275 |

## Smaller cases

| Case | Spalart | Menter | Reference |
|---|---|---|---|
| NASA flat plate, drag | 0.00293 | 0.00282 | 0.00286, 0.00285 |
| The same, first cells 28 wall units off | 0.00312 | 0.00305 | |
| The same, first cells 10 wall units off | 0.00337 | 0.00333 | **17 to 18% high** |
| Driver and Seegmiller's step, landing in heights | 6.01 | 6.34 | 6.26 measured, NASA's codes 6.1 and 6.5 |
