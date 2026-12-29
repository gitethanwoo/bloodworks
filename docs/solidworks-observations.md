# Convert SOLIDWORKS observations offline

Before sending exports, `sw-observations --preflight BUNDLE` checks the [blind package](solidworks-handoff.md#check-the-outgoing-bundle). That mode only inspects local files and writes a receipt. Use the two-file command below for returned observations.

Use this helper after an independent operator has [imported the STEP and collected measurements](solidworks-handoff.md#collect-one-record-per-file). It reads two local files, checks the SHA-256 against the exact STEP bytes and writes one [oracle measurement record](step-oracle.md#collecting-measurements) to standard output. It never opens CAD or computes expected geometry.

```sh
blood build bw.sw_observations.main -o ./target/sw-observations
blood build bw.main -o ./target/bw
```

For the arm in the seven-file handoff, keep the original observations and operator log. This example writes a new sidecar only after conversion succeeds.

```sh
stem=target/solidworks-handoff/sconce/step/arm
record=$(./target/sw-observations "$stem.step" target/received/arm.si.json) &&
    ( set -C; printf '%s\n' "$record" > "$stem.solidworks.json" )
```

Exit 0 means conversion succeeded, including when `imported` is false. A stale digest gives 1, incorrect invocation 2 and unreadable or invalid input 4. Repeat for the remaining paths, then [replay the returns](solidworks-handoff.md#replay-the-returns) with `--kernel SOLIDWORKS`. Check the recorded build against the log. The label alone cannot authenticate who ran CAD.

## What the collector supplies

The input follows the oracle record with these changes. Use [API units](https://help.solidworks.com/2024/english/api/sldworksapiprogguide/Overview/Units.htm?id=1.4.71) throughout. Do not mix converted and raw fields.

- Set `schema` to `bw.solidworks.si.v1` and `units` to `SI`. Supply `kernel` as exactly `SOLIDWORKS` for an actual observation or `synthetic` for a fixture. The helper preserves that label. Include `version`, the lower-case `step_sha256` computed on the import machine and the boolean `imported`.
- Keep `errors`, `warnings`, `faulty_faces`, `component_count`, `body_count` and each occurrence’s `name` and `bodies` as collected. Map unique leaf names before conversion. Omit unavailable observations or use `null`. The helper never fills in counts or infers a clean import from absent diagnostics.
- For each occurrence, `volume_m3` is the sum of its solid volumes in m³. Use slot 3 counting from zero of [GetMassProperties](https://help.solidworks.com/2026/English/api/sldworksapi/SOLIDWORKS.Interop.sldworks~SOLIDWORKS.Interop.sldworks.IBody2~GetMassProperties.html) on solids only. The helper multiplies by 10⁹ for mm³.
- `root_extrema_m` holds six XYZ [extreme points](https://help.solidworks.com/2025/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IBody2~GetExtremePoint.html?format=P&value=) in imported root metres, keyed `min_x`, `min_y`, `min_z`, `max_x`, `max_y`, `max_z`. Select the farthest answer across the occurrence’s bodies for each root direction. Omit any direction that could not be measured. Only six consistent answers yield `bounds_mm`. The helper uses each answer’s corresponding coordinate and never transforms those points again.
- `step_to_root` is the [16-value ArrayData](https://help.solidworks.com/2020/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IMathTransform~ArrayData.html) of the [traced STEP-world to imported-root motion](solidworks-handoff.md#measure-the-frame-and-bounds). Omit it when the original frame is unknown. The helper transposes the three [axis rows](https://help.solidworks.com/2025/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IMathTransform.html?id=2.2.1.222) into columns for row-major `rotation` and converts entries 9–11 from metres to mm. Entry 12 must be 1. Axis dot products and determinant must agree with a right-handed orthonormal basis within 10⁻¹². All entries must be finite. The last three are unused.
- Keep `interference.complete` and the unordered `first`, `second` labels in `interference.pairs`. Supply positive [overlap volumes](https://help.solidworks.com/2021/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.IInterference~Volume.html) as `volume_m3`, including those confirmed in partial searches. Duplicate pairs are invalid. This helper accepts no fit-depth inputs.

## Reproduce the synthetic checks

The [original](fixtures/sw-bracket.synthetic.json) and [turned](fixtures/sw-turned.synthetic.json) fixtures use the default bracket’s analytic dimensions. Both carry `kernel` = `synthetic`. Keep these records out of any measurement handoff.

```sh
./target/bw bracket --out-dir ./output/m1-bracket
step=./output/m1-bracket/bracket.step
./target/sw-observations "$step" docs/fixtures/sw-bracket.synthetic.json > target/bracket.synthetic.json &&
    ./target/bw oracle --step "$step" --replay target/bracket.synthetic.json
./target/sw-observations "$step" docs/fixtures/sw-turned.synthetic.json > target/turned.synthetic.json &&
    ./target/bw oracle --step "$step" --replay target/turned.synthetic.json
```

The first replay passes. The second intentionally exits 1. A quarter turn about +Z followed by a translation of `[10, -20, 30]` mm changes the bounds, rotation and translation while preserving volume. Removing `warnings` from the original fixture instead gives `INCOMPLETE` and exit 3. If the export bytes change, investigate the fixture revision before proceeding.
