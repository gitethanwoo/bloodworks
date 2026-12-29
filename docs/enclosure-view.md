# Review a printed enclosure

Run `blood run view.main --release -- enclosure.show` from the repository root. Open the loopback address it prints and choose **Design Dimensions**. This view starts at the search result for 17 mm of headroom. The shell measures 102 × 72 × 35 mm, with a 2.5 mm wall and floor. The cable projects beyond the shell.

| Key | What changes | Choices in mm | Viewer default |
| --- | --- | --- | --- |
| `height` | Closed height. The joint and lid move together. | 30, 35, 40 | 35 |
| `wall` | Base wall and floor thickness. The board rises with the floor and the lid tongues follow the walls. | 2.5, 3, 3.5 | 2.5 |

**Headroom** measures from the bare board's top face to the lid joint. At the starting sizes the joint is 28.5 mm above the table and the board top is 11.1 mm above it, leaving 17.4 mm. Increasing `wall` to 3 mm reduces that to 16.9 mm. This measurement excludes components, the lid tongues and deflection.

The 24 parts follow the nominal assembly. Start with the base and the two sets of inserts. Seat the board, add its screws and lay the cable in the open channel. Lower the lid, then place the washers and lid screws. The drawing shows the cable round before compression. The inserts use example dimensions, so check them against the supplier's drawing.

## Reproduce an edit

The viewer uses the [local parameter interface](parameters.md) with design `enclosure.show` and unit `mm`. The command line can list dimensions without constructing the model. Repeat the same settings on each export.

```sh
blood run enclosure.show.main --release -- --params
blood run enclosure.show.main --release -- target/box.model --set height=40 --set wall=3.5
blood run enclosure.show.main --release -- target/box.step --step --set height=40 --set wall=3.5
blood run enclosure.show.main --release -- target/lid.step --step --part lid --set height=40 --set wall=3.5
blood run enclosure.show.main --release -- target/box-pages --pages --set height=40 --set wall=3.5
```

The pages folder contains `index.html`, an assembly STEP, a printable PDF and individual part sheets. The viewer checks that the nominal solids are sound and their faces can be traced. It does not run a new search, check tolerances or calculate strength.

## Check a candidate

Use `enclosure.main print` with **both** values to run the enclosure checks. The print command alone defaults to a 3 mm wall. To check the viewer's starting design, run

```sh
blood run enclosure.main --release -- print target/box-check --set height=35 --set wall=2.5 --no-pictures
```

Review `report.txt` and `report.json` for the results and assumptions. The viewer covers only the two printed-box dimensions above. Milled designs, other overrides and parts added from the library are outside this comparison.
