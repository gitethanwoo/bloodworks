# Reopening the exported STEP files

**All 39 paths imported.** Open CASCADE found 597 solid bodies and zero faulty faces. The stricter [Bloodworks replay](step-oracle.md) returned **28 passes, 10 failures and one incomplete result**. A part can import cleanly and still intersect another part in an assembly.

The [measurements](step-validation.csv) identify each STEP by SHA-256. The set covers desktop parts and assemblies, the turntable at 0° and 90°, two sconce plate sizes, three enclosure variants plus a constrained alternative, both actuator widths, the desk fan and [trimmed NURBS samples](freeform-exchange.md). The first 21 paths repeat the earlier comparison. The second row below includes those paths. Counts include repeated components across exports.

| Set | Paths | Distinct files by content | Bodies | Faces | Passed | Incomplete | Failed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original scope, regenerated | 21 | 21 | 343 | 7,236 | 14 | 0 | 7 |
| Extended scope | 39 | 38 | 597 | 12,216 | 28 | 1 | 10 |

Both passes through the warped triangle produced identical STEP bytes. The test used two independent STEP imports and measurement files. Each path has its own row. The 15 assemblies accounted for 573 placed occurrences. No occurrence, body count or pose discrepancy was found. The maximum relative volume difference was **2.635 × 10⁻⁵** on the sconce glass, below 10⁻⁴. The largest in-limit discrepancy in axis-aligned bounds was **0.009136 mm** against 0.01 mm.

## Why ten files failed

- **Eight assemblies contain positive-volume intersections.** Open CASCADE detected all 136 declared pairs, with no extra or missing pair. The [depth comparison](fit-evidence.md) found 88 two-sided measurements within their intervals and 48 within upper-only limits. Every intersection remains a failure. This includes tapped holes modeled at drilling diameter, insert envelopes before melting, press fits and undeformed cable squeeze. A nominal match leaves real engagement, pressure, deformation, retention and assembly access open.
- **Two paths have an incorrect extent from the default box measurement.** For the [warped triangle](freeform-exchange.md#independent-checks), the box reaches Z = 7.0000001 mm on the untrimmed support. Measuring the distances to six exterior planes on the same imported shape gives maximum Z = 5.8 mm, the analytic maximum over the trim. Both separate support-plane replays pass. The primary results still record the disagreement.

| Assembly | Matched overlaps | Extent of review |
| --- | ---: | --- |
| [Actuator](actuator-fit.md), 12 mm and [11.5 mm](actuator-search.md) | 35 each | 8 press fits, 9 screws and 18 inserts per design. The three second-stage pins gain 0.5 mm engagement at 11.5 mm. The front inner ring still overhangs its hub by 0.5 mm. |
| Planetary stage | 18 | 12 bearing interfaces and 6 inserts |
| Four enclosure configurations | 10 each | 8 fastener interfaces and 2 cable contacts per enclosure |
| [Desk fan](fan-handoff.md) | 8 | 3 M2 and 5 M3 inserts, nominal radial depths of 0.20 and 0.30 mm |

The [stand](fan-stand-volume.md) is incomplete because it received ten transfer warnings even though the shape and volume passed. The assembled fan also received eighteen warnings, including those for the stand. The two lead exports had none. The second stud insert's transverse centroid in the common solid differed from its analytic value by 0.00230 mm under adaptive Gauss integration. The repeat with Gauss–Kronrod agreed within 10⁻⁸ mm. Centroid precision is a separate diagnostic and did not change the interference decision.

## Reproduce and interpret the measurements

1. The core products and samples came from `a341954`. The [actuator search](actuator-search.md) used the same actuator binary. The fan geometry includes `89c345d`. The independent replay used `1440330`. The per-file digests take precedence over matching filenames. The [179 contact fixtures](step-contacts.md#rerun-with-explicit-sphere-bounds) form a separate stress test.
2. Read each file in millimetres with Open CASCADE 7.9.3.1 via the XCAF STEP reader. Retain both read and transfer diagnostics. Resolve each placed shape in the single product root. Reject unsupported nested assemblies. Count unique solids, shells and faces within each occurrence. Check the shape and each face with `BRepCheck_Analyzer`.
3. Compute bounds with `BRepBndLib.AddOptimal` without triangulation or shape tolerance expansion. Use `BRepGProp.VolumeProperties` with closed shells and 10⁻⁹ requested precision. Compare against Bloodworks' reread of the same bytes. The placement transform is relative to the exported world frame. The assemblies here have placed geometry and identity occurrence transforms.
4. Test all 15,823 unordered occurrence pairs across assemblies. Disjoint or merely touching axis-aligned boxes cannot have positive shared volume. For the 1,550 remaining candidates compute the exact common shape, check validity and measure solids. No unresolved boolean operation was counted as clear. Recut the declared pairs to measure radii, offsets and axial extents separately.
5. With the original directory structure, a request and its measurements, run the following commands. Both of these examples return exit 1 for the reviewed records. An import error, missing evidence and a real overlap need different follow-up.

```sh
blood build bw.main --release -o target/bw
target/bw oracle --batch check review/request.json --suffix .measured.json --with-fits
target/bw oracle --step review/actuator/actuator.step \
  --replay review/actuator/actuator.measured.json --fits review/actuator/actuator.fits.json
```

The CSV is a compact record. Replaying requires the actual STEP exports, the JSON measurements and, for depth assessment, the declarations. A different CAD reader needs its own measurements. No SOLIDWORKS import or hardware measurements are included in this comparison.
