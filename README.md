# Bloodworks

**An agent-native 3D CAD, mechanical verification, and physics engine written 100% in Blood.**

SolidWorks and traditional desktop CAD were built around a single human clicking faces inside a heavy GUI runtime. **Bloodworks** flips the paradigm: 3D parts, assemblies, tolerances, DFM rules, and structural load cases are **code**, compiled headlessly in milliseconds by pure, deterministic kernels, verified continuously against mathematical oracles and differential SolidWorks/Parasolid checks.

## Workspace Layout (Strict Compile-Time DAG)

`bw.math` → `bw.geom` → `{ bw.dfm, bw.fea, bw.io }` → `bw` (CLI & Pure-Blood Oracle)

`bw.solid` → `bw.step` → `sconce` (parts are Blood programs that call the engine)

| Package | Path | Capabilities | Role |
| --- | --- | --- | --- |
| `bw.math` | `pkg/math` | `caps: []` | Layer 0: `Vec2`/`Vec3`/`Mat3`/`Aabb`, Shewchuk adaptive exact predicates (`orient2d`, `orient3d`), dense & SPD CG linear solvers |
| `bw.geom` | `pkg/geom` | `caps: []` | Layers 1–4: Semantic B-rep solids, Euler-Poincaré & manifold validation, exact divergence-theorem mass properties, flat-array `f64` `TriBvh` signed clearance & interference |
| `bw.solid` | `pkg/solid` | `caps: []` | Solids that remember their true surfaces: `shape/` builds them, `cut/` joins, cuts and intersects them, `check/` measures walls, clearance, passages, insertion and sections, `draw/` renders them |
| `bw.step` | `pkg/step` | `caps: []` | Turns the facets of a `bw.solid` solid back into true faces and curves, and writes parts and coloured assemblies as STEP AP214 |
| `bw.dfm` | `pkg/dfm` | `caps: []` | Layer 5: Pure-Blood 3D-print printability audit (bed seating, contact area, 45° overhang fraction, min feature checks) |
| `bw.fea` | `pkg/fea` | `caps: []` | Layer 6: Prefab material library (PLA, PETG-CF, PA12, 6061-T6, 7075-T6, 304SS, Ti-6Al-4V) & multi-element Euler-Bernoulli FEM verified vs. Roark's beam theory |
| `bw.io` | `pkg/io` | `caps: []` | Layer 7: ISO-10303-21 STEP AP214 writer & Parasolid manifold auditor, binary/ASCII STL writer & decoder, 3MF 1.2.3 OPC/ZIP writer & IEEE CRC-32 auditor |
| `sconce` | `app/sconce` | `.Fs`, `.Env`, `.Stdio`, `.Scheduler` | A brass wall sconce of 26 parts with its acceptance checks, drawings, and STL and STEP files |
| `bw` | `app/bw` | `.Fs`, `.Env`, `.Stdio`, `.Process` | Native CLI with `--params --json`, live `--set KEY=VALUE` sweeps without recompiling, and `bw oracle` (including `--live` SolidWorks/Parasolid differential verification) |

## Quickstart

```sh
export PATH="$HOME/.blood/bin:$PATH"

# Finish gate: typecheck, strict lexicon lint (0 findings), and full test suite
blood check && blood lint && blood test

# Build native CLI binary
blood build bw.main -o ./target/bw

# Inspect live-tunable typed parameters as JSON
./target/bw bracket --params --json

# Sweep dimensions/material/load without recompiling (emits STEP, STL, 3MF, report.json)
./target/bw bracket --set width_mm=65 --set thickness_mm=10 --set material=al6061_t6 --out-dir ./output/m1-bracket

# Run pure-Blood differential verification oracle (add --live to cross-check SOLIDWORKS VM)
./target/bw oracle ./output/m1-bracket/report.json
```

Build the sconce, check it and draw it:

```sh
blood build sconce.main -o ./target/sconce
./target/sconce ./output/sconce   # exit 0 passed, 3 differs from its drawings only, 1 fault
```

See [PLAN.md](PLAN.md), [ARCHITECTURE.md](ARCHITECTURE.md), [GLOSSARY.md](GLOSSARY.md), and [AGENTS.md](AGENTS.md).
