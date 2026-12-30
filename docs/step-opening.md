# STEP inspection

Use `bw inspect FILE.step --all --json` to get dimensions, true-face measurements when available, and a list of parts. Check `notes` and each part's `exact` field. A successful inspection can still flag overlaps or a measurement taken from facets.

```sh
bw inspect product.step --all --json
bw inspect product.step --part 'cover*' --faces --json
bw inspect product.step --all --json --no-cache
```

## What happens on a fresh open

Large STEP files are parsed in blocks. If any block ends inside a record, string or comment, the ordinary reader starts again from the data section. Independent shells and faces can run in parallel. The collector restores file order, including diagnostics.

The mesher rules out distant corners using the extent of each surface. It reuses unchanged edge checks and skips computing a surface normal when the full distance to a chord is already safely inside tolerance. The default facet tolerance remains 0.01 mm. Every solid still goes through the connectivity and intersection checks.

For an intact shell the importer can keep its edges for measurement. Both incident faces must agree with each shared edge. Full spline patches are checked across the combined knot intervals. Trims, repairs, poles, placements and other cases that cannot use the original boundary go through the existing measurement path. Parallel integration adds contributions in file order.

## Reopening

Inspection reads the file every time. It can reuse a report when the bytes, executable and measurement options match. Renaming a file keeps the measurements and updates the path in the answer. The cache leaves out the input path and STEP bytes. It contains part names, measurements and any notes, so use `--no-cache` to avoid storing that information. This option bypasses reads and writes.

- The default directory is `$XDG_CACHE_HOME/bloodworks-inspect`, falling back to `$HOME/.cache/bloodworks-inspect` when the first variable is empty or unset.
- Up to 4,096 report files of at most 64 KiB each can be kept. A slot collision replaces a record. The reader checks the full key and report digest before use.
- Small, simple files usually cost less to measure again. For files under 32 KiB, hints of curved surfaces, explicit tolerance, face listing or wall checks can still enable reuse.
- Missing, unreadable or damaged entries cause a fresh inspection. Reports with a facet-based measurement are never saved. The cache is disposable. Removing it leaves all projects and exports intact.
- Only `inspect` reads these reports. Commands such as `verify`, `pick` and `compare` read the original geometry.

## Measurements on 30 December 2026

Bloodworks used the release agent package built with Blood 0.0.25. SolidCraft used the [0.78.0 Apple silicon CLI](https://github.com/tangency-labs/solidcraft/releases/tag/v0.78.0). The same Mac ran both programs on the same STEP bytes, with 36 logical cores on an Apple M5 Ultra and macOS 27.2.

The table gives **median milliseconds** from process launch through receipt of JSON. BW is Bloodworks, SC is SolidCraft. SC in a file name identifies a SolidCraft export. The other files came from Bloodworks. The two analytic queens and the 1,408-face Form queen are separate inputs. The [measurement data](step-opening.csv) includes file hashes, fresh medians, 95th percentiles, and differences in area and volume.

| STEP file | Bodies | Prior BW | Fresh BW | Fresh SC | BW bypass | Reopen BW | Reopen SC |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SC Form queen | 1 | >420,000 | 99.17 | 1,079.3 | 94.47 | 7.65 | 186.3 |
| Wall sconce | 26 | 2,466.2 | 142.4 | 658.9 | 138.3 | 7.12 | 37.26 |
| Robot actuator | 100 | 3,009.1 | 232.9 | 2,778.2 | 217.7 | 23.82 | 1,203.5 |
| Queen | 1 | 146.8 | 21.49 | 122.2 | 17.69 | 6.15 | 29.04 |
| SC queen | 1 | 145.0 | 21.26 | 117.6 | 17.89 | 6.48 | 55.72 |
| Electronics enclosure | 24 | 59.63 | 17.55 | 223.1 | 13.77 | 6.58 | 35.56 |
| SC sensor case | 2 | 16.93 | 12.79 | 134.8 | 9.20 | 6.35 | 24.03 |
| Shim | 1 | 4.94 | 4.50 | 39.20 | 4.48 | 4.12 | 16.60 |
| SC shim | 1 | 4.84 | 4.08 | 35.88 | 4.13 | 3.96 | 15.46 |

### How to repeat the comparison

1. Run `bw inspect FILE.step --all --json` and `solidcraft-cli eval FILE.step`. Capture stdout and stderr. Time the full process from launch to exit. Exclude JSON decoding by the benchmark harness.
2. For each program and file, exclude one warmup and take ten timed samples. Alternate which program starts first and rotate the file order. For fresh opens give each process a new home, configuration, cache and temporary directory. Leave the operating system's file cache available.
3. For reopens use the same private directories across runs of each program. Start a new process each time. Bloodworks can reuse a measurement report. SolidCraft can reuse a converted import. In a separate series add `--no-cache` to Bloodworks to measure the full computation without cache overhead.
4. Require successful exits, closed bodies, matching body counts, no skipped bodies and true-face measurements. Compare total area and volume and retain warnings. Compare report bytes across the three Bloodworks series and against the earlier release for every file that it completed.

The prior column comes from the earlier comparison at `97b11c9`. That build timed out on the Form queen after 420 seconds. Its other eight reports matched byte for byte. Across these nine files the largest relative difference between programs was 0.00308 parts per million in volume and 0.00175 in area. Bloodworks retained the sensor case overlap warning. SolidCraft reported a seam repair on the analytic queen and an edge tolerance on the actuator.

### Wider check

The same fresh-open procedure covered every path in the [STEP validation list](step-validation.csv). These 40 paths span 697 bodies and 39 distinct files. Three files also occur in the comparison above, for 45 distinct inputs overall.

Bloodworks had the lower median and 95th percentile on all 40 paths. The smallest ratio of fresh medians was 1.21× on `samples/warped.step`, at 107.2 ms against 130.1 ms. All 40 Bloodworks reports matched their prior versions byte for byte. The maximum relative difference between programs was 0.01039 parts per million in total volume and 0.01618 in area.

These commands do different work and return different details. This comparison measures the time an agent waits for model measurements. It excludes desktop startup, viewport rendering, editing and time to first frame. The [independent STEP validation](step-validation.md) covers additional checks such as intersecting components.
