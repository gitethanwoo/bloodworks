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
| 25° | Spalart | 0.56 million | 6.7 s | 0.271 | 0.285 to 0.300 | 5% low |
| 25° | Menter | 0.56 million | 18 s | 0.293 | 0.285 to 0.300 | agrees |
| 35° | Spalart | 0.56 million | 9.7 s | 0.279 | 0.257 to 0.279 | agrees on this grid only |
| 35° | Menter | 0.56 million | 20 s | 0.315 | 0.257 to 0.279 | **13% high** |
| 35° | Spalart | 2.6 million | 42 s | 0.35 to 0.42 | 0.257 to 0.279 | **not settled, wrong** |

SOLIDWORKS Flow Simulation publishes 0.284 and 0.274 with 0.95 million cells.

Open: at 35° air still clings to the slant for too long where the real flow has left it. An answer counts once a finer grid keeps it, so the 35° value of the first model is luck until that is solved.

## Smaller cases

| Case | Spalart | Menter | Reference |
|---|---|---|---|
| NASA flat plate, drag | 0.00295 | 0.00283 | 0.00286, 0.00285 |
| The same, first cells 28 wall units off | 0.00312 | 0.00304 | |
| The same, first cells 10 wall units off | 0.00337 | 0.00329 | **15 to 18% high** |
| Driver and Seegmiller's step, landing in heights | 6.16 | 6.09 | 6.26 measured |
