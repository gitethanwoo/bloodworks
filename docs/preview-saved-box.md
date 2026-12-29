# Recheck an edited enclosure search result

Use `enclosure.main` with both `--from-preview FILE` and `--search-dir DIR`. Choose `print` or `mill` to match the original search. The program checks one edited assembly. **A passing engineering report does not establish that the edit meets the saved goal.** The original selection and goal verdict remain unchanged.

## Capture and check

Start with a [saved enclosure search](enclosure-view.md). Keep the original machine-written JSON files together. The viewer uses the directories below. For rechecking, `--search-dir` can point to an unchanged copy of the pair.

| Preview | Viewer directory | Required files relative to that directory |
| --- | --- | --- |
| `enclosure.best.show` | `target/enclosure-search` | `search.json` and `design/report.json` |
| `enclosure.alternative.show` | `target/enclosure-alternative` | `search.json` and `alternative/report.json` |

Save the complete [live parameter response](preview-checks.md) after the intended version builds, or capture the same edit offline. For the printed winner in the example search, increase its wall to 3 mm. Inspect all effective inputs before running the engineering checks.

```sh
blood build enclosure.main --release -o ./target/enclosure
blood run enclosure.best.show.main --release -- --params --set wall=3 > target/print-edit.json
./target/enclosure print --params --json --from-preview target/print-edit.json --search-dir target/enclosure-search
./target/enclosure print target/print-check --no-pictures --from-preview target/print-edit.json --search-dir target/enclosure-search
```

The example milled alternative has a fixed 3 mm wall. Review the 30 mm height. The original search rejected 40 mm for cutter reach.

```sh
blood run enclosure.alternative.show.main --release -- --params --set height=30 > target/mill-edit.json
./target/enclosure mill --params --json --from-preview target/mill-edit.json --search-dir target/enclosure-alternative
./target/enclosure mill target/mill-check --no-pictures --from-preview target/mill-edit.json --search-dir target/enclosure-alternative
```

Use a new output directory outside the search tree. The command resolves paths, compares directory identities when the filesystem provides them and refuses an existing destination. Keep paths stable during the run. The check cannot protect against someone changing directory links during a build.

A recheck preserves the exact imported `preview.json` and all effective inputs in `parameters.json`. These two files alone do not establish completion. Read the new `report.json` and check the exit code. A completed engineering pass exits 0, a failed check exits 1 and an invalid import exits 2. `--params` inspects inputs without starting the solver or creating an output directory.

## How the source is checked

The importer validates the [original search and report](enclosure-view.md#check-the-saved-evidence), including the process, ranking, goal verdict and rebuilt original shell. The read-only **Original shell mass** row carries `source_sha256` from that pair's `review_sha256`. This covers settings that the viewer does not display, including board length and push width. The importer applies only edits permitted by the original search, rebuilds the proposed geometry and compares every returned size, including mass and shortfalls.

- Keep one selected report per search directory. Both reports together are ambiguous. The preview limit is 64 KiB and each source file is limited to 1 MiB.
- Recapture older saved-search previews that lack the checksum. It detects mismatched files and accidental edits. It does not authenticate the author.
- Do not combine a preview with `--set` or `--goal`. [Placed library parts](preview-placements.md) cannot be reconstructed from these dimensions.
- The direct `enclosure.show` preview still uses `enclosure print --from-preview FILE` with `--params` or an output directory, without `--search-dir`.

## Reproduction checks

The two sample edits gave the following results. Headroom is measured above the bare board. Mass covers only the two shell pieces.

| Edited assembly | Headroom | Shell mass | Original goal | Engineering findings |
| --- | ---: | ---: | --- | ---: |
| Print, 35 mm high and 3 mm wall | 16.9 mm | 132.863 g | At least 17 mm and at most 130 g, missed | 152 passed |
| Mill, 30 mm high and 3 mm wall | 11.9 mm | 236.557 g | At least 40 mm and at most 200 g, missed | 122 passed |

A third print used a 79 mm board and a 110 N push over 19 mm. At 30 mm height and 2.5 mm wall, 152 findings passed. All three rechecks matched the corresponding direct builds byte for byte across the assembly STEP, base and lid STEP, STL and 3MF files, and both reports. Changing only board length to 78 mm or push width to 18 mm produced identical visible dimensions. Each of the three similar previews accepted only its own search.

Run `blood test --release -k "saved box"` for the in-memory transfer and refusal tests. To independently check the first example, run `./target/enclosure print target/print-direct --set height=35 --set wall=3 --no-pictures` and compare its files with `target/print-check`.
