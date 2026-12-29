# Replay an independent STEP import

Use `bw oracle --step` to check the bytes a second CAD kernel opened. The command reads a STEP file and emits JSON. It never starts CAD, transfers a file or changes a document.

```sh
./target/bw oracle --step target/assembly.step > target/reference.json
./target/bw oracle --step target/assembly.step --replay target/measurements.json
./target/bw oracle target/bracket/report.json --replay target/measurements.json
```

The first command exits **3** by design. It records the reference and marks external checks `SKIPPED`. With a report and `--replay`, the input is `artifacts.step` resolved from the working directory. This runs the STEP comparison alone.

**SOLIDWORKS availability.** The documented Astra bridge builds and measures worker-created parts. It has no documented operation to transfer a STEP file into SOLIDWORKS, run Import Diagnostics or inspect an imported assembly. `--step FILE --live` therefore reports `UNAVAILABLE` and exits 3. The older `bw oracle REPORT.json` checks the bracket's STEP topology, STL, 3MF and beam formulas. Adding `--live` to that older command **creates a new SOLIDWORKS bracket** and checks its body count and size. Its JSON labels the reconstruction and marks STEP import `SKIPPED`.

## Reviewing a batch

Give the reader a blind request and the named exports. Keep the original request with the review. Both commands write JSON to standard output only. Use new filenames for the redirections.

```sh
./target/bw oracle --batch request --root target/bundle \
    arm.step parts/pin.stp assembly.step > target/bundle/request.json
./target/bw oracle --batch check target/bundle/request.json \
    --suffix .occt.json > target/coverage.json
```

The first command exits 0 when it has prepared a request. This says nothing about import success. `bw.step.request.v1` records the measurement schema, requested checks and each file's relative `id`, byte length and `step_sha256` in input order. It checks the STEP header and trailer without computing expected results. No directory scan, measurements or local root path enter the request. Have the independent reader hash its own input and write the [measurement record](#collecting-measurements) for each ID.

`check` resolves IDs from the request file's directory unless `--root DIR` selects another copy of the bundle. The suffix replaces the last extension. In this example `parts/pin.stp` needs `parts/pin.occt.json`. The default suffix is `.measurements.json`. A suffix selects files only. The kernel and version come from each record. Use a separate run for each reader.

Use stable, ordinary files under one root. IDs are relative, slash-separated STEP paths. Empty, dot or parent segments, backslashes, absolute paths and links below the root are refused. Repeated IDs and stem collisions such as `a.step` and `A.stp` invalidate the whole request. For intentionally repeated bytes at different paths, `same_export_as` points to the first occurrence and `totals.distinct_exports` counts unique requested digests. Each path still needs its own measurement file.

On a filesystem that resolves several spellings to the same file, two aliases cannot stand in for separate inputs or measurement records. The batch requires stable file identities. A kernel, version or declaration reason consisting only of invisible characters is invalid. Mixing reader identities in a batch produces `problem: mixed_kernels_or_versions` and prevents an overall pass even if every individual geometry comparison succeeds.

### Requiring a recorded reader

Add `--kernel NAME` to `--batch check` to require an exact, case-sensitive match against each replayed record. For a particular build, also pass `--version BUILD`. Set `EXPECTED_BUILD` from the agreed collection plan or operator log before running this example.

```sh
./target/bw oracle --batch check target/bundle/request.json \
    --suffix .solidworks.json --kernel SOLIDWORKS --version "$EXPECTED_BUILD" \
    > target/solidworks-coverage.json
```

An Open CASCADE record renamed `.solidworks.json` still reports Open CASCADE. Matching compares the original strings before path redaction, without trimming or wildcard expansion. It cannot authenticate a CAD session. Retain the operator log and raw records. These flags leave the blind request unchanged and are valid only for `check`.

With `--kernel`, `expected_reader` records the requested labels and counts `matched`, `mismatched` and `unchecked`. Each `files[].reader_match` is `MATCHED`, `KERNEL_MISMATCH`, `VERSION_MISMATCH`, `KERNEL_AND_VERSION_MISMATCH` or `UNCHECKED` for a row that could not be replayed. The per-file replay verdict and diagnostics stay separate. A failed import can still match its requested labels.

A mismatch sets `problem` to `unexpected_kernel_or_version` and prevents a pass. Mixed readers retain `mixed_kernels_or_versions`, even when only the kernel was requested and the builds differ. Either problem gives `INCOMPLETE` and exit 3 unless a higher-priority fault or unreadable file takes precedence. Without `--kernel`, both extra fields are absent.

### Reading coverage

The `bw.step.coverage.v1` summary includes the request's SHA-256, counts and one row per ID, in order. Archive it with the original measurements. `totals.replayed` counts rows compared by the same checks as `--step`. Each row gives its first blocking problem or comparison verdict.

| Status | Meaning |
| --- | --- |
| `MISSING` | The STEP or measurement file is absent. |
| `STALE` | The export differs from the request, or the measurement digest differs from the export. |
| `UNREADABLE` | The file cannot be read safely, the observation is malformed or Bloodworks cannot read the STEP geometry. |
| `INCOMPLETE` | A required observation or comparison was unavailable. |
| `FAILED` | The importer failed, reported a defect or disagreed with the reference. |
| `PASSED` | All applicable replay checks passed. |

For a comparison, `failed`, `unavailable` and `skipped` count checks by name. `maximum_relative_volume_error` covers only measured comparisons. Read `interference_complete` alongside `interference_pairs`. Use `--step FILE --replay RECORD` for individual components and full diagnostics. To keep the summary portable it omits diagnostic text and withholds kernel labels containing path separators.

A stale or failed row gives exit 1, followed in precedence by unreadable files (4), missing or incomplete results (3) and all passed (0). Invalid arguments give 2 and an invalid request gives 4. The checker continues after a bad row.

### Comparing fit declarations across the batch

Keep [design declarations](#explaining-expected-interference) in the review copy of the bundle, separate from the blind request. Once the reader returns measurements, add `--with-fits` to the same check.

```sh
./target/bw oracle --batch check target/bundle/request.json \
    --suffix .occt.json --with-fits > target/coverage-with-fits.json
```

For `parts/pin.stp` this checks `parts/pin.occt.json` against `parts/pin.fits.json`. Both paths use the same root as the STEP. No directory scan is needed. The check refuses links and measurement names that collide with any declaration path. Without the flag, the command ignores declarations and omits the `fits` fields.

Read the top-level `fits` totals alongside `totals` and the individual `files[].fits` rows. Each row identifies the declaration path and, when readable, its SHA-256. Names and reasons stay in the single-file replay.

- `files` counts paths with a declaration or a read error. Check this count against the review inventory. `absent` counts optional files that were absent. An `ABSENT` row expects no overlaps, so each identifiable overlap is `unexpected`.
- `matched` counts observed pairs that the design called for. `unexpected` counts other observed pairs. For validated declarations, `missing` counts pairs absent after a complete search and `unconfirmed` counts those still unresolved. `unclassified` counts observations that could not be compared safely.
- `stale`, `invalid`, `ambiguous` and `incomplete` count rows with the corresponding [fit status](#explaining-expected-interference). `blocked` means the request digest agrees with the declaration, but the STEP or measurements could not be replayed. These declarations contribute no pair counts because their component names could not be checked.

**Every observed overlap still fails replay.** A complete search missing a required pair or a stale declaration also gives exit 1. An invalid declaration gives exit 4 unless a failure takes precedence. A matching pair alone says nothing about [interference depth](#comparing-penetration-depth). Each requested path contributes separately, even when exports share a digest.

## Collecting measurements

1. Retain the original export. Compute the lower-case SHA-256 of the bytes supplied to the independent importer, including line endings. Record its kernel and version.
2. Open those bytes and record the import result before manual repair. Collect the errors, warnings, number of faulty faces, component and solid-body counts, world bounds, volumes and poses. For an assembly, check all component pairs for positive shared volume.
3. Save the observation as `bw.step.measurements.v1`. Omit unavailable measurements or use `null`. Never copy reference values into the observation. Keep the original importer log alongside the JSON. The digest detects stale files. The command cannot authenticate the observation or establish that a particular CAD program produced it.

This **synthetic test** uses the default `bw bracket` export and analytic dimensions. It demonstrates the wire format and carries no external validation.

```json
{
  "schema": "bw.step.measurements.v1",
  "kernel": "analytic fixture",
  "version": "1",
  "step_sha256": "e65c5e0226e452ccab7bdf0f2c4bd98efc9ecd7e43136059dcf1ce2aec978c30",
  "imported": true,
  "errors": [],
  "warnings": [],
  "faulty_faces": 0,
  "component_count": 1,
  "body_count": 1,
  "components": [
    {
      "name": "m1_l_bracket",
      "bodies": 1,
      "volume_mm3": 52800,
      "bounds_mm": [0, 0, 0, 50, 80, 60],
      "translation_mm": [0, 0, 0],
      "rotation": [1, 0, 0, 0, 1, 0, 0, 0, 1]
    }
  ]
}
```

The first five fields are required. A failed import should set `imported` to `false` and include the diagnostics. Unknown and duplicate fields are rejected. The result retains the reported kernel in `measurements.kernel`. Measurements from Open CASCADE apply only to that reader.

### Collecting a SOLIDWORKS record separately

These steps are for an operator with independent access to SOLIDWORKS. The current bridge cannot perform this collection.

1. Hash the received file and [open the complete STEP](https://help.solidworks.com/2025/English/Solidworks/sldworks/t_reading_step_iges_acis_sw.htm) using its own units and original assembly structure. Load geometry for faceted B-reps. Record the product version, import settings, errors and warnings. Capture [Import Diagnostics](https://help.solidworks.com/2025/English/Solidworks/sldworks/HIDD_DVE_HEALING.htm) before healing each part. Omit `faulty_faces` if an initial count is unavailable.
2. Match each leaf occurrence to its original STEP name, count its solid bodies and read its volume from [Mass Properties](https://help.solidworks.com/2025/English/SolidWorks/sldworks/t_displaying_mass_properites.htm). Use mm and mm³. Keep unavailable or ambiguous values out of the record.
3. A collector can read [component placement relative to the assembly root](https://help.solidworks.com/2025/English/api/sldworksapi/SOLIDWORKS.Interop.sldworks~SOLIDWORKS.Interop.sldworks.IComponent2~Transform2.html). Apply the frame comparison below. For world bounds, query each body's [extreme points](https://help.solidworks.com/2025/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IBody2~GetExtremePoint.html?format=P&value=) in both directions along each world axis, transforming directions into body coordinates and points back to world coordinates as needed. [GetBodyBox returns approximate values](https://help.solidworks.com/2026/English/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IBody2~GetBodyBox.html) unsuitable for this comparison.
4. Run [Interference Detection](https://help.solidworks.com/2025/english/SolidWorks/sldworks/HIDD_DVE_INTERFERENCE.htm?id=7.13.3.5) across the full assembly. Include hidden components, inspect ignored results and expand subassemblies. Record positive shared volumes between distinct occurrences, including fasteners and press fits. If any pairs were excluded or their volumes could not be established, set `complete` to `false`.
5. Save one `.solidworks.json` measurement record per export. Use `--suffix .solidworks.json --kernel SOLIDWORKS --with-fits` on the same request. Keep the operator log and raw results with the records.

## Explaining expected interference

A press fit or a simplified thread can put two nominal solids in the same space. Describe the design intent independently before reviewing the measured overlaps. Use `--fits` with a single replay.

```sh
./target/bw oracle --step housing.step --replay housing.occt.json --fits housing.fits.json
```

In this example, replace the placeholder with the lowercase SHA-256 of the original STEP bytes. Use exact occurrence names from the export. Each pair needs a nonempty reason. The order of its names does not matter. Wildcards, repeated pairs in either order, self-pairs and unknown names are rejected.

```json
{
  "schema": "bw.step.fits.v1",
  "step_sha256": "<64 hexadecimal digits for housing.step>",
  "pairs": [
    {
      "first": "housing",
      "second": "bearing",
      "reason": "The outer race has a press fit in the housing bore."
    }
  ]
}
```

**Every observed overlap still fails the interference check and returns exit 1**, including a declared pair. Pair identity and depth are separate comparisons. Without independent depth measurements and design limits, `depth_verified` remains false.

- `matched` includes the declared reason and measured volume. `unexpected` lists measured overlaps without a declaration. The status is `SAME_PAIRS` or `DIFFERENT` for a complete comparison.
- A complete search that misses a declared positive overlap adds a failure and lists the pair and reason in `missing`. An incomplete search or missing component inventory leaves unseen declarations in `unconfirmed` with status `INCOMPLETE`.
- `STALE` means the measurements or declarations refer to different STEP bytes. `AMBIGUOUS` signals inconsistent component names or invalid or duplicate observations. Neither result attributes an overlap to a declaration. `INVALID` means the declaration file could not be used. The original replay findings remain visible and take precedence over a declaration file error (exit 4).

### Comparing penetration depth

Use the same commands and schemas. Add `depth_mm` to each relevant pair in the **declaration**, using limits from the design. For example, a shaft pressed into a ring might have this requirement.

```json
{"first":"ring","second":"shaft","reason":"Press fit","depth_mm":{"kind":"radial","nominal":0.25,"min":0.2,"max":0.3}}
```

In the **measurement** record, add the independently measured value and method to that pair in `interference.pairs`. The overlap volume is still required and never supplies the depth. The names can appear in either order.

```json
{"first":"shaft","second":"ring","volume_mm3":25.9181394,"depth_mm":{"kind":"radial","method":"coaxial_radii","value":0.247}}
```

| Kind | Measurement method | Measure on imported faces |
| --- | --- | --- |
| `radial` | `coaxial_radii` | Outer radius minus bore radius, after confirming the axes coincide. |
| `per_side` | `offset_radii` | For one side of a cable seat, parallel axis separation plus cable radius minus channel radius. Confirm the interference is on that side of the trimmed surface. |

All dimensions must be finite. Measured depth, nominal and maximum must be positive. Minimum may be zero. Supply at least one of `nominal`, `min` and `max`. Bounds are inclusive and must be ordered. A nominal value must lie within any stated limits. A nominal value alone or a zero minimum alone supplies no acceptance limit. Omit unavailable measurements. A missing measurement never becomes a zero.

The single-file report shows the design, measurement and status in `fits.matched[].depth_mm`. Read the same `fits.depth` counts on a batch, a row or a single replay. They cover matched pairs only.

- `measured` counts usable measurements. `within_limits`, `outside_limits` and `no_limits` divide that count according to the supplied bounds.
- `unavailable` counts missing measurements. `invalid` counts invalid measurements or mismatched kinds. An invalid or out-of-range value adds a failed `fit_depth` check. A missing depth or missing limits leave the comparison unavailable. With no depth records at all the old output is unchanged.
- `depth_verified` requires a nonempty set of matched pairs, a complete search, matching body counts, placements and geometry, and every matched depth within explicit limits. A record with a failed import or a missing pose keeps its raw depth counts but cannot verify them. Import warnings alone can accompany valid measurements. They still block a clean overall replay. A mixed or unexpected reader, or any blocked, stale, ambiguous or incomplete fit comparison, prevents batch verification. The individual depth results remain visible. Older matches without depth measurements count as `unavailable`.

The checker cannot authenticate a method claim. Preserve the original geometry measurements and importer log. The [fit evidence guide](fit-evidence.md) describes the independent measurements and the separate combined cable squeeze check. Individual depth limits do not establish contact pressure, retention or a manufacturing tolerance stack.

## What passes

- The file digest must match. The import must succeed, with explicit empty `errors` and `warnings` arrays and zero faulty faces. Errors or faulty faces fail. Warnings or Bloodworks reader notes leave the result incomplete pending review.
- Count leaf occurrences, including repeated instances, with one component for a standalone part. Use the names in `reference.components`, which follow `bw inspect --all` and suffix repeated names with `#2`, `#3` and so on. Match occurrences before recording their names. A supplied list must cover each name exactly once. Counts must agree globally and per component. In foreign files the Bloodworks reader may split one product by body colour.
- Each relative volume error must be **strictly below 0.0001**. Bloodworks measures the true faces read back from STEP. Failed integration or uncertainty reaching the threshold leaves that comparison incomplete. Errors on different components cannot cancel.
- `bounds_mm` gives minimum XYZ then maximum XYZ in world coordinates. The reference uses facets at 0.01 mm. Each coordinate must agree within 0.01 mm. Equal sizes alone do not detect a displaced part.
- For each occurrence, report the rigid motion from its **placed STEP world frame** to its **imported world frame**, after unit conversion. Compute the imported placement times the inverse STEP placement. Bloodworks writes its assembly geometry already placed, with identity occurrence transforms. Record the observed rotation as nine row-major entries and the translation as XYZ in mm. Compare with identity to 1e-8 per entry and zero to 0.001 mm per axis. If the importer discards the original frame, omit the pose.
- For assemblies include `"interference": {"complete": true, "pairs": []}` only after checking all distinct component pairs. Each overlap is an object such as `{"first":"base","second":"lid","volume_mm3":0.2}`. Any overlap fails, including one found during a partial search. Contact alone is allowed. A single component has no such pairs and this check is skipped.

The JSON includes the full `reference`, `measurements` and one status per check. A numeric `difference` is relative for volume and the maximum absolute difference for boxes and poses. Passing these measurements does not establish identical surfaces, preserved mates or manufacturing readiness.

| Exit | Meaning |
| --- | --- |
| 0 | All applicable checks passed. |
| 1 | A mismatch, failed import or reported defect takes precedence over missing data. |
| 2 | The arguments conflict or are incomplete. |
| 3 | An applicable check was skipped or unavailable. |
| 4 | A file was unreadable or the measurement format was invalid. |
