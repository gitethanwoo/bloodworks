# Custom parts and assemblies

Start with [guide.json](../examples/guide.json). Copy it to the job folder, give each feature a meaningful name and change the geometry to suit the brief. Inputs are plain JSON in millimetres. Bloodworks uses X right, Y up and positive Z toward the front observer. All features and parts use the same world axes.

## Model the interfaces first

- Declare measured dimensions once. Drive a pin from its diameter and the mating bore from `pin_diameter+2*radial_gap`. Keep an independent requirement in `gaps`. Increasing the bore must change the clearance check result.
- Choose which part stays fixed, then list parts in their assembly order. `insert` is the direction the moving part travels **toward** its seat. A pin with its head on the positive Z side travels along `-z`. Check both final spacing and the path from outside.
- If a mating dimension is missing, model the interface with an editable provisional value and keep going. For example, build the mount and flag the bolt spacing to measure before claiming fit. Distinguish assumed dimensions, tolerances, loads and materials from verified data.

## Recipe fields

| Field | Meaning |
| --- | --- |
| `title` | Short, single-line name. |
| `dimensions` | 1–32 rows of `key`, `value`, `min`, `max` and positive `step`. Both the default and maximum must lie on the grid starting at the minimum. Each key must drive a feature. |
| `parts` | 1–12 rows of `name` and `steps`. Omit `insert` for the fixed first part. Every later part requires `insert` as `+x`, `-x`, `+y`, `-y`, `+z` or `-z`. |
| `gaps` | Optional rows with two part names `a`, `b` and numeric `min`, `max` for the **closest** surface distance anywhere between those parts. Other pairs are still tested for overlap. |

Names start with a lowercase letter and contain only lowercase letters, digits and underscores. Use unique part names, unique dimension keys and unique feature names within a part. Avoid `assembly` and device filenames. The recipe can be up to 64 KiB.

Give each part 1–32 steps. Each has `name`, `op`, `center` as [x, y, z] and `size`. Start with `block` or `cylinder`. Follow with `cut_block`, `cut_cylinder`, `join_block` or `join_cylinder`. A tool must change the part and leave a single sound body. Extend a through-cut beyond both faces.

- Block size is [X length, Y length, Z length] and an optional fourth corner radius in XY. The radius must be below half the shorter XY side.
- Cylinder size is [diameter, axial length]. Optional `axis` uses the same directions as `insert` and defaults to `+z`.
- A coordinate or size can be a number or a short string with keys, decimal numbers, `+`, `-`, `*` and `/`. Multiplication and division come first. A leading sign is allowed. Use no functions or parentheses. Keep each result within ±2000 mm and lengths at least 0.01 mm.

## Run and revise

```sh
bw project new fixture --recipe guide.json
bw project edit fixture --set pitch=54 --set pin_diameter=12
bw project edit fixture --recipe changed-features.json
```

Use `--expect` with the last revision on edits. Replacing a recipe keeps values of matching keys, uses defaults for new keys and drops removed keys. Override a retained value with `--set` on the same command. Stored `parameters.json` records effective values, including overrides to `recipe.json`.

The checks cover nominal fit and straight insertion on source and STEP assembly, STEP bounds and volume, STL volume and 3MF archive integrity. Gaps use faceted surfaces, so a result very near a limit needs review. A closest gap does not prove a specific bore fit if a different face is nearer. The checks do not establish retention, tooling access, load capacity, process capability or physical fit.
