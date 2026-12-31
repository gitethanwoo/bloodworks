# A CAD job from brief to handoff

The agent installs Bloodworks, records the measurements, builds the model and presents a review. The person can orbit it, separate the parts, point to a face and ask for a change without installing anything. Keep the working project for revision history and give the person files for the chosen revision.

## Install once

From a source checkout, run `scripts/setup-agent.sh --fetch-blood`. The same script accepts a new destination as its last argument, such as a project-local `.agents/skills/bloodworks`. An explicit path is relative to the caller. The default is `target/agent/bloodworks` in the checkout. No global registration, Git hooks, live server or SQLite library is needed.

- The installer prefers a local Blood 0.0.25 compiler. Set `BLOOD` to its executable path or omit `--fetch-blood` to forbid downloads. With the flag and no matching compiler it fetches the [official release](https://github.com/anomalyco/blood/releases/tag/v0.0.25) for macOS arm64 or Linux x86-64 or arm64. It verifies the archive against a pinned SHA-256 before extracting it into the installed skill's `compiler/` directory. This path needs `curl`, `tar` and either `sha256sum` or `shasum`.
- The temporary build uses only the required local workspace packages. The script tests the assembled skill outside the checkout and removes the temporary workspace. An identical destination can be reused. For an upgrade, install to a new directory.
- Read the JSON on stdout. `ready` includes absolute `agents`, `skill` and `binary` paths. Read the short `AGENTS.md` and the [skill](../skills/bloodworks/SKILL.md), then invoke that binary from the job workspace. Below, `bw` stands for the returned binary. Move the complete installed folder to another location on the same platform and use `bin/bw project doctor` to rediscover it. The runtime can work offline. `native_compiler` shows the discovered path. When using a locally installed compiler in a new shell, keep it on PATH, in the standard Blood location, or set `BLOOD` to its absolute path. Only native builds need it after installation.

New project directories get the same short guide. When initializing an existing directory, `run` adds it only if the directory is empty or contains just `design.blood`. Existing instructions stay untouched. The handoff ZIP always includes the stock guide at `bloodworks/AGENTS.md`. Local instructions and contributor rules stay out of the archive.

## Build an original design

Write one [Blood source file](../skills/bloodworks/references/native.md) with an ordinary `design.build` function. It can use the kernel packages directly, including custom helpers, curves, booleans, freeform surfaces, fit checks and design-specific measurements. Run `bw project describe blood` for a minimal signature. To try the shipped [mount](../skills/bloodworks/examples/mount.blood) from the skill directory, set `SKILL` to its absolute directory and work in a new job folder.

```sh
mkdir mount
cp "$SKILL/examples/mount.blood" mount/design.blood
bw project run mount
bw project edit mount --set width=54
bw project handoff mount --out mount.zip
```

Each checked part gets STEP, STL and 3MF, plus a STEP assembly for two or more parts. Declare `fdm: true` on a part to run the default FDM checks in the modeled orientation. For a custom numeric requirement use `d.check`. Report assumptions separately from evidence.

Use `bw catalog --batch Solid.block Solid.cylinder Solid.cut Solid.inspect "hole positions"` to get compact answers from one index load. Quote each multiword task. The command accepts up to 12 queries and keeps the results in order. A miss returns exit 1 with the other answers intact. With `--json`, read `results` and check each entry's `found`. Use `--most N` per query or `--full` for documentation. Without `--batch`, all words form one query.

- `run DIR` takes working `DIR/design.blood` if present, otherwise the saved source. Use `--source path.blood` with `new`, `run` or `edit` to snapshot a specific file. Only its bytes go into the revision. No project file is needed beforehand.
- `edit DIR --set key=value` and `check DIR` work on the saved source. If you change the working file, use `run DIR --expect REVISION`. An override that differs from its old default persists by matching key. Values at the old default follow the new default. Undo and redo leave working files alone.
- A source or compile error leaves history unchanged. A failed measurement retains the source, diagnostics and review in a revision without exports. After unpacking a ZIP, copy the selected revision's source into `DIR/design.blood` before making code edits. The saved copy belongs to the immutable revision.

**Trust and execution.** Review received code before using commands that build it. The compiler takes one UTF-8 file up to 1 MiB plus the installed SDK and a fixed driver. It ignores project manifests, executables and other source files. The entry point receives only the task pool. Capability checks and process timeouts do not provide an OS sandbox. Each compiler or program invocation has a 120 second limit. `status`, `undo`, `redo` and `handoff` never compile or run a design.

Native builds use up to four locked worker directories under `$XDG_CACHE_HOME/bloodworks-native` (default `~/.cache/bloodworks-native`). If that location is unavailable because of permissions or a missing home, the CLI uses the host's private temporary directory. With a shared temporary directory such as `/tmp`, it creates a fresh private workspace for each build and removes it afterward. Set `XDG_CACHE_HOME` to a writable absolute directory for warm edits in that case. An unsafe cache or four busy workers still stops the build.

Each worker keeps compiler data and its last compiled program. Cache keys include the engine, compiler identity, kernel sources and design source. A parameter edit reruns the program with fresh inputs and redoes the checks. You can delete the native cache when no builds are running.

## Start from a template

```sh
bw project describe
bw project describe enclosure
bw project new case --design enclosure --set board_length=80 --set board_width=50 --set pitch_x=60 --set pitch_y=43
```

`describe` reports the controls, allowed ranges, increments and scope. Only rows with `edit.key` are writable. Measurements are in mm. This enclosure assumes a bare 1.6 mm board with four centred 4.1 mm mounting holes, M3 hardware, heat-set inserts, a 6 mm round cable and a printed PETG-CF shell. There are no populated components or connector cutouts. Do not promise a populated board will fit.

For a flat two-bolt spacer, start with `bw project describe shim`. For block and cylinder parts or assemblies use `bw project new fixture --recipe FILE.json`. The [recipe guide](../skills/bloodworks/references/assembly.md) and [worked example](../skills/bloodworks/examples/guide.json) describe the primitives, shared dimensions, assembly order, gaps and straight insertion checks. Recipe assemblies use Y up. The printed case and shim retain the Z-up build frame of their source models.

## Revise and show

A normal creation or edit runs the checks. Use `--preview` for faster geometry feedback. Before revising a saved job, compare the last reviewed `revision` with `bw project status case`. Supply that full hash with `--expect` to protect against intervening changes. The commands below use fresh revisions from each preceding response.

```sh
bw project edit case --expect "$reviewed" --set board_length=85 --set board_width=52 --preview
bw project check case --expect "$previewed"
bw project handoff case --expect "$checked" --out case-85x52.zip
```

The case grows from 102 × 72 to 107 × 74 mm. Its post and lid patterns follow the mating pieces. The board keeps its measured 60 × 43 mm hole spacing. Reducing the width to 40 mm conflicts with that spacing. Report the required 3.5 mm from each hole centre to its board edge. Only change the pitch with a new measurement. Supply interdependent edits in one command.

To use the [live viewer](parameters.md), save its complete `/parameters` response. Direct `enclosure.show` and `shim.show` inputs can replace the `--set` arguments with `--from-preview FILE`. Checks reject edited derived values and extra library placements. [Saved enclosure searches](preview-saved-box.md) use their own records.

| State | Agent action |
| --- | --- |
| `checked` · 0 | Inspect `image` and `review`. Explain the change, assumptions and limits from `manifest.json`. Offer the current `exports` or a handoff ZIP. |
| `preview` · 0 | Show geometry only. Use `check` for a new revision with evidence. |
| `failed` · 1 | The revision is saved with a review and zero exports. Read `issues`, then `report.json`. Correct the cause or undo. |
| `stale` · 3 | The engine binary differs. Check again before showing this as a current result. |
| `refused` · 2, 3 or 4 | Read `error.message` and `error.next`. No new project revision was published. Inspect the current job before retrying. |

A passing report covers the documented model and checks only. It does not verify real hardware, physical fit or regulatory compliance. Treat measurements from a photo as estimates until the person supplies a scale or dimensions.

Inspect `overview.png` in the agent's image tool. Give the person a link to the [offline review](offline-review.md). Its header shows the verdict, dimensions, limitations and a short revision ID. **Copy for agent** includes the full revision and optionally the selected part, face and approximate mesh point in the original assembly coordinates. Check that the reference is current. For a closer look at a checked part use `bw pick FILE.step X,Y,Z`. Treat the point as a locator. Use actual dimensions to assess tolerances.

## Reopen, recover and deliver

- `bw project undo DIR` and `redo DIR` move through the history. Editing after undo starts a new branch of revisions. Previous directories stay on disk. Never pick an export by its folder number or timestamp.
- Each `rN` contains the effective inputs, Blood source or recipe when applicable, checks, image, review and manifest. The revision is the SHA-256 of `manifest.json`. The history in `project.json` separately pins the review because the HTML displays the revision. The lock serializes project operations. An interrupted write cannot replace the active history with an incomplete revision.
- `status` checks file names, hashes, verdict and engine. `check` can recover damaged outputs from intact inputs in a new revision. Restore missing or changed source inputs or history from the original copy. These checks detect accidental mismatches and do not authenticate the sender of a project.
- `handoff` accepts only a current checked revision and a new ZIP path. It carries that revision's exact files, starts a one-entry history at `bloodworks/r1` and omits other revisions and unrelated files. The review embeds the complete geometry, including hidden parts. Extract to a fresh directory and run `bw project status bloodworks` from there. If the binary changed, recheck. Keep the original project if you need undo history.

## Verification

Run `scripts/test-agent.sh PATH_TO_INSTALLED_SKILL` from the repository. It uses an empty temporary home, real shell commands and the system `unzip`. It checks three design paths, an incompatible request, stale edits, a blocked pin, a failed gap, correction, archive isolation, reopen and undo. No compiler is used by this test. Run `scripts/test-native.sh PATH_TO_INSTALLED_SKILL` with Blood 0.0.25 available to exercise source builds, failed measurements, capability refusal, source changes, cache recovery, portable handoff and byte-for-byte export replay.

The installation and job have been exercised on Apple silicon. The Linux download paths need separate host tests. The scripted job measures the software and leaves open how an unfamiliar agent handles a brief. For a blind trial, give a fresh agent the checkout and a brief without commands. Ask for a revision after it shows the first result. Count tool calls, retries, time to first review, interventions and any design assumptions lost in the handoff.
