# Review the actuator

From the repository root, start the viewer and open the loopback address it prints.

```sh
blood run view.main --release -- actuator.show
```

The starting design is the 64× NEMA 17 drive with a printed PETG-CF housing. Open **Design Dimensions** and change **Output planet width** from 12 to 13 mm. The output planets grow by 1 mm. The next stocked pin is 24 mm long instead of 20 mm, so the output face advances 4 mm. The panel shows pin length, carrier thickness and the distance from the cap to the output face. The motor, gear ratio and flange bolt patterns stay the same.

Use **Exploded View** or hide the front housing and ring gear to see the two rows of planets and their bronze bushes. The front housing anchors the view. The output flange lifts towards +Z and the motor comes away towards −Z. The set screw follows its shaft's radial direction. The model uses the actuator's coordinates, with Z0 at the joint between the housing and motor mount. The viewer turns this Z-up model for its camera.

The preview uses [the design's finished parts](../app/actuator/pieces.blood) and [the solved poses](../app/actuator/motion.blood) at zero output angle. The default has **100 named solids**. The [parts list](../app/actuator/files.blood) counts 99 units because the motor includes its separately modeled shaft. The milled housing omits the inserts and nuts used for printing. The diagram separates subassemblies for inspection, including bonded and pressed parts. Follow the [assembly checks](../app/actuator/order.blood) for actual insertion moves.

## Open a saved search

Generate a complete result in `target/actuator-search` or copy both `search.json` and `report.json` from the same result into that directory. This two-choice example varies the rear wall only. The full engineering checks can take several minutes.

```sh
blood run actuator.main --release -- target/actuator-search --goal \
  "ratio=64..64, module=0.8, ring_teeth=84, output_bearing=6808, housing_screws=6, first_width=8, second_width=12, first_seat=6.5, second_seat=7, shank=3.5, ring_rim=4.5, first_backlash=0.2, second_backlash=0.065, wall=4.5, rear_wall=3.9..4, rear_flange=6, mount=6, cap=4, flange=8"
blood run view.main --release -- actuator.best.show
```

The two design names have separate viewer state and library placements. `actuator.show` always starts from the source defaults. `actuator.best.show` takes the first design of a successful search. It requires a complete passing report, the same value for every parameter in both files, and matching tooth counts, reduction and current formula checks. A failed search, missing check or inconsistent result stops the build. Restart the viewer after replacing the pair of files.

The saved-result view rebuilds the original solids and compares their mass with the saved mass at the search's 0.01 g precision. This check also runs for `--params` and before every edit. An edit then builds the changed geometry separately. Its mass can differ from the original.

The example selected a 3.9 mm rear wall and a mass of 1887.16 g. All 514 findings passed. Setting `rear_wall=3.9` in the ordinary preview gave the same part records and mesh bytes as the saved design. The viewer also gives a formula estimate of 1887.88 g. The search reports the mass of the built parts using assumed weights for the motor and bearings.

## Repeat a review

```sh
blood run actuator.show.main --release -- --params
blood run actuator.show.main --release -- target/drive.model --set second_width=13 --set rear_wall=3.9
blood run actuator.best.show.main --release -- --params
blood run actuator.best.show.main --release -- target/result.model
```

Both designs use the [live parameter interface](parameters.md). The edit limits follow the optimizer's steps and stay within its search ranges.

| Key | Meaning | Default range | Increment |
| --- | --- | --- | --- |
| `second_width` | Planet face width at the output | 11–13 mm | 0.5 mm |
| `rear_wall` | Wall around the motor | 3.9–4.1 mm | 0.1 mm |

In a saved search, the ranges extend up to two steps either side of the chosen planet width and one step either side of the chosen wall. Returning to the initial value resets the edit. Unknown keys, duplicate assignments, invalid steps and failed builds leave the last good live model in place.

All 15 combinations rebuilt in the default view. All 15 also rebuilt around the sample search result, where the rear wall spans 3.8–4.0 mm. [Tests](../app/actuator/show/show_tests.blood) compare the names, positions, triangles, face assignments and colours against the actuator's placed solids.

In a release build with `BLOOD_THREADS=2`, one run of the default preview and one with 13 mm planets each took 1.56 s. Reading and rebuilding the unedited search result took 1.91 s. Peak resident memory across these runs was 127 MiB. These timings include writing the model and exclude compilation and browser loading.

## What the preview establishes

The viewer checks the layout, inspects solids and solves the assembly pose. Mass by formula and the count of failed formula checks are estimates for the actuator alone. Bearings are simplified solids. Motor ratings, bearing data and material properties need confirmation. Live edits and added library parts have no full inspection report.

Run `actuator.main` with the same inputs for the engineering checks, STEP, parts list and drawings. Replay each saved parameter if starting from a search. For a change to the source defaults, for example, run `blood run actuator.main --release -- target/drive-check --set second_width=13`. The preview omits print sheets, STEP export and saving its parts to the library.

A successful preview can still fail inspection. In the same design at 11 mm planet width and 4 mm rear wall, the quick checks passed. The full front housing stress check across the printed layers gave a fine-to-coarse ratio of 1.157 against a limit of 1.150. See also [the axial fit assumptions](actuator-fit.md).
