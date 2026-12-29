# Find a lighter enclosure

The enclosure program searches for the lightest base and lid that leave enough room above a circuit board. Choose the process first. Each example below uses a fresh output directory.

```sh
blood build enclosure.main --release -o ./target/enclosure
./target/enclosure print --params --json
./target/enclosure print ./output/box --goal "lightest, headroom=17, max_g=130" --no-pictures
./target/enclosure mill ./output/box-limit --goal "headroom=40, max_g=200" --set wall=3 --no-pictures
```

The print example passes with a **35 mm height and 2.5 mm wall**. Its nominal headroom is 17.4 mm and its estimated shell mass is 124.683 g. The mill example deliberately exits 1. With the wall fixed at 3 mm, the 40 mm case needs a 30.5 mm pocket where the cutter can reach only 28 mm. The verified alternative is 35 mm high with 16.9 mm headroom and an estimated mass of 254.663 g. Both requested limits would need to change.

## What the search can change

- It tries every combination of **30, 35 and 40 mm height** and **2.5, 3 and 3.5 mm wall**. The wall sets the floor thickness too. Use `--set height=35` or `--set wall=3` to fix a value on this grid. Other `--set` parameters apply to every candidate, including the load case. Search accepts positive finite settings, with zero also allowed for `lid_hollow`. A direct build without `--goal` retains the ordinary parameter interface.
- Use `--goal lightest` alone or include either or both limits, separated by commas. `headroom` is the minimum distance in mm from the bare board's top to the joint plane. It defaults to zero. The calculation is `height - lid - (wall + standoff_height + board)`. This nominal measurement excludes the extra hollow in a milled lid. Component footprints, screw heads, tolerances and lid deflection can reduce usable space.
- `max_g` is an optional upper bound on the estimated **shell** mass. The estimate multiplies the combined volume of the two faceted solids by 1.29 g/cm³ for PETG-CF or 2.70 g/cm³ for 6061-T6. It excludes the board, cable, fasteners and inserts, and assumes full-density material. Both limits accept finite, nonnegative numbers. Comparisons use unrounded values.
- When the goal is impossible, the nearest alternative minimizes headroom shortfall first, then shell mass. This gives board clearance priority over the mass budget. Smaller height and then thinner wall break exact ties. A fixed parameter stays fixed even if relaxing it could help.

## Evidence and limits

`search.txt` and `search.json` record the request and replay command, measurements, refusals, failed checks and the chosen design. The JSON includes the grid, input and selected parameters, facet volumes, material density and every failed finding on rejected trials. Use the named bundle for this run and replace `OUT_DIR` in each replay command.

| Exit | Meaning | Verification files |
| --- | --- | --- |
| 0 | The selected design passed all checks and met the goal. | `design/` |
| 1 | The goal was missed. The search reports each limiting measurement and its requested value. | `alternative/` if a design passed the engineering checks |
| 1 | No design could be verified with these fixed settings. The search lists the failures. File errors also exit 1. | No new verified bundle |
| 2 | Invalid arguments, such as a repeated goal key or an off-grid height pin. | None |

Each verified bundle contains the normal STEP assembly, STEP, STL and 3MF files for both parts, and `report.txt` and `report.json`. Omit `--no-pictures` to include the drawings. The report checks solids, file audits and STEP readback, manufacturability, screw bosses, interference, insertion, 13 fits at ±0.15 mm and the lid under the selected loads. Stock M3 lengths are checked before applying manufacturing deviations to the screw tips. Both lid meshes must pass the existing stress, reaction and convergence tests. The safety factor floor is 2 and deflection must stay within 0.2 mm. The printed seat peak is mesh-sensitive. Verify fit and strength physically before fabrication.

The program ranks measured designs and runs the full checks in order until one passes. **Measured only** means the design ranks behind that result and its feasibility is unknown. A second scan finds the greatest achievable headroom up to the request and checks the mass minimum at that threshold. It admits every untested candidate as a competitor. Failure to agree stops publication. This comparison covers the discrete grid and the same geometry engine. It gives no guarantee between grid points or for a design that the engine refused.

## Recheck the result

```sh
blood test --release -k "enclosure search"
./target/enclosure print ./output/replay --set height=35 --set wall=2.5 --no-pictures
diff -rq ./output/box/design ./output/replay
```

The [independent tests](../app/enclosure/search_tests.blood) enumerate small grids in reverse, calculate volume from the flux of the vector field (x, 0, 0) through the triangles and check the selected mass against those sums. The standard milled posts leave too little room for a 3.5 mm inner fillet at the 3.5 mm wall setting. That refusal stays visible.

As a separate check, direct builds without `--goal` gave the following results. Run the replay command above with each height and wall and a new output directory, switching to `mill` for the second row.

| Process and wall | 30 mm high | 35 mm high | 40 mm high |
| --- | --- | --- | --- |
| Print, 2.5 mm | 12.4 mm room, pass | 17.4 mm room, pass | 22.4 mm room, pass |
| Mill, 3 mm | 11.9 mm room, pass | 16.9 mm room, pass | Cutter reach failed |

Both selected 35 mm bundles matched their direct builds byte for byte with pictures disabled.
