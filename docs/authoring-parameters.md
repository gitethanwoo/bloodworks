# Make a Blood part editable

Use [`parametric.Part`](../app/parametric/part.blood) for one named, closed solid with a recipe you control. The design declares the inputs, builds the geometry and specifies what must be measured. The wrapper handles [viewer edits](parameters.md), command-line overrides, saved previews, STEP and drawing pages. It never infers construction history from a STEP file.

For a design with multiple parts, use [`parametric.Assembly`](authoring-assemblies.md). A guide plate and flanged bushing demonstrate shared dimensions and checks on the fit between the two STEP bodies.

## Try a two-bolt shim

From the workspace root, choose fresh output names under `target`.

```sh
blood build shim.show.main --release -o ./target/shim
./target/shim --params
./target/shim --check
./target/shim target/shim-default.step --step
./target/shim --params --set length=56 --set pitch=36 --set width=18 --set thickness=2.5 > target/edited.json
./target/shim --check --from-preview target/edited.json
./target/shim target/shim-edited.step --step --set length=56 --set pitch=36 --set width=18 --set thickness=2.5
blood run view.main --release -- shim.show
```

**Design Dimensions** shows four editable sizes in mm and four read-only values. The M4 normal clearance comes from `bw.parts`. The design requires at least 3 mm or one thickness of stock around the holes, whichever is larger. This is a design choice for the example. Loads, material and process tolerances need separate review.

Try `--params --set length=42`. With the default 32 mm pitch, the 4.5 mm holes would leave only 2.75 mm at each end. The smallest legal whole-mm length is 43 mm. `--params --set length=42 --set pitch=30` works because the design checks all edits together.

## Add another design

1. Copy the [shim package](../app/shim/package.blood) to a new folder in `app`. Change the package name, the `NAME.show.main` entry and the dependencies used by your geometry. Keep `parametric`, `bw.solid` and `bw.show`. Add the folder to `workspace.blood`.
2. Implement the three methods in [the example](../app/shim/show/shim.blood). Put editable rows in `dimensions`. `parametric.control(label, key, start, min, max, step)` defaults to mm. Use stable keys and a positive step from the inclusive minimum. The starting value and maximum must land on that grid.
3. In `build` read every editable key with `v.get("key")?`. Reject incompatible combinations before making the solid. Use `v.display(label, value)` for quantities calculated from the inputs. Return a named `bw.show.Piece` with your own geometry and drawing facts.
4. In `measure` compare the reimported solid with independent expectations. Use the supplied true-face volume in mm³ when useful. Return one or more `parametric.Check` rows with unique names, units, expected and measured values, and absolute tolerances. A check defaults to exact comparison. Both examples use [`shim.mm`](../app/shim/check.blood) for lengths. When copying that helper, update the namespace and choose a tolerance suited to your measurements.
5. Call `parametric.run` from `main` under `std.tasks.PoolTasks`, passing the part, the exact `NAME.show` namespace, a title and `std.os.args()`. Change the namespace in both places. The viewer already knows how to run a `.show` program.

The three methods are pure. Keep filesystem access, clock reads and viewer plumbing in the wrapper. Test the limits, failed combinations and measurements that should block an export. The [wrapper tests](../app/parametric/part_tests.blood) show a second, simpler part. Run the examples with `blood test --release -k parametric app/parametric app/shim`.

## What gets checked

- `--params [--set KEY=VALUE]...` runs the builder and prints the dimension snapshot. This checks inputs and coupled constraints. Use `--check` to verify geometry.
- `--check` accepts either edits or `--from-preview FILE`. The latter checks the design, units, ranges and all recomputed rows against a complete `--params` or `GET /parameters` snapshot. A snapshot with added library parts is refused. A passing report includes the parameters, measurements and SHA-256 of the same base STEP produced by `FILE --step`. The digest identifies bytes and provides no authentication.
- Every model, STEP and set of pages first passes the base check. The source and the STEP import must each contain one sound body. The importer must preserve the name and issue no warnings. True-face volume integration must meet its accuracy target. All declared measurements must pass. Empty, duplicate or invalid checks fail. Failed numeric checks return `passed: false` and exit 1. Other build failures also exit 1. Malformed command lines exit 2.
- Use `FILE` for a model, `FILE --step [--part NAME]` for STEP, or `DIR --pages` for review drawings. User outputs must be new. The viewer reuses its own temporary Save Part file. `--with PLACED` includes library components in the presentation. Review their fit and assembly separately. Unseated parts block STEP and page export. A selected part or assembly can have different STEP bytes from the checked base export.
- A check covers the current recipe, its geometry and the measurements the author chose. The shim drawings flag missing specifications. A geometric pass cannot establish strength or manufacturing readiness.

## Independent geometry spot check

The following two full STEP exports were separately read in Open CASCADE 7.9.3.1. This external measurement is distinct from the built-in Blood checks.

| Input | Stock in mm, centred in XY from Z = 0 | Pitch and hole centres in mm | Volume in mm³ |
| --- | --- | --- | --- |
| Defaults | 48 × 16 × 2 | 32, X = ±16, Y = 0 | 1472.382749 |
| Edits above | 56 × 18 × 2.5 | 36, X = ±18, Y = 0 | 2440.478436 |

Each file had one solid, 8 faces, 18 edges and 12 vertices, with no invalid faces or warnings. Two reversed cylindrical faces were normal to the plate, each a 4.500 mm through-hole. On each of three sections, 16 angles around both bores were probed at radii 2.25 ± 0.001 mm. All 192 points per file lay on the expected side. Volumes matched `(length × width − 2π × 2.25²) × thickness` within 2 × 10⁻¹² mm³ for these exports.

| File | SHA-256 |
| --- | --- |
| `shim-default.step` | `53b80746e15473b11907e8d39b8e99be4a18acd3b5a0b235e16061864d667f98` |
| `shim-edited.step` | `f6f6f4088ae8c4ed7b13226505ba1b0dd0f2631404250c72e1d76345d6e0cef3` |
