# Recheck an edited actuator search result

Keep the original `search.json` and `report.json` together. Use the complete `/parameters` response from [the saved actuator viewer](actuator-view.md#open-a-saved-search), or capture a new preview offline with the same edits. Run from the repository root. This example starts from a checked 8 / 8 mm drive with 6807 bearings and four housing screws.

```sh
seed=target/actuator-search
blood run actuator.best.show.main --release -- --params --search-dir "$seed" \
  --set first_width=7 --set second_width=8.5 > target/edited-drive.json
blood run actuator.main --release -- --params --json \
  --from-preview target/edited-drive.json --search-dir "$seed"
blood run actuator.main --release -- target/edited-quick --quick \
  --from-preview target/edited-drive.json --search-dir "$seed"
```

The listing shows all 26 effective settings without writing files. Check the motor, loads, bearing, screw count and both widths. In this example the quick reports matched the manual build byte for byte. **Quick checks omit strength, play, full rotation and drawings.** For all checks choose another new directory and omit `--quick`. The saved winner's verdict applies only to the original design. An edit may move beyond the searched range.

## What travels with the preview

The saved viewer uses `target/actuator-search`. Offline `--params` can read an archived pair with `--search-dir`. The **Reported mass before edits** row carries `source_sha256`, a checksum of both complete files in order. This detects a changed task, report or hidden setting even when the visible dimensions match. It cannot authenticate who supplied the files. Keep the originals, including their formatting, and the source revision.

The importer requires a passing first design and a complete report. It checks the task, parameter agreement, parts list, reduction and calculation, then rebuilds the original solids and compares their inspection and mass. It reapplies the preview edits to those inputs and recomputes every displayed row. It never runs a new search. A recheck saves the exact capture as `preview.json` beside its own report in a fresh directory outside the source. The parent directory must exist.

## If the import stops

- For an older capture without a checksum, return to the original pair and repeat the first command with your edits. If today's inspection disagrees, obtain a newly checked source.
- Use `--search-dir` on the recheck only for `actuator.best.show`. The [direct actuator](preview-drives.md) uses `--from-preview` alone. Neither import accepts extra `--set` or `--goal` inputs.
- A preview with placed library parts cannot be reconstructed. Capture the base design separately if that is what you intend to check.

Run `blood test --release -k "actuator preview"` for the regression checks.
