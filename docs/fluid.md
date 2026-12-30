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
| 25° | Spalart | 0.65 million | 19 s | 0.301 | 0.285 to 0.300 | agrees |
| 25° | Menter | 0.65 million | 20 s | 0.270 | 0.285 to 0.300 | 5% low |
| 25° | Menter | 3.2 million | 69 s | 0.307 | 0.285 to 0.300 | 2% high, still moving |
| 35° | Spalart | 0.65 million | 23 s | 0.299 | 0.257 to 0.279 | 7% high |
| 35° | Menter | 0.65 million | 30 s | 0.272 | 0.257 to 0.279 | total agrees, its parts do not |
| 35° | Menter | 3.3 million | 68 s | 0.36 | 0.257 to 0.279 | **wrong, not settled** |

The 25° car by its parts, Spalart, 0.65 million cells:

| Part | Here | Measured |
|---|---|---|
| Front | 0.020 | 0.020 |
| Slant | 0.134 | 0.140 |
| Tail | 0.106 | 0.070 |
| Friction | 0.053 | 0.055 |

With 0.16 million cells the drag comes out a third low: the wake behind the tail is lost between the cells.

SOLIDWORKS Flow Simulation publishes 0.284 and 0.274 with 0.95 million cells.

Open: at 35° air is drawn back onto the slant where the real flow has left it, more so on finer grids. Do not trust a slope just past the angle where flow lets go. The tail of the 25° car pulls half as much again as measured.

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
| Driver and Seegmiller's step, landing in heights | 6.16 | 6.09 | 6.26 measured |
