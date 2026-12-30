# Where the flow simulator stands

For whoever picks up [the 3D flow solver](fluid.md) next. The goal is a general flow simulator that an engineer would trust in place of SOLIDWORKS Flow Simulation. A run over two minutes is suspect, over five a fault.

## Works

- `Tunnel` for any solid, `Fan` for one axial fan, `Case` for a grid of your own. Laminar, Spalart-Allmaras and Menter's k-omega SST, all steady.
- NASA's flat plate, bump and wing up to 10°, and a measured step, within a few percent.
- The viewer shows pressure, speed and air paths.

## Open faults, worst first

1. **The car body gets worse on finer grids.** Drag 19% low at 25° and 9 to 18% high at 35° with over 3 million cells. Until this is found no drag of a blunt body should be quoted.
2. **Friction is 17 to 18% high when the first cell is some 10 wall units off the wall**, in the blend between the two known parts of the wall law. At 28 it is 7 to 9% high.
3. **The fan takes 17 to 20% too much power above its design flow**, and Menter's pressure rise is 20 to 29% low below it. See [the comparison](fan01.md#the-whole-fan-in-3d).
4. **The wing at 15° never comes to rest with Spalart's model**, and `Case.settle` still passes it, because it looks only at the momentum left over. `Tunnel` and `Fan` watch the forces.
5. Runs with over 3 million cells take 2 to 3 minutes and keep only some 19 of 36 cores busy.

## The car: it is not how thick the wall cells are

Spalart's model, up to 1,000 rounds. `air` changes only where the wall cells sit on the wall law, on the same grid. `skin` changes only the size of the cubes at the surface.

| Grid | Change | Wall units | Drag at 25° | Drag at 35° |
|---|---|---|---|---|
| Measured | | | 0.285 to 0.300 | 0.257 to 0.279 |
| Coarse | none | 67 | 0.310, swings | 0.263 |
| Coarse | `air=2.3` | 31 | 0.312, swings | 0.280 |
| Coarse | `skin=1` | 28 | 0.199 | 0.302 |
| Fine | none | 28 | 0.230 | 0.304 |
| Fine | `air=0.43` | 61 | 0.197 | 0.289, swings |
| Fine | `skin=-1` | 69 | 0.223 | 0.305, swings |

- **Wall units do not decide it.** Each grid keeps its own answer. They move the 35° car by some 0.016, and the 25° car not at all or the wrong way. `air` also changes the Reynolds number by the same factor, so part of that is real.
- **Finer cells close to the body bring the fault, whether at the surface or just off it.** Either alone is enough. So the coarse grid most likely agrees because it smears the air there, and its good numbers are luck.
- Most of the change at 25° is in the pull on the tail: 0.13 on the coarse grid, 0.02 to 0.05 with finer cells, 0.070 measured.

Suspects left, none proven:

- **The steady model.** At 25° the air leaves the slant and lands again in a way that is not steady.
- **The wall law where air leaves the wall**, wrong at any thickness, or a slip in the code that shows only there. The step, which is separated flow too, comes out right, but its edge is square and fixed.
- **The stilts** of the measured car are left out. Their drag is not known here.

## Tried on the car

The early runs stopped too soon, so read their drag as a direction, not a value. "Coarse" is detail 7, 0.65 million cells. "Fine" is detail 8, 3.2 million.

| Change | Result |
|---|---|
| Coarse, with a finer wake | 0.297, no fault (early) |
| Coarse, with a finer road | 0.289, no fault (early) |
| Fine, with the coarse road | 0.216, still too low (early) |
| Fine, with a rough wake | 0.198, still too low (early) |
| Fine, tighter pressure solve | no help |
| Fine, shorter steps (`cfl` 80) | 0.196, no help |
| Coarse, steps from `cfl` 5 to 300 | 0.29 to 0.33: long steps do not calm the wake |
| Running until the forces rest | 0.230 at 25° and 0.304 at 35°, both still wrong |
| Less eddy viscosity inside vortices (Dacles-Mariani) | worse: coarse 35° 0.245, fine 25° 0.203, fan rise 91 Pa for 126, the step never rests. Taken out |

## Tried in the solver

| Change | Result |
|---|---|
| Leaving stress from turned slopes out of stacks of thin cells | worse |
| `Solver.follow` at part strength | fails on finer grids |
| Weights in `side_of` that count only a rise | blows up |
| Eddy viscosity at the start from 300 to 30,000 times the air's | the same wing |

## Run it again

```sh
blood run wind.main --release -- 25 7                  # the car: slant, detail
blood run wind.main --release -- 35 8 menter rounds=2000
blood run wind.main --release -- 25 7 skin=1           # only the cubes at the surface finer
blood run wind.main --release -- 25 7 air=2.3          # the same grid, its wall cells fewer wall units off
./target/bw fan01 --air --set flow=1.403 --set model=menter
blood test bw.fluid --release
```

Start two to four at once: one run does not fill the machine. Rerun only what a change can move.

## Next

1. Compare pressure and friction along the slant with the measurements, point by point, on the coarse and the fine grid. It is cheap, and tells whether the air leaves the slant where it should. If the wall is right, build the run in real time that resolves the large eddies.
2. Mend the blend near 10 wall units.
3. Judge `Case.settle` by loads.
4. A tunnel and a fan command for any part or STEP file.
5. Air that starts laminar on fan blades, heat, inlets with a profile, porous parts.
