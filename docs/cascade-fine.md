# A finer Cartesian field at fixed stations

Use `--fine` for one expensive [cascade field](cascade-field.md) at 768 or 1024 cells per pitch. Allow hours for a full run. To extend the 256-probe series, keep the physical stations and averaging window fixed. The comparison below uses the [saved 512-cell report](cascade-field.md#hold-the-physical-probes-fixed).

```sh
blood build bw.main --release -o ./target/bw
./target/bw cascade --fine --field --json --set grid=768 --set probes=256 --set pitches=16 > target/cart-768-p256.json
./target/bw fitted --compare target/cart-512-p256.json target/cart-768-p256.json --json
```

For 1024 cells, change both the grid and the output filename. At 256 probes the pressure offset stays at 1.030835 mm, six cells at 768 and eight at 1024. A successful comparison means the reports are compatible. Inspect the differences and apply the [numerical checks](cascade.md#when-to-trust-the-numerics) separately. A single run cannot establish convergence.

## Bounds

`--fine` requires `--field --json`, an explicit 16–512 probes per pitch and an even 2–16 passages. It excludes `--params`, `--panels` and `--study`. In Blood call `bw.flow.solve_fine_cascade` with `field = true` and an explicit `probes` count. Ordinary calls and studies retain their 512-cell ceiling. Both paths use the same stepping, projection, two-million-step limit and report format. The comparison reader accepts the two extra grid sizes under the same probe and passage bounds. The existing finite-thickness requirement excludes `wall=sheet` from comparisons.

## Cost and wall resolution

| Cells per pitch N | Pressure cells | Main arrays | Skin + base panels | Independent constraints |
| ---: | ---: | ---: | ---: | ---: |
| 512 | 524,288 | 56 MiB | 407 + 1 | 407 |
| 768 | 1,179,648 | 126 MiB | 611 + 2 | 612 |
| 1024 | 2,097,152 | 224 MiB | 814 + 2 | 815 |

The arrays use 112 bytes per pressure cell for four neighbour indices, inverse eigenvalue, mask, three velocity fields and pressure scratch. Allow additional memory for transforms, temporaries and the dense wall factor (8 bytes per matrix entry). The default contour uses 1.25-cell spacing. The last flux follows from the others, so [splitting the blunt base](cascade-method.md#the-blunt-trailing-edge) changes the constraints. Only N = 1024 raises the panel cap from 800 to 1024.

Each projection costs O(N² log N). Startup needs one projection per constraint and a dense factorization. Each stage uses two projections. With comparable peak velocities and an advection-limited step, doubling N roughly doubles the step count and quadruples the cells per stage. Diffusion or larger local speeds can require smaller steps.

## Matched results

The [run inventory](cascade-fine-inputs.csv) covers both Cartesian
and fitted comparisons. For the Cartesian baseline below, use the same
256 surface and traverse stations, fixed 1.030835 mm offset, CFL 0.35
and passages 9–16. Early and late each span four of those passages.
The last column measures RMS normal slip between neighbouring markers
in m/s. It differs from the constrained value at a marker.

| N | Steps | CL | CD | Early CD | Late CD | Between markers |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 256 | 25453 | 1.126360 | 0.033709 | 0.033516 | 0.033902 | 0.2352 |
| 384 | 40370 | 1.197369 | 0.021685 | 0.021678 | 0.021692 | 0.2136 |
| 512 | 55524 | 1.244247 | 0.016477 | 0.016722 | 0.016232 | 0.2249 |
| 768 | 87864 | 1.316441 | 0.013534 | 0.013625 | 0.013443 | 0.0966 |

At N768 the baseline took 12,124 seconds on the comparison machine.
It used 178 MiB of peak resident memory. The earlier 512-cell baseline
took 3,237 seconds on repeat. These are elapsed times alongside other
work. They do not measure isolated throughput.

| Pair | ΔCL | ΔCD | Cp RMS | Wake pitch RMS (m/s) | Wake axial RMS (m/s) | Wake pressure RMS (Pa) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 384 → 768 | 9.04% | 60.22% | 0.08776 | 1.779 | 0.797 | 22.99 |
| 512 → 768 | 5.48% | 21.74% | 0.04765 | 1.047 | 0.464 | 12.41 |
| H128 viscous → 768 | 14.31% | 287.21% | 0.16422 | 1.912 | 0.785 | 42.99 |
| H128 slip → 768 | 4.00% | 11.45% | 0.04457 | 1.225 | 0.540 | 10.45 |

Force differences are absolute values divided by the second result.
The viscous and Laplacian-slip rows compare two different wall models
against the same Cartesian baseline. Neither supplies an experimental
reference. The [complete differences](cascade-fine-differences.csv)
also list upstream and peak pressure differences.

The 512 to 768 comparison uses a factor of 1.5. The [six-run test](cascade-replay.md#six-runs-per-resolution)
uses a factor of two and checks both coarse-to-medium and medium-to-fine
changes. Replacing 384 with 512 would make the 768 drag change look
smaller (21.74% versus 60.22%). Both exceed 5%. Keep the gate unchanged.
