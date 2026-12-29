# General 3D flow

`Tunnel.blow` puts any solids in a wind tunnel, grids the air by itself and gives the forces on every named face.

```
let r = bw.fluid.Tunnel { speed: 40.0, road: .Some(0.0), mirrored: true, detail: 7 }.blow([car])?
r.drag_coefficient
```

Coarser grids run first and hand their flow on. The finest stops when the flow is at rest, or when the mean force of 50 rounds is within 0.5% of the 50 before. `settled` is false when the rounds ran out first: do not trust such a result. `swing_n` is how far the force still moves.

## Ahmed body

The standard plain car shape, 40 m/s, without its stilts, half of it with a mirror plane. Times are for an M5 Ultra and count every grid and level.

| Slant | Cells | Time | Drag coefficient | Measured | |
|---|---|---|---|---|---|
| 25° | 0.56 million | 7.6 s | 0.273 | 0.285 to 0.300 | settled |
| 35° | 0.56 million | 9.3 s | 0.279 | 0.257 to 0.279 | settled |
| 35° | 2.6 million | 42 s | 0.35 to 0.42 | 0.257 to 0.279 | **not settled, wrong** |

SOLIDWORKS Flow Simulation publishes 0.284 and 0.274 with 0.95 million cells.

Open: at 35° the finest grid lets air cling to the slant where the real flow has left it. So the good value on the middle grid is not yet proof: an answer counts once a finer grid keeps it. At 25° the finest grid has not been run since the rotation correction was added to the turbulence model; before it, the two grids gave 0.286 and 0.294.
