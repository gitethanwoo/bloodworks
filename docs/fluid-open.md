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

## Suspects for the car

None is proven.

- **The wall law.** It holds for air that runs along a wall, not for air that leaves it. It may also be coded wrong in a way that only shows there.
- **The steady model.** At 25° the air leaves the slant and lands again in a way that is not steady. A run in real time that resolves the large eddies would tell, and costs far more.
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

1. Settle whether the wall cells cause the car's fault, with the two tests above. If they do, compare friction and pressure along the slant point by point. If not, build the run in real time.
2. Mend the blend near 10 wall units.
3. Judge `Case.settle` by loads.
4. A tunnel and a fan command for any part or STEP file.
5. Air that starts laminar on fan blades, heat, inlets with a profile, porous parts.
