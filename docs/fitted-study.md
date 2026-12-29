# Check four saved fitted-cascade runs

Use `bw fitted --study` to decide whether the **reported numerical checks**
pass. It reads four [fitted reports](cascade-reference.md#reproduce-the-comparison)
without running a simulation. Use `--compare` to inspect differences between
two compatible reports. Large differences can still give exit 0 in that mode.

```sh
./target/bw fitted --study target/fit-16.json target/fit-32.json target/fit-64.json target/fit-64-half.json
./target/bw fitted --study target/fit-16.json target/fit-32.json target/fit-64.json target/fit-64-half.json --json
```

Supply the original `bw fitted --json` reports in this order.

| File | Panels per skin | Target CFL |
| --- | ---: | ---: |
| Coarse | H | C |
| Middle | 2H | C |
| Fine | 4H | C |
| Half CFL | 4H | C/2 |

H can be 16 or 32. Hold the wall condition, transport, upwind fraction,
inlet velocities, passage count and probe count fixed. The last report
must use the same fine mesh. The solver chooses each step using its
initial-stage CFL. Later stages can raise the recorded peak above C.
The command checks the **requested** half CFL. It does not require the
same ratio between peak CFLs or step counts.

The reader checks the 189 mm CAD section, pressure locations, station
coordinates, pressure gauge, momentum deficit integrals, duration and
sampling window. It also checks the fitted mesh counts, wall closure,
integrated traction and any station balance record. Cartesian reports,
reordered meshes and incompatible runs are rejected. Keep the raw files
and the solver revision. Reports alone cannot establish their provenance.

## Interpret the result

Exit 0 means all assessed checks passed. Exit 1 means at least one failed.
Exit 2 indicates an invalid command. Exit 4 indicates an unreadable,
inconsistent or incompatible report. The text output lists failed checks.
In JSON, inspect `passed`, each entry of `checks`, and `limits`. The
`coarse_to_middle`, `middle_to_fine` and `fine_to_half` objects preserve
the signed comparisons and the pressure and wake statistics.

The study uses the [cascade limits](cascade.md#when-to-trust-the-numerics).
Relative changes are fractions, so 0.02 means 2%.

| Check | Acceptance |
| --- | --- |
| Warm-up | First half spans at least one bulk axial transit |
| Mesh | Middle to fine changes ≤ 2% CL and 5% CD. Neither absolute increment may exceed its coarse-to-middle value |
| Half CFL | ≤ 1% change for each coefficient |
| Drift | Early to late changes ≤ 2% CL and 5% CD |
| Drag | Positive mean CD |
| Wall | Quarter-point RMS normal speed ≤ 2% of inlet speed. Constrained midpoint speed ≤ 10⁻⁹ of inlet speed |
| Continuity | Maximum divergence times the longest edge divided by inlet speed ≤ 10⁻⁹. Relative discharge error ≤ 10⁻⁹ |
| Momentum | Discrete momentum residual ≤ 10⁻⁹ N/m in the mean, early and late windows |
| Energy | Both saved and recomputed absolute imbalance ≤ 10⁻⁸ of summed absolute work |

Mesh and half-CFL changes divide by the absolute fine baseline. Drift
divides by the absolute late value. As in `bw cascade`, denominators have
a floor of 10⁻¹². Both fine runs must pass the drift, drag, wall and
conservation checks. No-slip uses final peak midpoint speed.
[Laplacian slip](cascade-slip.md) uses peak midpoint **normal** speed
over the sampled steps and permits tangential motion.

The momentum limit comes from the [fitted regression](../pkg/flow/reference/fitted_tests.blood).
The energy denominator sums absolute drive, reset, time, upwind and
viscous terms. Storage enters the balance separately. When present,
`result.control` adds the mean discharge error at both stations and the
peak stage error to the discharge checks. Older files lack that record.
`cases[].station_balance` records its availability and `limits` identifies
missing fine-run checks. Global discharge remains mandatory.

## Example at design speed

The archived [no-slip](cascade-reference.md#matched-16-passage-runs)
and [slip](cascade-slip.md#design-speed-sensitivity) cases use 16 passages,
256 probes, trace transport, full upwinding and CFL 0.5 and 0.25. The
[108 recorded checks](cascade-fitted-checks.csv) use new reports with
`result.control`. Removing that field from the no-slip results reproduced
the archived numerical results exactly.

| Wall | Panels per skin | Mesh CL / CD | Half-CFL CL / CD | Fine drift CL / CD | Exit |
| --- | --- | ---: | ---: | ---: | ---: |
| No-slip | 16 → 32 → 64 | 21.14% / 14.14% | 0.32% / 9.75% | 12.22% / 7.64% | 1 |
| No-slip | 32 → 64 → 128 | 9.18% / 146.73% | 0.34% / 7.27% | 0.79% / 0.48% | 1 |
| Laplacian slip | 16 → 32 → 64 | 33.82% / 136.63% | 0.0000052% / 0.0000032% | 0.0032% / 0.0152% | 1 |
| Laplacian slip | 32 → 64 → 128 | 5.45% / 70.80% | 0.0000021% / 0.0000019% | 0.0021% / 0.0196% | 1 |

Both no-slip H128 runs pass the drift checks. The absolute drag
increment still grows from 0.01828 to 0.07690, and quarter-point normal
speeds exceed 3% of inlet speed at both CFL settings.

At H64 slip the lift increment grows. The quarter-point normal speed reaches
2.00013% of inlet speed at both CFL settings. The check uses the unrounded
values and fails. At H128 slip the same measure falls to 1.489% and the
increments shrink. **Only the two mesh change tests still fail, out of 27.**
At the same H128 resolution no-slip passes 21 of 27. The [pressure and
startup controls](fitted-drag.md) help distinguish those failures.

These four runs do not test grid placement or independent wall spacing.
Pressure and wake differences, the traction–reaction discrepancy and the
station momentum remainder have no prescribed pass threshold. A passing
study would still require independent physical validation.
