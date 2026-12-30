# General 3D flow

`Tunnel.blow` puts any solids in a wind tunnel, grids the air by itself and gives the forces on every named face.

```
let r = bw.fluid.Tunnel { speed: 40.0, road: .Some(0.0), mirrored: true, detail: 7 }.blow([car])?
r.drag_coefficient
```

Coarser grids run first and hand their flow on. The finest stops when the flow is at rest, or when the mean force of 50 rounds is within 0.5% of the 50 before. `settled` is false when the rounds ran out first: do not trust such a result. `swing_n` is how far the force still moves.

## Ahmed body

The standard plain car shape, 40 m/s, without its stilts, half of it with a mirror plane. Times are for an M5 Ultra and count every grid and level.

| Slant | Model | Cells | Time | Drag coefficient | Measured | |
|---|---|---|---|---|---|---|
| 25° | Spalart | 0.65 million | 25 s | 0.310 | 0.285 to 0.300 | 3% high, the wake swings |
| 25° | Menter | 0.65 million | 24 s | 0.279 | 0.285 to 0.300 | 2% low |
| 25° | Spalart | 3.2 million | 68 s | 0.205 | 0.285 to 0.300 | **wrong: hardly any pull on the tail** |
| 35° | Spalart | 0.65 million | 30 s | 0.263 | 0.257 to 0.279 | agrees |
| 35° | Menter | 0.65 million | 40 s | 0.250 | 0.257 to 0.279 | 3% low, not settled |
| 35° | Menter | 3.3 million | 87 s | 0.345 | 0.257 to 0.279 | **wrong, not settled** |

**Finer is not better here yet.** Both runs with over 3 million cells are far off, so agreement with 0.65 million cells is partly luck. Use this grid to compare shapes, not to quote a drag.

The 25° car by its parts, Spalart, 0.65 million cells:

| Part | Here | Measured |
|---|---|---|
| Front | 0.020 | 0.020 |
| Slant | 0.113 | 0.140 |
| Tail | 0.115 | 0.070 |
| Friction | 0.053 | 0.055 |

With 0.16 million cells the drag comes out a third low: the wake behind the tail is lost between the cells.

SOLIDWORKS Flow Simulation publishes 0.284 and 0.274 with 0.95 million cells.

Open: why both finer grids move away from the measurement, and why the tail of the 25° car pulls over half as much again as measured.

## Fans

`Fan.run` solves the air through one passage of an axial fan, with its hub, the gap over the blade tips, the casing and the open air before and behind it.

```
let r = bw.fluid.Fan { row, flow: 1.4, rpm: 1486.0 }.run()?
r.rise_pa
r.shaft_w
```

`BladeRow` takes blade outlines at a few radii and grids the rest by itself. It refuses blades with a sharp tail, and grids whose cells fold. `bw fan01 --air` runs it on a measured fan, see [the comparison](fan01.md#the-whole-fan-in-3d).

## Walls on a slant

Near a wall speed rises as a logarithm. Cells that carry it in straight lines lose half the friction as soon as the wall is not in line with the grid. Each cell near a wall therefore adds how far the logarithm bows from its line at each face, from exact means over the cut shapes (`bow.blood`). Friction coefficient times 100,000 on a flat plate, 0.5 to 1 m from its nose, where NASA's is 284:

| Tilt of the plate to the grid | In straight lines | With the bow |
|---|---|---|
| 10° | 183 | 286 |
| 35° | 150 | 275 |

## Smaller cases

| Case | Spalart | Menter | Reference |
|---|---|---|---|
| NASA flat plate, drag | 0.00295 | 0.00283 | 0.00286, 0.00285 |
| The same, first cells 28 wall units off | 0.00312 | 0.00304 | |
| The same, first cells 10 wall units off | 0.00337 | 0.00329 | **15 to 18% high** |
| Driver and Seegmiller's step, landing in heights | 6.01 | 6.09 | 6.26 measured, NASA's codes 6.1 and 6.5 |
