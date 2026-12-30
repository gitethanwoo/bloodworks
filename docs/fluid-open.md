# Where the flow simulator stands

For whoever picks up [the 3D flow solver](fluid.md) next. The goal is a general flow simulator that an engineer would trust in place of SOLIDWORKS Flow Simulation. A run over two minutes is suspect, over five a fault.

## Works

- `Tunnel` for any solid, `Fan` for one axial fan, `Case` for a grid of your own. Laminar, Spalart-Allmaras and Menter's k-omega SST, all steady.
- NASA's flat plate, bump and wing up to 10°, and a measured step, within a few percent.
- The viewer shows pressure, speed and air paths.

## Open faults, worst first

1. **The car still ranks the two slants backwards.** The collapse with refinement is fixed. Both grids give about 0.289 at 25° and 0.299 at 35°. The 25° solution misses the measured separation bubble. At 35° drag exceeds the upper comparison value by about 7% and lift is grid sensitive. [Pointwise comparison and commands](ahmed.md).
2. **Friction is 17 to 18% high when the first cell is some 10 wall units off the wall**, in the blend between the two known parts of the wall law. At 28 it is 7 to 9% high.
3. **The fan takes 17 to 20% too much power above its design flow**, and Menter's pressure rise is 20 to 29% low below it. See [the comparison](fan01.md#the-whole-fan-in-3d).
4. **The wing at 15° never comes to rest with Spalart's model**, and `Case.settle` still passes it, because it looks only at the momentum left over. `Tunnel` and `Fan` watch the forces.
5. The fine 35° run takes about eight minutes on the M5 Ultra, past the five-minute budget. The 25° run takes about four. The fine grids need roughly 14 GiB each with wall sampling.

## What changed on the car

A single L-shaped cut cell near the tail could put its centre behind a wall and drive a spurious jet. Moving the grid a tiny distance made it disappear. We reproduced this on a step, fixed the cell joining, corrected pressure reconstruction and made the force check reject swinging wakes. Selective frequency damping is off for the final force check. [The benchmark](ahmed.md) gives the method and its limitations.

| Grid, Spalart–Allmaras | 25° before | 25° now | 35° before | 35° now |
|---|---:|---:|---:|---:|
| Detail 7 | 0.3103, swinging | 0.2890 | 0.2640 | 0.2984 |
| Detail 7, `skin=1` | 0.199 | 0.2864 | 0.302 | 0.2983 |
| Detail 8 | 0.2295 | 0.2879 | 0.3041 | 0.2994 |
| Detail 8, `skin=-1` | 0.223 | 0.2865 | 0.305, swinging | 0.2939 |

The old `skin` entries are from the earlier trials. For the other two rows we reran the original solver. Changing only the surface spacing at fixed detail is a stricter check than comparing the two standard grids. At 35° the drag varies by up to 1.9% across these four grids and all four are high. Refining the skin at detail 7 changes lift from 0.219 to 0.155 even though drag barely changes.

The side tap 7 mm from the tail now agrees within 0.03 in Cp on the fine grid. Over the 25° slant the mean absolute error remains 0.118 on both grids. The 35° roof still has an error of about 0.40 even on the fine grid. At the first row on the slant the largest error is 0.83 in Cp, 7 mm in from the side. The following controls in experimental builds help narrow the remaining work.

- A half-cell shift on the coarse grid gave 0.286 at 25° and 0.298 at 35°. Letting only one fine cell join a coarse neighbour left jets in every other cell. The shift and shared-neighbour tests are in `pkg/fluid/edge_tests.blood`.
- Approximating the measured nose on the coarse grid gave 0.289 and 0.297, still no reversal at 25°. Adding the four 30 mm supports gave about 0.294 and 0.304 on the body, plus about 0.020 on the supports. Neither restored the order.
- Resolving the wall with thin layers alone did not recover the 25° bubble on the centreline. A curvature correction made the flow separate but it stayed detached too far down the slant. The release build with Menter at detail 7 failed the force check at both 25° (1,000 iterations) and 35° (1,600). At 25° its final field also missed all 15 measured reversals above the wall. Do not rank those trials by the last Cd.
- At detail 6 a settled 45° wake used as the starting field led back to the same attached solutions at 25° and 35°. Refining just the roof edge down to 0.064 mm at 25° gave 0.2835, still attached. At 35° the same local refinement switched the coarse solution from 0.3249 to a strongly separated 0.4032. Agreement on the standard grids does not extend to arbitrary local refinement.
- In a trial with a pressure-gradient correction to the wall shear, about 2% of the 25° slant had reversed shear. The sampled near-wall air still moved forward. A reversal in a modelled stress alone is insufficient.

## Earlier car trials before the fix

"Coarse" is detail 7, about 0.65 million cells. "Fine" is detail 8, about 3.2 million. Varying `air` changed the wall units and the Reynolds number together. At 25° the coarse result went from 0.310 to 0.312 with `air=2.3` and the fine result from 0.230 to 0.197 with `air=0.43`. The wall units alone did not explain the collapse. Several of these trials stopped too early.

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
blood run wind.main --release -- 35 8 rounds=2000
blood run wind.main --release -- 35 7 menter rounds=1600
blood run wind.main --release -- 25 7 skin=1           # only the cubes at the surface finer
blood run wind.main --release -- 35 8 skin=-1 rounds=2300
blood run wind.main --release -- 25 7 air=2.3          # the same grid, its wall cells fewer wall units off
./target/bw fan01 --air --set flow=1.403 --set model=menter
blood test bw.fluid --release
```

Run one at a time for timings. See [the extraction commands](ahmed.md#reproduce-the-comparison) for `taps=FILE`, `layer=FILE` and `sample`.

## Next

1. Recover separation and reattachment at 25° and reduce the excess suction near the 35° shoulder. The [incoming profile shape](ahmed.md#what-reaches-the-roof-edge) agrees to within 0.017 at A and A1 on the fine grid. Check absolute speed and stress closer to the roof edge. Keep the spanwise pressure distribution and the reversal counts as independent tests. [Meile et al.](https://akademiabaru.com/submit/index.php/cfdl/article/download/3333/2364#page=5) used a Reynolds stress model with a non-equilibrium wall function and got both the drag drop and the small lift at 35°. Then check both angles on both grids, including lift. Compare unsteady flow with a physical time step if a steady solution cannot reproduce the reversal. Keep numerical feedback out of physical time.
2. Mend the blend near 10 wall units.
3. Judge `Case.settle` by loads.
4. A tunnel and a fan command for any part or STEP file.
5. Air that starts laminar on fan blades, heat, inlets with a profile, porous parts.
