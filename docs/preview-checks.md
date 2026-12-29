# Run engineering checks on a preview

Use `--from-preview FILE` to carry the dimensions from a [live view](parameters.md) or a `.show` command into the engineering program. Run the commands from the repository root with the same design revision. Choose a fresh output folder for each check.

## Capture the sizes

After the viewer finishes a successful rebuild, save the response from `/parameters`. Substitute the port the viewer printed. Check that the design and version match the preview you intended to save. A refused edit leaves the previous good model available.

```sh
curl --fail --silent --show-error http://127.0.0.1:4177/parameters -o target/preview.json
```

You can also work offline. For example, change just the printed enclosure's height and inspect the inputs before running the checks.

```sh
mkdir -p target
blood run enclosure.show.main --release -- --params --set height=40 > target/box.json
blood run enclosure.main --release -- print --params --json --from-preview target/box.json
blood run enclosure.main --release -- print target/box-check --from-preview target/box.json --no-pictures
```

The verifier receives a 40 mm height and the preview's **2.5 mm wall**. A plain `enclosure.main print` starts with a **3 mm wall**. The import also preserves the viewer wall when no dimension changed.

## Choose the matching command

For an existing `target/preview.json`, run the row that matches its `design`. You can substitute `--params` for the output directory to inspect the effective inputs without running the checks.

| Preview | Engineering command |
| --- | --- |
| `sconce.show` | `blood run sconce.main --release -- target/lamp-check --from-preview target/preview.json` |
| `fan.show` | `blood run fan.main --release -- target/fan-check --from-preview target/preview.json --no-pictures` |
| `enclosure.show` | `blood run enclosure.main --release -- print target/box-check --from-preview target/preview.json --no-pictures` |
| [`planetary.show`](preview-drives.md#single-planetary-stage) | `blood run planetary.main --release -- target/stage-check --from-preview target/preview.json` |
| [`actuator.show`](preview-drives.md#two-stage-actuator) | `blood run actuator.main --release -- target/drive-check --from-preview target/preview.json` |
| [`actuator.best.show`](preview-saved-drive.md) | `blood run actuator.main --release -- target/drive-recheck --from-preview target/preview.json --search-dir target/actuator-search` |
| [`enclosure.best.show`](preview-saved-box.md) | `blood run enclosure.main --release -- print target/box-recheck --from-preview target/preview.json --search-dir target/enclosure-search` |
| [`enclosure.alternative.show`](preview-saved-box.md) | `blood run enclosure.main --release -- mill target/mill-recheck --from-preview target/preview.json --search-dir target/enclosure-alternative` |
| [`turntable.show`](preview-turntable.md) | `blood run turntable.main --release -- target/deck-check --from-preview target/preview.json` |

The file must contain the complete parameter JSON, at most 64 KiB. Keep the rows in their original order. The importer applies the editable values through the design's current parser. It compares every row, including defaults, units, limits, steps, read-only dimensions and derived values. A mismatch stops the run before it writes results. Export a fresh snapshot if the design changed.

Use one file per command. Omit `--set`, a new goal and fan live mode. For an edit to a saved design, pass the original search directory and a fresh output path outside it. Choose `print` or `mill` to match the saved enclosure process. The ordinary enclosure viewer supports print only. The recheck verifies the edited design. It leaves the original ranking and goal verdict unchanged.

When the current viewer reports [added parts](preview-placements.md) in `placed_count`, the verifier refuses the snapshot. The count cannot recover placements. Earlier snapshots without that field can describe only the base design. Keep the placement list separately. The viewer version is local to its session. Retain the source revision and snapshot with the report because defaults outside the list can change. For the [sconce](sconce-verification.md), the verifier includes three additional parts and needs `--photos DIR` to complete the photo comparisons.

## Check the transfer

```sh
blood test --release -k "preview import"
```

The offline comparisons matched 61 enclosure, fan and sconce configurations, [155 drive and stage configurations](preview-drives.md) and [25 turntable poses](preview-turntable.md). Two sconce runs, one imported and one with all six settings supplied by hand, produced identical reports and STEP and STL files. Both reported 24 fixed baseline faults and three missing photo comparisons. Always read the new report before relying on an edit.
