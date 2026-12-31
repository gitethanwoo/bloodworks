# Bloodworks Agent Guide

**Write original CAD models in Blood.** Bloodworks has no Python module. Skip Python and CadQuery setup. Use `bw project describe blood` for the entry point, write `DIR/design.blood`, then run `bw project run DIR`.

For a **design job**, run `scripts/setup-agent.sh` from the checkout and follow its returned [skill](skills/bloodworks/SKILL.md) with the returned `binary`. With permission to download the pinned compiler, use `--fetch-blood`. Work in the person's project folder. Give them the current review, limitations and checked files. See [agent projects](docs/agent-projects.md).

The rest of this file applies when changing the repository itself.

A pure Blood workspace. Limits on size, layout, privacy and slow code are checks, not advice: they run after each edit and each commit, and say what to do.

## Before work is done

`scripts/gate.sh` must exit 0. While working, run only what you changed: `blood check` and `blood test --release -k WORD`.

For CLI or oracle changes, also run:

```sh
blood build bw.main -o ./target/bw
./target/bw bracket --out-dir ./output/m1-bracket
./target/bw oracle ./output/m1-bracket/report.json
```

## Ask the engine before you search the source

```sh
./target/bw catalog "round an edge"                 # calls, materials, screws, bearings, inserts, rules
./target/bw catalog --batch Solid.cut Solid.inspect Design.part  # signatures, options and result fields together
./target/bw verify part.step --process fdm --json   # geometry and manufacturing checks
./target/bw pick part.step 25,15,2.5                # what is at a point
./target/bw compare before.step after.step          # what changed
blood run library.main --release -- find m4 cap 12  # the parts library: the Blood that makes each part; also get, add, set, delete
blood run view.main --release -- sconce.show        # the design in the browser, new at every save
scripts/build-view-sidebar.sh PATH_TO_BLOOD        # the parts tree of the viewer; needs a checkout of Blood v0.0.25
scripts/get-view-room.sh                            # the furniture of the photograph's room, 177 MB; without it the room is plain
./target/bw looked --last 20                       # what the user just pointed at in the viewer, and target/view/looked.jpg: 24 frames with their times
ls target/view/now.*                                # the viewer's screen as it is now, always there: a picture, and what is picked, hidden and pointed at
ls -t target/view/marks-*                           # what the user drew on it: a picture, and the parts and places in mm
```

## Where to look

- Choose the simplest construction that preserves design intent. Use sketches and primitives for mechanical features, sweeps for a section along a path, and [NURBS](docs/freeform.md) for freeform surfaces. Run `./target/bw catalog "loft profiles"` or `./target/bw catalog "edge continuity"`. Sew closed surfaces before booleans and check the STEP round trip.
- To make a part as light as its loads allow, [grow its shape](docs/grow.md) instead of drawing it; `app/shelf` does so for a printed bracket and for a laser-cut, folded one.
- For heat, thermal stress or vibration, see [the reference cases](docs/heat.md) and run `./target/bw fea-test`. Check support assumptions and mesh convergence for the part itself.
- [STEP load cases](docs/load-cases.md) use named faces. Pass the same material, supports, loads and mesh to `verify` and `pick`. Without loads neither solves for stress.
- For [independent STEP comparisons](docs/step-oracle.md), use `oracle --step` or `oracle --batch` on the actual export. The bracket oracle's `--live` mode builds a second bracket in SOLIDWORKS. Report skipped and incomplete checks separately.
- Discover [editable parameters](docs/parameters.md) with `--params`. Record edits with the verification bundle. Check [print requirements](docs/print-intent.md) and [supplier evidence](docs/suppliers.md) before recommending a build.

- Which package may use which, and where a new part goes: [ARCHITECTURE.md](ARCHITECTURE.md), `blood map --deps`.
- Words for names: [GLOSSARY.md](GLOSSARY.md). What comes next: [PLAN.md](PLAN.md).
- Something is slow: profile it before you change it (`blood profile`), and pin the fix with a `work limit` test.
- Something is wrong: test against a closed formula or an independent computation, and never widen a tolerance to pass.
