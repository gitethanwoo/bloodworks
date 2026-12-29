# Reopening the exported STEP files

**All 40 paths imported.** Open CASCADE found 697 solid bodies, zero faulty faces and no transfer warnings. The stricter [Bloodworks replay](step-oracle.md) returned **29 passes and 11 failures**, with complete evidence on every path. A part can import cleanly and still intersect another part in an assembly.

The [measurements](step-validation.csv) identify each STEP by SHA-256. The set covers desktop parts and assemblies, the turntable at 0° and 90°, two sconce plate sizes, three enclosure variants plus a constrained alternative, three actuator builds, the desk fan and [trimmed NURBS samples](freeform-exchange.md). The first 21 paths repeat the earlier comparison. The second row below includes those paths. Counts include repeated components across exports.

| Set | Paths | Distinct files by content | Bodies | Faces | Passed | Incomplete | Failed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original scope, regenerated | 21 | 21 | 343 | 7,236 | 14 | 0 | 7 |
| Extended scope | 40 | 39 | 697 | 15,182 | 29 | 0 | 11 |

Both passes through the warped triangle produced identical STEP bytes. The test used two independent STEP imports and measurement files. Each path has its own row. The 16 assemblies accounted for 673 placed occurrences. No occurrence, body count or pose discrepancy was found. The maximum relative volume difference was **2.635 × 10⁻⁵** on the sconce glass, below 10⁻⁴. The largest in-limit discrepancy in axis-aligned bounds was **0.009136 mm** against 0.01 mm.

## Why eleven files failed

- **Nine assemblies contain positive-volume intersections.** Open CASCADE detected all 171 declared pairs, with no extra or missing pair. The [depth comparison](fit-evidence.md) found 123 two-sided measurements within their intervals and 48 within upper-only limits. Every intersection remains a failure. This includes tapped holes modeled at drilling diameter, insert envelopes before melting, press fits and undeformed cable squeeze. A nominal match leaves real engagement, pressure, deformation, retention and assembly access open.
- **Two paths have an incorrect extent from the default box measurement.** For the [warped triangle](freeform-exchange.md#independent-checks), the box reaches Z = 7.0000001 mm on the untrimmed support. Measuring the distances to six exterior planes on the same imported shape gives maximum Z = 5.8 mm, the analytic maximum over the trim. Both separate support-plane replays pass. The primary results still record the disagreement.

| Assembly | Matched overlaps | Extent of review |
| --- | ---: | --- |
| [Actuator](actuator-fit.md), 8/12, [8/11](actuator-search.md) and 6/11 mm | 35 each | 8 press fits, 9 screws and 18 inserts per design. The three second-stage pins gain 1 mm engagement at 11 mm. The front inner ring still overhangs its hub by 0.5 mm. |
| Planetary stage | 18 | 12 bearing interfaces and 6 inserts |
| Four enclosure configurations | 10 each | 8 fastener interfaces and 2 cable contacts per enclosure |
| [Desk fan](fan-handoff.md) | 8 | 3 M2 and 5 M3 inserts, nominal radial depths of 0.20 and 0.30 mm |

## Closing the fan stand

Splitting the neck at an existing knot into [two bicubic panels](step-panels.md) removed the final periodicity warning on both the [stand](fan-stand-volume.md) and the assembled fan. Open CASCADE counted 40 faces on the stand, up from 39. Bounds stayed fixed and the measured volume decreased by 0.0000348 mm³. The stand now passes. The fan retains its eight interference failures, with the same measured intersections as before.

The [single cut](step-patch-seam.md) had left the shared end rows on a closed surface. Earlier drum and stand cuts reduced the assembly warning count from six to one. At revision `d6ec832`, the new [seams on fitted slots](step-slot-seams.md) and rim cuts reduced the assembly count from 18 to six. The common volume at the second stud insert previously had a transverse centroid discrepancy of 0.00230 mm with adaptive Gauss integration. After the new cuts, both the adaptive Gauss and Gauss–Kronrod centroids differ from their analytic values by less than 10⁻⁸ mm at all eight inserts. The interference verdict is unchanged.

## Coverage beyond the main request

The [additional inventory](step-extended.csv) records every remaining STEP path in the same review set, including repeated part exports from drawings and the three [elliptical trim examples](ellipse-trim.md). We measured the 179 [contact cases](step-contacts.md) separately against their own reference volumes.

| Request | Paths | Distinct SHA-256 values | Solids | Faces | Passed | Incomplete | Failed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Additional | 325 | 203 | 347 | 9,175 | 325 | 0 | 0 |
| Both together | 365 | 232 | 1,044 | 24,357 | 354 | 0 | 11 |

Each path contributes once to the solid and face counts. Ten byte sequences are shared across requests. The additional request contains 324 single parts and one 23-component assembly. The assembly has no positive-volume intersections. Single-part checks skip component interference. There were no faulty faces, transfer warnings, missing measurements or stale input hashes. Neither reader received the other reader's volume results as input.

### A separate check on the same files

The [edge-to-face audit](step-face-audit.md) found trim discrepancies on 41 of these paths. It tests local geometry that the original import, volume and interference checks can miss. Keep both results. The CSV hashes identify the archived files, including exports that predate the [ellipse fix](cylinder-uv.md). Re-exported files need new measurements if the digest changes.

## Reproduce and interpret the measurements

1. The core products and samples came from `a341954`. The [actuator searches](actuator-search.md) at `1571040` produced the same exported geometry as the support correction at `24b74ea`. Fan generation and replay used `dc2eeeb`. The per-file digests take precedence over matching filenames. The [179 contact fixtures](step-contacts.md#rerun-with-explicit-sphere-bounds) form a separate stress test.
2. Read each file in millimetres with Open CASCADE 7.9.3.1 via the XCAF STEP reader. Retain both read and transfer diagnostics. Resolve each placed shape in the single product root. Reject unsupported nested assemblies. Count unique solids, shells and faces within each occurrence. Check the shape and each face with `BRepCheck_Analyzer`.
3. Compute bounds with `BRepBndLib.AddOptimal` without triangulation or shape tolerance expansion. Use `BRepGProp.VolumeProperties` with closed shells and 10⁻⁹ requested precision. Compare against Bloodworks' reread of the same bytes. The placement transform is relative to the exported world frame. The assemblies here have placed geometry and identity occurrence transforms.
4. Test all 20,773 unordered occurrence pairs in the 40-path request. Disjoint or merely touching axis-aligned boxes cannot have positive shared volume. For the 1,867 remaining candidates compute the exact common shape, check validity and measure solids. No unresolved boolean operation was counted as clear. Recut the declared pairs to measure radii, offsets and axial extents separately.
5. With the original directory structure, a request and its measurements, run the following commands. The main request and single actuator replay return exit 1. The additional request returns zero. An import error, missing evidence and a real overlap need different follow-up.

```sh
blood build bw.main --release -o target/bw
target/bw oracle --batch check review/request.json --suffix .measured.json --with-fits
target/bw oracle --batch check review/additional-request.json --suffix .measured.json
target/bw oracle --step review/actuator/actuator.step \
  --replay review/actuator/actuator.measured.json --fits review/actuator/actuator.fits.json
```

The CSV is a compact record. Replaying requires the actual STEP exports, the JSON measurements and, for depth assessment, the declarations. A different CAD reader needs its own measurements. No SOLIDWORKS import or hardware measurements are included in this comparison.
