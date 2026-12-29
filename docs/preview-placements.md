# Checking a preview with library parts

A saved [parameter snapshot](parameters.md) describes the base design. If you add library parts in the viewer, `GET /parameters` and a successful `POST /parameters` also return a positive integer `placed_count`. For example, two copies of one screw produce `"placed_count":2`. A part that lost its seat still appears in the model and counts once. The snapshot contains no placement geometry, mates or STEP files.

**`--from-preview` refuses a snapshot with placed parts.** This applies to inspecting inputs with `--params` and to running the engineering checks. Checking the base design alone cannot establish the fit, loads or performance of the modified assembly.

For a complete geometry review, [save a placement bundle](placement-bundles.md) from the matching model and placement list. Its replay rebuilds the six supported direct designs offline and verifies the result against the original capture. Engineering checks on the base design still exclude added parts.

## Choose what to keep

- To review the full assembly, keep the original design revision and placement list with your edits. The viewer passes the list and the current dimensions to the model build and to supported STEP and sheet exports. Keep a copy of the placement list before making further changes. The viewer rewrites `target/view/DESIGN.show.placed` when placements change.
- To check only the base design, [capture its dimensions](preview-checks.md) without additions. You can use the design's `--params` with the same `--set` values, leaving the live assembly intact. The CLI rejects `--params` combined with `--with`.
- To save the current live snapshot, wait for the intended model to finish building and check its version. A pending or failed build leaves the previous successful snapshot available. After the last placement is removed and the rebuild succeeds, `placed_count` disappears. The five fields of a live edit request stay the same.

For example, to check the inputs of the **base** printed enclosure at 40 mm high with 2.5 mm walls, run these commands from the workspace root.

```sh
mkdir -p target
blood run enclosure.show.main --release -- --params --set height=40 --set wall=2.5 > target/box-base.json
blood run enclosure.main --release -- print --params --json --from-preview target/box-base.json
```

## Older snapshots

Older viewers omitted the count even when the assembly included library parts. Those snapshots remain readable as base dimensions. A missing field cannot prove that the original assembly had no additions. The record is unauthenticated, and an edited file can also omit the field. If the assembly history is uncertain, reopen the original design and placements and capture a fresh snapshot with the current viewer.

Run `blood test --release -k "preview placement"` to exercise the model count, live edit, failed rebuild, export arguments, removal and import refusal.
