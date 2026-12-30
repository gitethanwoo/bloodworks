# Edit a live dimension

Start the viewer at the repository root with `blood run view.main --release -- sconce.show`. Substitute another design from the table to change models. Use the loopback address it prints. Open **Design Dimensions** to see which sizes can change.

| Design | Editable keys |
| --- | --- |
| [`shim.show`](authoring-parameters.md) | `length`, `width`, `thickness` and `pitch` in mm. The hole spacing and remaining wall must fit together. |
| `sconce.show` | `plate_width`, `plate_grown`, `glass_wall`, `glass_lip`, `lamp_radius`, `lamp_length` |
| [`wind.show`](fluid.md#see-the-flow) | `slant`, `speed` and `detail`, the fineness of the grid. Each edit solves the flow again. |
| `fan.show` | `blades`, `tip_radius`, `blade_turn`, `lid` |
| [`enclosure.show`](enclosure-view.md) | `height`, `wall`, `board_length`, `board_width`, `pitch_x`, `pitch_y` for the printed design. [Keep the edits as a project](agent-projects.md). |
| [`enclosure.best.show` and `enclosure.alternative.show`](enclosure-view.md) | Saved printed or milled results, with pinned dimensions read-only. Recheck any edited design. |
| [`planetary.show`](planetary-view.md) | `sun_teeth` and `width` for the single planetary stage |
| [`turntable.show`](turntable-view.md) | `angle` in 15° steps from 0 to 360° for reviewing the moving parts |
| [`actuator.show`](actuator-view.md) | `second_width`, `rear_wall`, `first_width` for the default drive |
| [`actuator.best.show`](actuator-view.md#open-a-saved-search) | The same keys for the checked result in `target/actuator-search` |

For individual fasteners and bearings, [query the standard sizes](toolbox-sizes.md). Those choices come from a finite catalog and may depend on several dimensions at once. For an existing [saved part](saved-library.md), `library params NAME` checks its recipe and can preview a replacement as STEP. A size label on an imported shape does not supply editable dimensions.

## Resize the sconce or just its wall plate

**Whole sconce scale** uses the reference plate width in the original drawing. Changing `plate_width` from 123 to 125 mm scales the visible outlines, including the arm and shade, and moves the lamp axis farther from the wall. Bought parts and many hidden features keep their own sizes.

**Wall plate only** uses `plate_grown` to change the square plate's width and height together. The thickness, mounting holes and every other part stay in place. **Finished side length** shows the resulting side in mm.

To request a particular side length, divide the target in mm by the current `plate_width`. With the default 123 mm reference, a 172.2 mm side needs `172.2 / 123 = 1.4`. Set `plate_grown` to `1.4` in the unit `times`. The starting factor of 1.3 gives 159.9 mm. Each step of 0.01 changes the side by 1.23 mm at this scale. If the target falls between steps, report the adjacent sizes before choosing one.

## Chat, voice and the browser

A local client uses `GET /parameters` to read `design`, `version` and `sizes`. Wait for a successful build before editing. `GET /state` reports `busy` and `trouble`. The model header carries the same sizes. For example, the fan lid starts with this row.

```json
{"group":"Stand","name":"Lid thickness","value":3.5,"unit":"mm","edit":{"key":"lid","min":3,"max":4,"step":0.1,"initial":3.5}}
```

Only rows with `edit` are writable. Use `edit.key` to identify a dimension. Resolve spoken or typed names against the current group and label. Ask for clarification when more than one row fits. For “make the lid a tenth of a millimetre thicker”, add 0.1 to the current value, check the inclusive bounds and steps from `min`, then send one absolute value. Use the exact unit given by the row. Send `edit.initial` to reset it.

For a fan at version 1 on port 4177, a local client could run the following commands.

```sh
base=http://127.0.0.1:4177
curl "$base/parameters"
curl "$base/parameters" -H "Origin: $base" \
  -H 'Content-Type: application/json' -H 'X-Bloodworks: edit' \
  --data '{"design":"fan.show","version":1,"key":"lid","value":3.6,"unit":"mm"}'
```

Use the actual design and version returned by discovery. Browser requests supply their own Origin. The server listens on loopback and requires that Origin match the local Host and port. A POST accepts exactly the five fields above, with a numeric value and a body of at most 1024 bytes. The endpoint accepts no speech, scripts, paths or program names to run. A chat or voice client handles transcription and intent.

A successful POST returns HTTP 200 with the new snapshot after rebuilding. Other clients see the new model on the next version poll. Failures return an `error` string and leave the prior model and sizes available.

| Status | How to recover |
| --- | --- |
| 400 | Check fields, key, unit, range and step. |
| 403 | Use the viewer's origin and the required headers. |
| 409 | Wait for the build, rediscover and reconsider the edit against the new version. |
| 422 | The design could not rebuild at these settings. Read the reason and revise the edit. |

Live changes persist across source saves, library updates and print sheet requests in the same viewer process. Unchanged sizes follow the source. Restarting the viewer clears the overrides. The API never edits source files. A successful build checks the shape and its traceable faces. Run the design's engineering checks separately before manufacturing.

## Repeat a design from the command line

These `.show` programs also accept `--params` for discovery without a model build and `--set key=value` once per key. Command-line values use the listed unit. The edited design can be written as a viewer model, a STEP file or a folder of sheets.

```sh
blood run fan.show.main --release -- --params
blood run fan.show.main --release -- target/fan.step --step --set lid=3.6 --set blades=6
blood run sconce.show.main --release -- target/sconce.model --set glass_wall=3.2
blood run sconce.show.main --release -- target/wider-plate.step --step --set plate_grown=1.4
blood run sconce.show.main --release -- target/sconce-pages --pages --set plate_width=125
blood run enclosure.show.main --release -- target/enclosure.step --step --set height=35 --set wall=2.5
```

Use [the saved preview as input](preview-checks.md) to check the [drive or planetary stage](preview-drives.md), [turntable](preview-turntable.md), enclosure, fan or sconce. The importer verifies the declared dimensions and their ranges. For a saved [drive](preview-saved-drive.md) or [enclosure](preview-saved-box.md), also pass `--search-dir DIR` pointing to the original search and report. [Snapshots with added library parts](preview-placements.md) require a separate assembly review.

For the sconce, [replay the same edits](sconce-verification.md) with `sconce.main` and check `parameters.json`. The 26-part verification model includes the flex and two wall-box screws omitted from the 23-part viewer. The fan's `fan.main --live` program has its own saved sizes and engineering checks.
