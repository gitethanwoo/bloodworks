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

The file must contain the complete parameter JSON, at most 64 KiB. Keep the rows in their original order. The importer applies the editable values through the design's current parser. It compares every row, including defaults, units, limits, steps, read-only dimensions and derived values. A mismatch stops the run before it writes results. Export a fresh snapshot if the design changed.

Use one file per command. Combining it with `--set`, a search goal, fan live mode or the mill process is unsupported. Saved searches can contain other inputs, such as a different load width. Reuse the original [enclosure search](enclosure-view.md) or [actuator parameters](actuator-view.md) for those designs.

The file captures declared dimensions only. It carries no library placements, source code or engineering verdict. The viewer version is local to its session. Retain the source revision and snapshot with the report because defaults outside the list can change. For the [sconce](sconce-verification.md), the verifier includes three additional parts and needs `--photos DIR` to complete the photo comparisons.

## Check the transfer

```sh
blood test --release -k "preview import"
```

An offline comparison matched the effective inputs of 61 configurations across all three designs. Two sconce runs, one imported and one with all six settings supplied by hand, produced identical reports and STEP and STL files. Both reported 24 fixed baseline faults and three missing photo comparisons. Always read the new report before relying on an edit.
