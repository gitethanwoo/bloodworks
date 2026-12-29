# Replay an independent STEP import

Use `bw oracle --step` to check the bytes a second CAD kernel opened. The command reads a STEP file and emits JSON. It never starts CAD, transfers a file or changes a document.

```sh
./target/bw oracle --step target/assembly.step > target/reference.json
./target/bw oracle --step target/assembly.step --replay target/measurements.json
./target/bw oracle target/bracket/report.json --replay target/measurements.json
```

The first command exits **3** by design. It records the reference and marks external checks `SKIPPED`. With a report and `--replay`, the input is `artifacts.step` resolved from the working directory. This runs the STEP comparison alone.

**SOLIDWORKS availability.** The documented Astra bridge builds and measures worker-created parts. It has no documented operation to transfer a STEP file into SOLIDWORKS, run Import Diagnostics or inspect an imported assembly. `--step FILE --live` therefore reports `UNAVAILABLE` and exits 3. The older `bw oracle REPORT.json` checks the bracket's STEP topology, STL, 3MF and beam formulas. Adding `--live` to that older command **creates a new SOLIDWORKS bracket** and checks its body count and size. Its JSON labels the reconstruction and marks STEP import `SKIPPED`.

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
