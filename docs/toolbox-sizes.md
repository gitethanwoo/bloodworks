# Select a standard hardware size

`library sizes` reads the compiled toolbox without opening or migrating a SQLite library. It works with no saved catalog. It selects an existing recipe and leaves placements and user data alone. To start from a [saved part and preview a replacement](saved-library.md), use `library params NAME`.

```sh
blood build library.main --release -o ./target/library
./target/library sizes
./target/library sizes cap_screw
./target/library sizes cap_screw --from 'M4 × 12 cap screw' --set length=14
./target/library sizes cap_screw --from 'M4 × 12 cap screw' --set diameter=5 --set length=16
./target/library sizes bearing --set bore=8 --set outside=22 --set width=7
```

The first two queries list families and every legal socket head cap screw. The third selects M4 × 14 with the reviewed Holo-Krome option 76066. The fourth selects M5 × 16. The bearing query selects 608. The following request exits 1 because M4 × 18 has no recipe in toolbox 10.

```sh
./target/library sizes cap_screw --from 'M4 × 12 cap screw' --set length=18
```

## Read a reply

- A success writes one JSON object to stdout with `scope` set to `standard_recipes`, the `toolbox` revision and `unit` set to `mm`. A refused query writes `{"error":"…"}` to stderr and leaves stdout empty.
- With no family, read `families[].family`, `keys` and `count`. Toolbox 10 has 34 families and 2,690 recipes.
- For a family, pair `keys` in order with each row's `values`. Each row also has an exact `name` and a `supplier_verified` flag. Choose whole rows. Mixing coordinates from two rows can produce an unavailable size.
- Use `--from` first with the exact name from this family, including spaces and `×`. It supplies the starting values. Add `--set KEY=MM` once per changed key. Without `--from` supply every key once. Use plain positive decimals such as `4`, `4.0` or `0.5`, with no units, signs, exponents or unnecessary leading zeros. No nearest-size search or rounding is applied.
- An exact selection returns one row in `choices` with `recipe.number`, `recipe.call` and `recipe.audit`. The call is the same text shown by `library find`. It may contain a placement placeholder `AT` or an example lookup for an insert. The command never executes that text.

## Interpret the dimensions

For metric hardware, `diameter` is the nominal thread or mating screw size. A spacer's bore may be larger. Cap screw length runs from under the head, while flat screw length includes the head. Shoulder screws use the shoulder diameter and length. Retaining rings use the mating shaft or bore diameter. Pins, tapping screws and blind rivets use nominal diameter and length. Bearings use bore, outside diameter and width. Shims use bore, outside diameter and thickness. Taper pins use the diameter of the small end, press-fit nuts the thinnest sheet they suit, and quick-release pins the length they hold.

`supplier_verified` requires a current matching row and rating under the same checks as `library supplier`. Toolbox 10 has 203 such rows. The audit records the evidence and any drawing-only insert comparison. An example insert may have a drawing comparison and still lack a verified offer. See [supplier evidence](suppliers.md) for scope and limits.

A compiled recipe says nothing about a same-name import, a saved override, live stock or fitness for a particular joint. For a saved part, check its own `library audit NAME` and `library supplier NAME` before relying on the result.

## Verify

```sh
BLOOD_THREADS=2 blood test --release -k 'toolbox sizes' app/library
```

The tests check all listed tuples and names, compare the recipe data against an in-memory library and cover unsupported combinations, ambiguous matches and decimal near misses.
