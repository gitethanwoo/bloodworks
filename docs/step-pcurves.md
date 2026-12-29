# Replay an imported STEP face-curve check

Use `bw oracle --pcurves` to check a reader's **sampled** pcurves for one export.
The reader must measure the spatial edge and its lift from each incident face.
Blood can compare those observations offline. It cannot recover a kernel's rebuilt
pcurves from the exported bytes. [STEP replay](step-oracle.md) still checks geometry,
placements and interference separately.

## Run

Given a local export and its portable record, build and run from the workspace root.

```sh
blood build bw.main -o ./target/bw
./target/bw oracle --pcurves target/plate.step --replay target/plate.pcurves.json \
  --kernel OCCT --version 7.9.3.1 --json
```

Omit `--json` for a short summary. Both reader labels are required and compared
exactly. Keep the original import log and collector provenance. Matching a reader
label and the SHA-256 of the STEP bytes cannot authenticate a CAD run or detect
a fabricated observation. Give synthetic fixtures a distinct kernel name.

For the [OCCT face audit](step-face-audit.md), use the full per-file output of the
external `check-face-curves.py` collector. For example, its second record in the
combined audit corresponds to `sconce/step/plate.step`.

```sh
blood build bw.pcurve_record.main -o ./target/pcurve-record
./target/pcurve-record target/raw/check-002.json.gz > target/plate.pcurves.json
```

This optional adapter reads one plain or gzipped JSON document. It is specific to
the collector's OCCT 7.9.3.1 format and assigns `kernel` from that contract. It checks
the common intervals, distinct seam lifts, probe counts, nested grid maxima, peak
witness coordinates, tolerance comparison and supplied spatial bounds. It drops
paths, component names, diagnostics text and exception details. Check its exit
code before using stdout. The collector and CAD environment are external.
A table of failures alone cannot establish coverage.

## Read the result

| Exit | Result | Meaning |
| ---: | --- | --- |
| 0 | `PASSED` | Reader matched, no diagnostics, every use sampled and within its own edge tolerance. |
| 1 | `FAILED` | One or more equal-parameter distances exceeded tolerance, even if coverage is partial or the reader differs. |
| 1 | `STALE` | STEP digest differs. No measurements are attributed to the selected export. |
| 2 | Usage error | Missing, mixed or repeated flags. |
| 3 | `INCOMPLETE` | No confirmed excursion and missing record, gaps, diagnostics or reader mismatch. |
| 4 | Input error | Invalid evidence, unsupported STEP inventory or unreadable input. |

The `bw.step.pcurves.result.v1` report includes `source: "replay"`, STEP and record
digests when available, `reader_match`, `coverage`, `counts`, `excursions` and
`unavailable`. `worst` locates the highest distance-to-tolerance ratio, which can
differ from the largest distance in `max_distance_mm`. Addresses use the reader's
occurrence and traversal order, starting at one. They are local to that import.

Each excursion compares the reported peak of ‖C(t) − S(u(t), v(t))‖ strictly
against the edge tolerance. Optional `spatial_mm` bounds the largest distance to
the **whole edge** among probes over tolerance. A lower bound above tolerance
gives `OFF_CURVE`, an upper bound at or below gives `NEAR_CURVE`. A straddling
interval gives `UNRESOLVED`, missing bounds give `UNAVAILABLE`. None cancels
the equal-parameter failure. Samples say nothing conclusive about points between them.

## Supply portable observations

Use a single `bw.step.pcurves.v1` object. This fragment shows the first of 134 uses
in the plate example. A truncated record is rejected.

```json
{
  "schema": "bw.step.pcurves.v1", "kernel": "OCCT", "version": "7.9.3.1",
  "step_sha256": "c563843d6f1d268cbe44973bb85f8255b90c03d139ed0d056ace5f76b81e4827",
  "diagnostics": 0,
  "components": [{
    "component": 1, "bodies": 1, "shells": 1, "faces": 28, "wires": 39, "edges": 67,
    "uses": [{
      "face": 1, "wire": 1, "use": 1, "edge": 1,
      "outer": true, "seam": false, "orientation": "FORWARD",
      "sample": {
        "tolerance_mm": 1e-7, "distance_mm": 0.0, "parameter": 0.0,
        "grid_intervals": 1024, "extra_evaluations": 11
      }
    }]
  }]
}
```

- Hash the exact STEP bytes using lowercase hex. Count reader diagnostics even when import succeeds.
- Enumerate all occurrences, faces, wires per face and uses per wire consecutively.
  Each face has one outer wire. Assign a component-local index to each unique edge.
  A regular edge has two opposite uses (`FORWARD` and `REVERSED`) at the same tolerance.
  Keep both lifts when those uses share a face (`seam`).
- Follow the [sampling recipe](step-face-audit.md#verification-recipe). Give the peak
  in mm, its native parameter, the final grid size (1,024 or 4,096 intervals,
  endpoints included) and the number of extra evaluations (11 to 1,000,000).
  Include `"spatial_mm": [lower, upper]` inside `sample` only for an excursion.
- Replace `sample` with `"reason": "degenerated"` for a singleton pole. For other gaps use
  `missing`, `no_same_parameter`, `no_same_range`, `bad_tolerance`, `no_3d_curve`,
  `invalid_interval`, `parameter_mismatch`, `no_lift`, `inconsistent_lift`,
  `nonfinite_span` or `exception`. Never fill a missing sample with zero.
- Use regular files. The STEP limit is 64 MiB, portable JSON 16 MiB, raw collector
  JSON 24 MiB after decompression and gzip 8 MiB. At most 4,096 components and
  50,000 uses per file. Unknown, duplicate, null and nonfinite fields are rejected.

The source inventory check supports Bloodworks' flat millimetre AP214 exports
with one product per occurrence. It compares body, shell, face, wire, edge, use
and seam counts and the distributions of wires per face and uses per wire.
The writer's apex and tip markers account for reader-added poles. The reader
may reorder faces and edges. These checks cannot prove individual geometric
correspondence or distinguish swapped occurrences with identical inventories.

In the [365-file audit](step-face-audit.md), 318 records passed, 41 failed and six were incomplete. Across 121,384 tested uses, the replay matched 124,418,600 grid probes, 4,588,971 additional probes and all 863 sampled disagreements. The [new writer comparison](step-face-retest.md) uses different files.
The plate passed all 134 uses. The arm exceeded tolerance on 42 of 482 uses.
The lamp had ten measured uses and one pole. The wall sconce retained both
the arm failures and its own missing pole measurement.
