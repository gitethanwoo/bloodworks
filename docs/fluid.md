# General 3D flow

`Tunnel.blow` puts any solids in a wind tunnel, grids the air by itself and gives the forces on every named face.

```
let r = bw.fluid.Tunnel { speed: 40.0, road: .Some(0.0), mirrored: true, detail: 7 }.blow([car])?
r.drag_coefficient
```

Coarser grids hand their flow on. On the finest, the tunnel samples force every five iterations. It checks the last ten readings and two earlier means against the latest mean. All must lie within 0.5% of its magnitude. Turbulent runs with a budget of at least 250 iterations use feedback during startup, then must pass again after at least 50 iterations without it. `settled` describes the force. Individual parts of the flow may still change.

`swing_n` is the greatest departure from the mean force in the reporting window. A settled run returns the mean of the last ten readings. An unfinished run uses the latter half of the readings, or the final state if there are fewer than 20. Treat an unfinished result as diagnostic. It can still include feedback. Set `sample: true` to keep pressure and signed tangential stress in Pa for each solid facet in `Gale.traction`, averaged over the same window as the named loads.

## Ahmed body

At 40 m/s, with a stationary floor, symmetry plane and no supports, Spalart–Allmaras gives the following drag coefficients. All four runs passed the force check.

| Slant | About 0.65 million cells | About 3.2 million cells | Experimental comparison band |
|---|---:|---:|---:|
| 25° | 0.2890 | 0.2879 | 0.285–0.300 |
| 35° | 0.2984 | 0.2994 | 0.257–0.279 |

**The two grids agree on drag, but predict the wrong ordering.** At 25° the measured flow reverses over part of the slant, while the computed flow stays attached. At 35° drag is high and lift changes with the grid. Read the [pressure, shear and velocity comparisons](ahmed.md) before using the results. The fine 35° case needs more than the default 1,000 iterations and exceeds the five-minute target on the M5 Ultra. [Where it stands](fluid-open.md) records the experiments.

## See the flow

```sh
blood run view.main --release -- wind.show
```

The viewer shows the Ahmed car with pressure on its skin, a cut through the air and the paths it takes, each with a colour bar. **Design Dimensions** has the slant, the air speed and the fineness of the grid, and gives the drag. Surface pressure uses the same readings as drag. Speeds and paths come from the final flow.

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
