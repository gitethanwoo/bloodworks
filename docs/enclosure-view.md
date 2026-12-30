# Review an enclosure

Run the commands from the repository root. Open the loopback address printed by `view.main` and choose **Design Dimensions**. Each view has its own edits and library placements.

| View | Starting point | Required files |
| --- | --- | --- |
| `enclosure.show` | Printed example, 35 mm high with a 2.5 mm wall | None |
| `enclosure.best.show` | A verified selection that met the goal | `target/enclosure-search/search.json` and `target/enclosure-search/design/report.json` |
| `enclosure.alternative.show` | A verified alternative that missed the goal | `target/enclosure-alternative/search.json` and `target/enclosure-alternative/alternative/report.json` |

The direct printed example accepts `height`, `wall`, `board_length`, `board_width`, `pitch_x` and `pitch_y` in mm. The case adds 11 mm on each side, and the lid screws stay the same distance from the outside. The bare board and its posts share the measured hole pattern. Resizing the board leaves that pattern unchanged. Each hole centre must stay at least 3.5 mm from the edge. Use an [agent project](agent-projects.md) to apply related changes together or to check a saved `/parameters` response.

Both result views support printed and milled shells. The search fixes the process, board, hardware and loads. The viewer preserves every override. A pinned height or wall appears as a read-only value. Edits can explore other measured combinations on the same grid. A combination refused by the geometry engine or rejected by a check stays unavailable.

## Open a successful search

Use a fresh output directory for each [search](enclosure-search.md). This example allows all nine combinations of height and wall thickness.

```sh
blood build enclosure.main --release -o ./target/enclosure
./target/enclosure print target/enclosure-search --goal "lightest, headroom=17, max_g=130" --no-pictures
blood run view.main --release -- enclosure.best.show
```

The selected print has 17.4 mm of headroom and an estimated shell mass of 124.683 g. Increase the wall to 3 mm at the same 35 mm height. Headroom drops to 16.9 mm and shell mass rises to 132.863 g. **Saved design** describes the original selection. **Edited preview** shows the new shell mass, the 0.1 mm headroom shortfall and the 2.863 g excess. Return to the initial values to reset the edit.

## Inspect a missed goal

The following mill search deliberately exits 1. Read `target/enclosure-alternative/search.txt`. Continue only if it names a verified alternative.

```sh
./target/enclosure mill target/enclosure-alternative --goal "headroom=40, max_g=200" --set wall=3 --no-pictures
```

```sh
blood run view.main --release -- enclosure.alternative.show
```

The 40 mm box failed cutter reach. Its 30.5 mm pocket exceeds the tool's 28 mm reach. The 35 mm alternative passed its engineering checks but offers only 16.9 mm of the requested 40 mm headroom and weighs 254.663 g against a 200 g shell limit. Its wall stays at 3 mm. You can review the 30 mm height. The model and sheets label the missed goal.

## Check the saved evidence

New search records include `review_sha256`, a checksum over the search record without that field and its associated report. Copy both machine-written JSON files unchanged, then restart the viewer if replacing a result. Regenerate older searches to obtain the checksum. A checksum detects mismatched files and accidental edits. It provides no proof of authorship.

Before discovery or any edit, both views check the recorded parameters, process, material, density, grid, ranking, measured limits and verdict. They require a passing report with all check groups and evidence from both lid meshes. They rebuild the original assembly and compare part inspection findings, both shell volumes, headroom and unrounded shell mass. A failed check stops the preview. The replay text is read as data only.

Shell mass covers the base and lid at full material density. Headroom runs from the bare board's top to the lid joint. It excludes components, the lid hollow, tongues and deflection. **Edited geometry and added library parts have no new engineering verification.** To [recheck the edited case](preview-saved-box.md), supply the saved parameter response and the original search directory to `enclosure.main`. Choose a fresh output path. Additional library parts require a separate review.

## Review the printed example without a search

```sh
blood run view.main --release -- enclosure.show
```

The shell measures 102 × 72 × 35 mm. The cable projects beyond the shell. The starting joint is 28.5 mm above the table and the board top is 11.1 mm above it.

| Key | What changes | Choices in mm | Default |
| --- | --- | --- | --- |
| `height` | Closed height. The joint and lid move together. | 30, 35, 40 | 35 |
| `wall` | Base wall and floor thickness. The board rises with the floor and the lid tongues follow the walls. | 2.5, 3, 3.5 | 2.5 |

The printed assembly has 24 parts. Start with the base and the two sets of inserts. Seat the board, add its screws and lay the cable in the open channel. Lower the lid, then place the washers and lid screws. The drawing shows the cable round before compression. Check the example inserts against the supplier's drawing. The milled version has 12 parts, with tapped holes and no inserts or washers.

## Reproduce an edit

All three views use the [local parameter interface](parameters.md) in mm. Repeat the same settings on each export. Substitute `enclosure.show.main` or `enclosure.alternative.show.main` as needed and use only editable keys from `--params`.

```sh
blood run enclosure.best.show.main --release -- --params
blood run enclosure.best.show.main --release -- target/box.model --set wall=3
blood run enclosure.best.show.main --release -- target/box.step --step --set wall=3
blood run enclosure.best.show.main --release -- target/lid.step --step --part lid --set wall=3
blood run enclosure.best.show.main --release -- target/box-pages --pages --set wall=3
```

The pages folder contains `index.html`, an assembly STEP, a printable PDF and individual part sheets. The ordinary printed preview lists dimensions without building geometry. Its default wall is 2.5 mm, while `enclosure.main print` defaults to 3 mm. Check the starting example with both values specified.

```sh
blood run enclosure.main --release -- print target/box-check --set height=35 --set wall=2.5 --no-pictures
blood test --release -k "enclosure review"
```
