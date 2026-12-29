# Check a turntable preview

**R3 HOLD. Do not buy or machine.** A successful engineering export checks a nominal pose. The [bearing conflict](turntable-bearing.md) remains at every angle. Keep `HOLD.md` and `release.json` with each review folder. The [release check](turntable.md#check-the-hold) still exits with status 3.

## Carry the same angle into both folders

Run these commands at the repository root. The example uses a quarter turn. To use the [live viewer](turntable-view.md), replace the third command with a [capture of `/parameters`](preview-checks.md#capture-the-sizes) after the intended rebuild succeeds.

```sh
blood build turntable.show.main --release -o target/deck-show
blood build turntable.main --release -o target/deck
target/deck-show --params --set angle=90 > target/quarter.json
target/deck --params --from-preview target/quarter.json
target/deck target/quarter-review --from-preview target/quarter.json
target/deck-show target/quarter-drawings --pages --from-preview target/quarter.json
cmp target/quarter-review/preview.json target/quarter-drawings/preview.json
cmp target/quarter-review/parameters.json target/quarter-drawings/parameters.json
```

1. Check the `angle` value in the `--params` response. This command validates inputs only. The viewer uses absolute degrees about +Z after drive take-up, in 15° increments from 0° through 360°. A positive quarter turn takes +X to +Y. The two end positions have identical solids and distinct angle records.
2. Read `quarter-review/report.txt` for the engineering checks. The assembly is `turntable.step`. Add `--no-pictures` to the engineering command to skip the illustrations. For a direct comparison, run `target/deck target/quarter-direct --set angle=90 --no-pictures`.
3. Open `quarter-drawings/index.html` for the optional print set. This command checks the pose of the drawing bodies and produces `product-turntable.step` in viewer order. Run the engineering command for the full model checks. The two assemblies use different part orders. Compare named parts, for example `quarter-review/parts/spindle.step` with `quarter-drawings/parts/spindle/spindle.step`.
4. Keep the original source revision. Both imported folders save the exact file as `preview.json` and the current effective sizes as `parameters.json`. The latter omits the live session version. Use fresh directory names for every import and direct engineering edit. A failed command can leave a partial folder.

## Scope of the check

Only the 42 base parts are checked. The program compares each posed vertex against the home geometry. For the motor shaft, spindle, platter, photo surface and three flange screws it computes the rotation independently about +Z. The other 35 bodies must stay fixed. The harness, housing datum, operating speed and load assumptions remain unchanged.

The [snapshot format](preview-checks.md) carries no placement geometry. Use a clean base view and check its design, angle and live version before handing it off. A refused edit can leave the previous good model visible. Keep placement records separate. The import refuses `--with`, embedded placements, a positive `placed_count`, additional edits, missing rows, stale size or limit data and files over 64 KiB.

A dimensions-only snapshot cannot prove that a viewer had no added objects. The importer cannot identify a different source revision with identical dimensions or authenticate an otherwise valid substitute.

Run `blood test --release -k "turntable preview import"` to check all 25 poses, malformed inputs, incorrect body positions and the byte comparisons between imported and explicit engineering exports at 0° and 90°.
