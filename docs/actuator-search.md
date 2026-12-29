# Search for a lighter actuator

Use a fresh output directory. Put a fixed shape value in `--goal` to hold it constant. The search can change omitted shape dimensions even if `--set` supplies their starting values. A single `ratio=64` permits 5% leeway. Write `ratio=64..64` for the exact ratio.

This example changes only the width of the output stage planets. The 0.5 mm grid gives three choices. Allow several minutes for each full check.

```sh
blood build actuator.main --release -o ./target/actuator
goal='ratio=64..64, module=0.8, ring_teeth=84, output_bearing=6808, housing_screws=6, first_width=8, second_width=11..12, first_seat=6.5, second_seat=7, shank=3.5, ring_rim=4.5, first_backlash=0.2, second_backlash=0.065, wall=4.5, rear_wall=4, rear_flange=6, mount=6, cap=4, flange=8'
BLOOD_THREADS=2 ./target/actuator ./output/actuator-width --goal "$goal"
```

The two-thread run at `24b74ea` with pressure over the loaded pin spans selected **11 mm at 1,870.57 g**. All three widths passed the quick checks. Only the lightest needed the full analysis. The table includes separate full runs for the two heavier widths to check the ranking. Each passed all 518 internal findings. The [rechecks with individual fixing loads](fixing-reactions.md#rechecking-the-complete-assemblies) passed 521 at each of the same three widths. The front housing check compares peak stress across the printed layers on the finer and coarser meshes. It accepts a ratio from 0.850 through 1.150.

| Output stage width | Built mass | Housing fine / coarse | Output fine / coarse | Housing peak with edges restored | Factor at peak |
| --- | ---: | ---: | ---: | ---: | ---: |
| 11 mm | 1,870.57 g | 0.989 | 1.012 | 13.70 MPa | 1.90 |
| 11.5 mm | 1,879.59 g | 0.989 | 1.039 | 12.19 MPa | 2.13 |
| 12 mm | 1,888.61 g | 0.991 | 0.974 | 12.66 MPa | 2.05 |

**Hold for engineering review.** The checks use a stress screen away from idealized sharp edges. All three safety factors calculated from the full peak fall short of the 2.50 target. Determine how the stress changes with distance from the edge and with the actual fillet before relying on any of these designs. The [motor](motor-trial.md), [bearing support](seat-lateral.md) and [fits](actuator-fit.md) also require verification.

The formula predicted 1,871.28 g for the lightest candidate. The built model saves 18.04 g over the 12 mm design. [Five independent builds](actuator-enumeration.md) reproduce the selection across two batches. The previous load model rejected 11 mm at 1.157 and selected 11.5 mm at 1.139. The [support correction](actuator-equilibrium.md) changed the forces and restored moment balance. The geometry, mesh limits and safety target stayed fixed.

The [bearing and housing screw search](actuator-roots.md) spans different design families. Its masses and safety factors belong to a separate comparison.

## Which candidates reach a full check?

An [aluminium housing example](actuator-coverage.md) shows how the milling check can eliminate every first choice. The queue now retains one previously evaluated alternative for each initial nominee when available. Suggested repairs take priority. The [cutter-depth example](actuator-milling.md) uses an axial dimension to reach a machinable candidate beyond the first fallback. All paths share the same 80-build ceiling.

A root fixes the motor, housing, module, tooth combination, output bearing and number of housing screws. Multiply the number of roots by the number of values on **every** remaining shape axis to count the grid. The [search](../app/actuator/search.blood) tests each factor against the space still available before multiplying, so a large grid cannot overflow into the small case.

- **One to eight designs total.** The search evaluates every point by formula, including heavier alternatives in the same root. It runs quick checks on every survivor in batches of up to four. Four or fewer survivors need only one batch. It then orders those that passed by the mass of the built model and runs full checks until one passes or the list is empty. A mesh failure with no suggested adjustment leaves the other candidates available. The maximum cost is eight quick builds and eight full checks.
- **Larger grids.** The search starts with up to 40 designs, at most one per root. It uses estimated mass and adjustments suggested by failed checks to choose further builds. The budget is 80 quick builds including repairs. The last batch takes only the slots still available. A root may stop early. The report counts stops at the 3,000-step search limit under `cut_short`. This search can miss feasible alternatives.

Neither method proves a global optimum. A mesh ratio outside the accepted interval means the analysis failed its convergence check. It does not establish that the material would fail or that changing the width improves convergence.

## Read the evidence

- `search.txt` and `search.json` give the goal, counts and decisions. `all_by_formula` marks the complete grid scan. Older reports omit the flag. `by_formula` counts the first search stage, `built` counts quick build attempts and `fully_checked` counts completed full runs. When candidates remain in the queue, `not_built` gives their count. Their feasibility is unknown. The local comparison and alternate tasks use formulas only.
- `dropped` includes formula and layout refusals. On a small grid the report identifies the varying settings and failed measurements. `dropped_when_built` records parameters and findings for each later rejection. Each design in `designs` carries its level of verification. Only the selected design has passed every check.
- Require exit code 0, `met=true` and a complete, passing `report.json` before using the selected files. The output folder contains the **last** full run, which can be a rejected design if none passed. Exit code 1 means the search found no passing design. Invalid input and errors that stop the run return 2.

For a quick negative test, append `, torque=60` to this goal. The calculation rejects all three widths before building. The [regressions](../app/actuator/search_tests.blood) cover grid size, missing repair advice, mixed axes and invalid candidates.

```sh
blood test --release -k 'actuator shortlist'
BLOOD_THREADS=2 ./target/actuator ./output/actuator-overload --goal "$goal, torque=60"
```
