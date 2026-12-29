# Review the actuator

Run the viewer from the repository root and open the loopback address it prints.

```sh
blood run view.main --release -- actuator.show
```

The title lists **input / output planet widths** in millimetres. The source design starts at **8 / 12 mm** with a 64× reduction, a NEMA 17 motor and a printed PETG-CF housing. In **Design Dimensions**, set **Output planet width** to 11 mm, then change **Input planet width** from 8 to 6 mm. The title and both pin lengths follow the current geometry.

| Planet widths | Input pin | Output pin | Joint to output face | Cap to output face |
| --- | ---: | ---: | ---: | ---: |
| 8 / 12 mm | 16 mm | 20 mm | 71.6 mm | 160.7 mm |
| 8 / 11 mm | 16 mm | 20 mm | 71.6 mm | 160.7 mm |
| 6 / 11 mm | 14 mm | 20 mm | 69.6 mm | 160.7 mm |

Z0 is the joint between the front housing and the motor mount. Reducing the input width from 8 to 6 mm moves both the cap and the output face 2 mm towards the motor. The distance between them stays the same. Use **Exploded View** or hide the front housing and ring gear to see the two rows of planets and their bronze bushes.

The [layout](../app/actuator/layout.blood) selects the shortest stocked pin long enough for the planet, clearance and carrier seat. With the source seats, a 7 mm input planet needs 13.7 mm of pin and takes a 14 mm pin. At 7.5 mm it needs 14.2 mm and takes a 16 mm pin. This half-millimetre width edit advances the output face 2 mm. Changing the output planet width from 12 to 13 mm changes its pin from 20 to 24 mm and advances the face 4 mm.

The [finished parts](../app/actuator/pieces.blood) use the [solved poses](../app/actuator/motion.blood) at zero output angle. The default has **100 named solids**. The [parts list](../app/actuator/files.blood) counts 99 units because the motor includes its separately modeled shaft. The milled housing omits the inserts and nuts used for printing. The viewer keeps Z up and anchors the front housing. The diagram separates even pressed and bonded parts for inspection. See the [assembly checks](../app/actuator/order.blood) for insertion moves.

## Open a saved search

Generate a complete result in `target/actuator-search` or copy both `search.json` and `report.json` there from the same run. This example gives the search four input widths and six output widths. Full engineering checks can take several minutes.

```sh
blood run actuator.main --release -- target/actuator-search --goal \
  "ratio=64..64, module=0.8, ring_teeth=84, output_bearing=6808, housing_screws=6, first_width=6..7.5, second_width=11..13.5, first_seat=6.5, second_seat=7, shank=3.5, ring_rim=4.5, first_backlash=0.2, second_backlash=0.065, wall=4.5, rear_wall=4, rear_flange=6, mount=6, cap=4, flange=8"
blood run view.main --release -- actuator.best.show
```

The 24-choice search selected **6 / 11 mm at 1,829.73 g**. It built and fully checked one candidate. A separate run with `first_width=8` and `second_width=11..12` selected **8 / 11 mm at 1,870.57 g**. Both saved reports passed 518 findings with [corrected reactions and loaded pin spans](actuator-equilibrium.md). Their [full rechecks](fixing-reactions.md#rechecking-the-complete-assemblies) passed all 521 findings. The front housing stress ratios between the finer and coarser meshes were 0.991 and 0.989 respectively, inside the 0.850–1.150 limits. These results apply to the saved parameters. The rechecked 8 / 12, 8 / 11 and 6 / 11 mm previews retained identical model bytes. All three [unfiltered housing peaks](actuator-peaks.md) require engineering review.

The design names have separate viewer state and library placements. `actuator.show` starts from the source defaults. `actuator.best.show` loads the first design in the saved search and requires it to have passed all checks. The viewer compares the parameters, tooth counts and reduction and reruns the formula checks. A failed search, incomplete report or inconsistent result stops the build. Restart the viewer after replacing the pair of files.

The saved view rebuilds the original solids and compares their mass with the saved mass at the search's 0.01 g precision. This also runs for `--params` and before every edit. After an edit, **Reported mass before edits** still describes the saved result. **Mass by formula** estimates the current design. For example, the 6 / 11 mm design has a formula estimate of 1,830.42 g.

## Repeat a review

```sh
blood run actuator.show.main --release -- --params
blood run actuator.show.main --release -- target/drive.model --set first_width=6 --set second_width=11
blood run actuator.best.show.main --release -- --params
blood run actuator.best.show.main --release -- target/result.model
blood run actuator.best.show.main --release -- target/edited.model --set first_width=8 --set second_width=12
```

Both designs use the [live parameter interface](parameters.md). The edit ranges follow the optimizer's increments, anchored at the starting values and bounded by its limits. They allow comparisons outside the particular grid used by a saved search.

| Key | Dimension | Source range | Range starting from 6 / 11 mm and a 4 mm rear wall | Step |
| --- | --- | --- | --- | --- |
| `first_width` | Input planet width | 6–10 mm | 4–8 mm | 0.5 mm |
| `second_width` | Output planet width | 11–13 mm | 10–12 mm | 0.5 mm |
| `rear_wall` | Rear housing wall | 3.9–4.1 mm | 3.9–4.1 mm | 0.1 mm |

Earlier requests with just `second_width` and `rear_wall` keep the starting input width. Reset a dimension to its initial value to clear the override. Unknown keys, repeated assignments, invalid steps and failed builds leave the last good live model in place.

The direct design and both saved results reproduced the same part records and mesh bytes for each of the three width pairs in the first table. All nine input widths offered by each of those starting points rebuilt at 11 mm output width and a 4 mm rear wall.

The [input stage tests](../app/actuator/show/input_tests.blood) cover stocked pin jumps, resets and a previously placed part that follows the moving flange. The [geometry tests](../app/actuator/show/show_tests.blood) compare names, positions, triangles, face assignments and colours against the placed actuator solids.

## What the preview establishes

The viewer checks the layout, inspects solids and solves the assembly pose. Check **Failed formula checks** as well. For example, a preview with 4 / 10 mm planets and a 3.9 mm rear wall rebuilt with one formula failure. Bearings are simplified solids. Motor ratings, bearing data and material properties need confirmation. Live edits and added library parts have no full inspection report.

Run `actuator.main` with the same inputs for engineering checks, STEP, parts and drawings. For results from `actuator.best.show`, use [the saved preview and original search directory](preview-saved-drive.md) to carry over all 26 settings. For an edit to the source defaults, run `blood run actuator.main --release -- target/drive-check --set first_width=6 --set second_width=11`. See also the [axial fit assumptions](actuator-fit.md).

**Historical results before the reaction correction.** An earlier rear-wall search selected 3.9 mm at 1,887.16 g with 514 passing findings. In a separate earlier run, the 8 / 11 mm design with a 4 mm rear wall failed the front housing comparison at 1.157. The current results above use the corrected load transfer and signed reaction checks.
