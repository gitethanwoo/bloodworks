# Hand off seven sconce STEP files for SOLIDWORKS measurement

This offline request covers five baseline parts, the baseline assembly and the [as-drawn plate variant](sconce-verification.md). An independent SOLIDWORKS operator must still import the files.

The current Astra bridge can inspect a worker part with `sw.measure()`, compare two of its bodies with `sw.clearance()` and return the saved native part with `sw.cad.copyToMac()`. It has no documented operation for sending a STEP into SOLIDWORKS, running Import Diagnostics or measuring an imported assembly. `bw oracle REPORT --live` rebuilds a bracket and `--step FILE --live` reports `UNAVAILABLE`.

Future automation needs an isolated import of each exact file, a digest computed on the receiving side and an actual reader build. Return the [SI observations](solidworks-observations.md), leaving unobserved fields absent. A rounded part box, a view orientation and selected body clearances cannot establish root-frame extrema, occurrence poses or exhaustive interference coverage.

## Prepare a blind request

Build `./target/bw` with `blood build bw.main -o ./target/bw`. Set `EXPORT_ROOT` to the directory containing the two export trees. Start with a fresh bundle and keep the source files stable.

```sh
(
  set -eu
  exports=${EXPORT_ROOT:-target/checked}
  bundle=target/solidworks-handoff
  mkdir "$bundle"
  mkdir -p "$bundle/sconce/step" "$bundle/drawn/step"
  set -- sconce/step/arm.step sconce/step/plate.step sconce/step/bracket.step \
         sconce/step/glass.step sconce/step/carrier.step \
         sconce/step/wall-sconce.step drawn/step/wall-sconce.step
  ./target/bw oracle --batch request --root "$exports" "$@" > "$bundle/request.json"
  for id in "$@"; do
    test -f "$exports/$id" && test ! -L "$exports/$id" || exit 4
    cp "$exports/$id" "$bundle/$id"
    cmp "$exports/$id" "$bundle/$id"
  done
)
```

## Check the outgoing bundle

Run this on the stable directory that will be transferred. Write the receipt outside that directory.

```sh
blood build bw.sw_observations.main -o ./target/sw-observations
./target/sw-observations --preflight target/solidworks-handoff > target/solidworks-preflight.json
```

Exit 0 means the directory contains exactly `request.json` and its named STEP files in the required subdirectories. Each file has the expected length, SHA-256 and STEP header and trailer. The check rejects extra files and directories, including hidden entries, old answers under other suffixes, links, aliased inputs, case collisions and common reserved device names. Changed bytes give 1, incorrect usage 2 and invalid bundles 4. On error, discard the redirected output. A [batch check](step-oracle.md#reviewing-a-batch) with missing answers alone cannot discover other files.

- Compare `request_sha256` with the reviewer's original request digest. For this handoff require `files` and `distinct_exports` both equal to seven and `repeated` empty. Other requests can legitimately contain separate copies of identical bytes. Each later copy appears in `repeated`. `bytes` sums all STEP files.
- `isolate` lists every ID sharing a case-insensitive filename stem with another export. For this request expect both `wall-sconce.step` paths. Use separate clean sessions and working directories for them.
- `cad_checked` stays false. Preflight checks the package inventory and bytes only. It cannot detect substitution of the entire request with matching files or review the content of the STEP itself.

Keep the original request, receipt and STEP bytes with the reviewer. Give the operator only `request.json` and the seven named exports, preserving the relative paths. If an archive is used, repeat preflight on a fresh extraction and compare the receipt.

## Collect one record per file

1. On the import machine, check the byte count and compute `(Get-FileHash -Algorithm SHA256 -LiteralPath $file).Hash.ToLowerInvariant()` in PowerShell. Stop if either differs from the request. Use the computed `step_sha256`, `schema` = `bw.step.measurements.v1`, `kernel` = `SOLIDWORKS`, the actual build in `version` and the observed boolean `imported` in each [measurement record](step-oracle.md#collecting-measurements). Keep settings and logs separately.
2. [Open the whole STEP][open] with file units and original assembly structure. Resolve all geometry. Use separate clean sessions and working directories for the two `wall-sconce.step` files to avoid reusing components by name. Save import errors and warnings and run [Import Diagnostics][diagnostics] on each part before healing. [LoadFile4][load] exposes an error mask but no separate warnings output. Zero errors cannot establish `warnings: []` or `faulty_faces: 0`. Omit unavailable observations. Record a failed import as `imported: false` with its diagnostics.
3. Count every leaf occurrence in `component_count`, including repeats. A standalone part counts once. For each `components[].name` trace the imported occurrence to the STEP product label. These assembly exports repeat the label in `NEXT_ASSEMBLY_USAGE_OCCURRENCE`. Preserve digits such as `plate screw 1`. [Name2][name] adds instance numbers and can include parent paths. Never assign labels by enumeration order or blindly remove digits. If mapping is ambiguous, omit `components` and explain the gap in the log.
4. Count solid bodies including hidden ones. Record the count per occurrence in `bodies` and the file total in `body_count`. Use [GetBodies2][parts] with `swSolidBody, false` on parts or [GetBodies3][instances] on resolved part occurrences. Sum each occurrence’s solid volumes from zero-based index 3 of [IBody2.GetMassProperties][mass]. For sheet bodies that slot means area. Convert [API units][units] once, multiplying metres by 1,000 for mm and m³ by 10⁹ for `volume_mm3`. Keep full precision.

### Measure the frame and bounds

The [STEP writer](../pkg/step/write.blood#L30-L47) places geometry in world coordinates and uses the same frame at both ends of each occurrence transform. The required pose `T` maps placed STEP world points to imported root points. For column vectors this is imported placement times inverse STEP placement, accounting for any documented change in the local part frame.

- [IComponent2.Transform2][pose] already maps to the active assembly root. Do not apply parent transforms again. Use it directly for these exports only if the importer preserved the original part frame. If the frame cannot be traced, including on a standalone part, omit both pose fields. Never assume identity or best-fit the bodies.
- [IMathTransform][matrix] stores the axes as rows. To avoid transposing the observed rotation, [transform points][point] in metres with `T`. Let `o = T(0)` and `x, y, z` be the three transformed unit-axis endpoints minus `o`. Set `translation_mm = 1000 o` and flatten the **columns** `x, y, z` in row-major order as `rotation = [x.x,y.x,z.x,x.y,y.y,z.y,x.z,y.z,z.z]`. Report any observed reflection, scaling or distortion as an error. Never normalize it away.
- For `bounds_mm` query [GetExtremePoint][extreme] along both signs of each root axis. For body-local geometry rotate each direction into body coordinates and transform the returned point back once. Combine the bodies as `[minX,minY,minZ,maxX,maxY,maxZ]` in root mm. [GetBodyBox][box] is approximate.

### Check both assemblies

Run [Interference Detection][interference] over all distinct leaf pairs, including hidden components, fasteners and ignored results. Expand subassemblies. Record positive shared volumes in `interference.pairs`, one `{first, second, volume_mm3}` per unordered occurrence pair. Exclude contact alone. Set `interference.complete` to `false` for skipped pairs, [possible interferences][pair] left unresolved or unknown volumes. Keep confirmed overlaps even when coverage is partial. Every confirmed overlap fails replay.

If the operator exported SI observations, [convert the raw records offline](solidworks-observations.md) before replay. Keep the original data with the import log.

## Replay the returns

Put each returned record beside the original export, replacing `.step` with `.solidworks.json`. For example, `drawn/step/wall-sconce.solidworks.json` belongs to the as-drawn assembly. Keep the two trees separate.

```sh
./target/bw oracle --batch check target/solidworks-handoff/request.json \
    --suffix .solidworks.json --kernel SOLIDWORKS > target/solidworks-coverage.json
```

For an agreed build, add `--version "$EXPECTED_BUILD"` using its exact label from the collection plan or operator log. Check the original request digest, all seven paths and the recorded build. The suffix selects files. The [reader check](step-oracle.md#requiring-a-recorded-reader) compares the supplied labels, so a renamed Open CASCADE record blocks a pass. A label match cannot authenticate SOLIDWORKS use.

Archive the records, log and coverage together. Require exit 0, `expected_reader.matched` equal to seven and all seven rows `PASSED` under the [replay criteria](step-oracle.md#what-passes).

[open]: https://help.solidworks.com/2025/English/Solidworks/sldworks/t_reading_step_iges_acis_sw.htm
[diagnostics]: https://help.solidworks.com/2025/English/Solidworks/sldworks/HIDD_DVE_HEALING.htm
[load]: https://help.solidworks.com/2025/English/api/sldworksapi/SOLIDWORKS.Interop.sldworks~SOLIDWORKS.Interop.sldworks.ISldWorks~LoadFile4.html
[name]: https://help.solidworks.com/2025/English/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IComponent2~Name2.html
[parts]: https://help.solidworks.com/2025/English/api/sldworksapi/SOLIDWORKS.Interop.sldworks~SOLIDWORKS.Interop.sldworks.IPartDoc~GetBodies2.html
[instances]: https://help.solidworks.com/2025/English/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IComponent2~GetBodies3.html
[mass]: https://help.solidworks.com/2026/English/api/sldworksapi/SOLIDWORKS.Interop.sldworks~SOLIDWORKS.Interop.sldworks.IBody2~GetMassProperties.html
[units]: https://help.solidworks.com/2024/english/api/sldworksapiprogguide/Overview/Units.htm?id=1.4.71
[pose]: https://help.solidworks.com/2025/English/api/sldworksapi/SolidWorks.interop.sldworks~SolidWorks.interop.sldworks.IComponent2~Transform2.html
[matrix]: https://help.solidworks.com/2025/English/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IMathTransform.html
[point]: https://help.solidworks.com/2025/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IMathPoint~MultiplyTransform.html
[extreme]: https://help.solidworks.com/2025/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IBody2~GetExtremePoint.html?format=P&value=
[box]: https://help.solidworks.com/2026/English/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IBody2~GetBodyBox.html
[interference]: https://help.solidworks.com/2025/english/SolidWorks/sldworks/HIDD_DVE_INTERFERENCE.htm?id=7.13.3.5
[pair]: https://help.solidworks.com/2025/English/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IInterference_members.html
