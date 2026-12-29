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
