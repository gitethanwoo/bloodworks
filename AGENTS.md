# Bloodworks Agent Guide

This is a pure-Blood workspace (`workspace.blood`). Keep `PATH="$HOME/.blood/bin:$PATH"`.

## The Finish Gate (Must Exit 0 Before Work Is Done)

```sh
blood check && blood lint && blood test
```

For CLI or oracle changes, also run:

```sh
blood build bw.main -o ./target/bw
./target/bw bracket --out-dir ./output/m1-bracket
./target/bw oracle ./output/m1-bracket/report.json
```

Ask before you search the source, and check what you made:

```sh
./target/bw catalog "round an edge"                 # calls, materials, screws, bearings, inserts, rules
./target/bw verify part.step --process fdm --json   # CLEAN, or every fault and what would mend it
./target/bw pick part.step 25,15,2.5                # what is at a point
./target/bw compare before.step after.step          # what changed
```

`verify` does not check strength. After changing public signatures or comments in `pkg/`, run `./target/bw index` and commit `app/bw/index/`; a test fails until you do.

## Architecture & Scaling Laws (Learned from `anomalyco/bloodshot`)

1. **Strict package DAG (never import upward):**
   `bw.solid` → `bw.step` → `{ bw.blend, bw.shell, bw.parts, bw.mass, bw.reuse, bw.io, bw, sconce }`
   `{ bw.math, bw.solid }` → `{ bw.dfm, bw.tet }`, `bw.solid` → `bw.kin`, `{ bw.math, bw.solid, bw.tet }` → `bw.fea`
   `{ bw.dfm, bw.fea, bw.io }` → `bw` (CLI & oracle)
   New parts go in `app/` and use `bw.solid`.
   Verify with `blood map --deps`.
2. **Pure kernel packages (`caps: []`):**
   `bw.math`, `bw.solid`, `bw.step`, `bw.blend`, `bw.shell`, `bw.parts`, `bw.mass`, `bw.reuse`, `bw.tet`, `bw.kin`, `bw.dfm`, `bw.fea`, and `bw.io` declare `caps: []` — statically proven zero disk, network, clock, or process I/O. Only the programs in `app/` declare host capabilities (`.Fs`, `.Env`, `.Stdio`, `.Process`, `.Scheduler`).
3. **Hard size caps for agent context hygiene:**
   - **≤ 750 lines** per `.blood` file outside tests (≤ 800 total). Split by capability into a sibling file in the same package.
   - **≤ 25 non-test `.blood` files** per folder; **max folder depth 3**.
   - Never add `util/`, `misc/`, `helpers/`, or `common/` folders.
4. **Strict lexicon & lint (`blood-lint.json`):**
   `{"lexicon": true, "allow": []}` — 0 warnings and 0 advice. Follow [GLOSSARY.md](GLOSSARY.md) ("one concept, one word", closed suffixes, no sentinels, zero `pub` items in `*_tests.blood`).
5. **Pure Blood, zero Python:**
   All engine code, DFM analyzers, exporters, CLI tools, and differential oracle runners are written in Blood. Do not add `.py` scripts.
6. **Objective mathematical & differential oracles:**
   - Predicates: Shewchuk perturbation tests around `1e-12`..`1e-15`.
   - Geometry: Euler-Poincaré (`χ = V - E + F`), closed-manifold edge pairing, exact analytical mass properties, exact `f64` BVH signed clearance.
   - FEA: Roark's & NAFEMS closed-form benchmarks.
   - Interop: `bw oracle` independently validates STEP AP214 topology, binary STL, 3MF ZIP/CRC-32 integrity, Roark's FEA, and (with `--live`) SolidWorks/Parasolid via `../astra-solidworks/code-mode/mcp`.
7. **Live parameter sweeps without recompiling:**
   Expose typed parameters via `--params --json` and `--set KEY=VALUE` so agents can sweep dimensions, loads, and materials in milliseconds against one compiled binary.
