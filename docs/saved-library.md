# Discover dimensions of a saved part

Use `library params NAME` with the **exact saved name**. It reads an existing library, reports the current recipe when one can be verified, and leaves saved data and placements alone. Use [`library sizes`](toolbox-sizes.md) for compiled recipes when you have no saved catalog.

```sh
blood build library.main --release -o ./target/library
./target/library params 'M4 × 12 cap screw'
./target/library sizes cap_screw
./target/library params 'M4 × 12 cap screw' --set length=14
```

For the first request, `kind` is `standard`, `keys` is `["diameter","length"]` and `values` is `[4,12]` in mm. Pass `list_args` as arguments to the same executable to list complete choices for `cap_screw`. Use those rows as the legal combinations. Each `--set KEY=MM` may appear once. Omitted dimensions retain the source values.

The last request leaves the source fields intact. Under `preview.choice` it reports M4 × 14 and the matching recipe with the reviewed Holo-Krome 76066 option. `preview.saved_number` can differ from the standard recipe number. M4 × 18 fails because the size is absent. A refusal exits 1, emits a JSON error on stderr and leaves stdout empty.

## Preview one replacement

```sh
./target/library params '608 bearing' --set bore=9 --set outside=24
./target/library params '608 bearing' --set bore=9 --set outside=24 --step > ./target/609-preview.step
./target/bw inspect ./target/609-preview.step --json
```

The 608's 7 mm width carries over to the 609. The last command should report one part measuring 24 × 24 × 7 mm. Use a fresh output filename. With `--step` last, stdout contains just the validated STEP for the selected part. Without edits this is the original standard part. Compare the file's SHA-256 against `preview.step_sha256` for an edit or `step_sha256` for the original. This checks the file you received. It cannot authenticate the catalog or establish a safe fit in an assembly.

The command verifies both saved rows against the current standard, including their names, sizes, construction text, fit dimensions, evidence, STEP and viewer geometry. It allows a local part number, note, description, stock policy, make/buy source and categories. It refuses missing, stale or retired recipes. It never executes saved text or substitutes a compiled part when the saved part is absent. Check [supplier evidence](suppliers.md) separately before ordering.

## Imported parts and database limits

An imported part returns `kind` equal to `imported_step`, empty `keys` and `values`, `supplier_verified` equal to `false` and a reason. `size_label` and any citation describe the saved item. Neither confers editable dimensions. The same rule applies to a STEP copied from a standard screw and saved under a standard name. Edits and preview export are refused. The existing `library get NAME OUT.step` command retrieves a stored import.

The path is the library's usual path or `BLOODWORKS_LIBRARY`. Use a closed, current catalog up to 256 MiB. Only a bounded snapshot inside an in-memory filesystem is opened by SQLite. The command refuses linked files, changes detected during the read and SQLite `-wal`, `-shm` or `-journal` sidecars. Close the writer normally before retrying. Leave sidecars in place. The command does no initialization or migration.

```sh
BLOOD_THREADS=2 blood test --release -k 'saved library' app/library
```
## Check the previews in another reader

At `b0d9a9c` we compared the STEP fingerprints of three standard
parts with the ones returned by `params`. Open CASCADE 7.9.3.1
transferred each as one valid body, without transfer warnings or
faulty faces. The [STEP replays](step-oracle.md) passed. All six
bounds agreed with `bw inspect` within 0.00000001 mm.

| Saved part or preview | Overall size (mm) | Imported volume (mm³) |
| --- | --- | ---: |
| M4 × 12 cap screw | 7 × 7 × 16 | 289.146030 |
| M4 × 14 preview | 7 × 7 × 18 | 314.278771 |
| 609 bearing preview | 24 × 24 × 7 | 2576.003874 |

The screw length excludes its head. The volume increase of 25.132741 mm³
agrees with extending a 4 mm cylinder by 2 mm. A plain imported STEP
with the same dimensions as the longer screw returned no editable keys.
Check the mating parts before substituting hardware.
