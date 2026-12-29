# Check the drive you previewed

Use the complete [parameter snapshot](preview-checks.md) from `actuator.show` or `planetary.show`. Save a successful viewer response from `/parameters`, or generate the JSON offline as below. Run from the repository root with the same source revision and a fresh output directory.

## Two-stage actuator

```sh
mkdir -p target
blood run actuator.show.main --release -- --params \
  --set first_width=6 --set second_width=11 --set rear_wall=3.9 > target/drive.json
blood run actuator.main --release -- --params --json --from-preview target/drive.json
blood run actuator.main --release -- target/drive-quick --quick --from-preview target/drive.json
```

The first command sets the input and output planet widths and the rear wall in mm. The second lists the 26 engineering inputs without building parts. Check the motor, housing, torque and radial load as well as the widths. The importer recomputes the pin lengths, flange position, mass estimate and formula results from the [direct design](actuator-view.md).

The quick run above produced the same 125 files as the original command with all three settings supplied by hand. It passed 465 findings. **Strength, play, full rotation and drawings were left out.** For all checks and drawings, omit `--quick` and choose a new output folder. The existing `--calculation` and `--only` options still select partial checks.

The command refuses `actuator.best.show` because its starting inputs come from a [saved search](actuator-view.md#open-a-saved-search). Matching the visible widths cannot establish the other settings. For that case, retain the paired search and report and replay the full original parameter list with the intended changes.

## Single planetary stage

```sh
mkdir -p target
blood run planetary.show.main --release -- --params \
  --set sun_teeth=30 --set width=12 > target/stage.json
blood run planetary.main --release -- --params --json --from-preview target/stage.json
```

This [stage](planetary-view.md) has a 66-tooth ring and one bearing per planet. The listing gives all 16 design settings plus four check inputs. The preview includes those four as read-only rows.

| Listing key | Check input | Value |
| --- | --- | ---: |
| `turn` | Carrier sweep | 360° |
| `torque` | Input shaft torque | 2.5 N m |
| `share` | Peak planet load divided by the average | 1.3 |
| `error` | Printer surface error | 0.02 mm |

Regenerate older snapshots that lack these rows. To run the full engineering checks and exports, use `blood run planetary.main --release -- target/stage-check --from-preview target/stage.json`. To study another load, sweep or printing error, use the ordinary command with explicit dimensions and check inputs.

## Before relying on the result

Keep the sizes in their original order. Missing fields, stale derived values, different units, changed limits or a different design stop the import. Use one snapshot without `--set`, `--goal` or separate check inputs. Save the original JSON and revision with the report. Only declared rows travel in the file. The design source supplies the remaining defaults. Added library parts and past engineering verdicts stay outside this transfer.

Run `blood test --release -k "preview import"` for the regression checks. Offline release commands matched explicit settings across all 135 actuator and 20 planetary combinations. These comparisons establish the inputs. Read the engineering report to see which checks actually ran and passed.
