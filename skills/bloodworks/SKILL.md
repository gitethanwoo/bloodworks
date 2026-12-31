---
name: bloodworks
description: Create and revise local Bloodworks CAD projects from a brief, photos or measurements. Model original parts and assemblies in Blood. Present interactive 3D reviews, investigate fit failures and hand off checked STEP or print files.
---

# Bloodworks

**Write original CAD models in Blood.** Bloodworks has no Python module. Skip Python and CadQuery setup. Respect the person's software permissions even when packages are available in a local cache.

Run `bin/bw` beside this skill by absolute path, from the user's workspace. In a source checkout, if the binary is missing, run `scripts/setup-agent.sh` at the repository root and use the returned `binary` path. It can fetch a pinned compiler with `--fetch-blood` when permitted. Keep projects outside the skill folder. Use `bw project doctor` if the package moved.

1. Preserve supplied measurements and explicit requirements. Make routine design decisions yourself and build a first pass without waiting for answers. Keep consequential assumptions editable and flag them in the review. A photo alone cannot establish scale.
2. Choose a design path. A normal build checks the result and returns JSON. Add `--preview` for geometry only.
   - For original shapes, use [native Blood](references/native.md). Write `DIR/design.blood` and run `bw project run DIR`. See `bw project describe blood` for the entry point. Look up several calls at once with `bw catalog --batch Solid.block Solid.inspect Design.part`. Review received code before building it.
   - For a bare-board case or two-bolt spacer, use `bw project describe enclosure` or `shim`, then `bw project new DIR --design NAME --set KEY=VALUE`. For simple block and cylinder assemblies use `--recipe FILE.json` with the [assembly guide](references/assembly.md).
3. For an existing design, read `bw project status DIR`. Revise with `bw project edit DIR --expect REVISION --set KEY=VALUE`. `undo` and `redo` take the same directory and optional revision guard. Use `bw project check DIR` to recheck a saved revision. For changes to the working `design.blood`, use `bw project run DIR` again.
4. Inspect `state` even after a nonzero exit. A refusal leaves the previous revision in place. A failed revision has a review and diagnostic findings. Read `issues` first, then `report.json` if needed. Fix the design within the brief and recheck. If requirements conflict, show the conflict, recommend a resolution and continue unaffected work. Never loosen the checks to make it pass.
5. View the returned `image` and open `review` when possible. Check shape, orientation, parts and dimensions against the brief. Give the person a clickable review, the key measurements and what changed. Read `manifest.json` for scope and limits. Use `bw project handoff DIR --expect REVISION --out NAME.zip` to share just this checked revision with editable inputs, evidence and exports. Keep the original folder for undo. A computed pass does not establish physical fit.

If the person points at something, **Copy for agent** in the review identifies the revision and selected part. A surface tap can also give a face and approximate assembly coordinates in mm, even when exploded. Compare the revision to `status` before applying an edit. A reference from an older view or a mesh point alone cannot establish an exact dimension.

For a closer look, `bw inspect FILE.step --all --json`, `bw pick FILE.step X,Y,Z` and `bw compare OLD.step NEW.step` work on exported geometry. Use `bw COMMAND --help` for other options.
