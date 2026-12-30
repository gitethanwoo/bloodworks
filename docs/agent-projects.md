# A CAD job from brief to handoff

The agent installs Bloodworks, records the measurements, builds the model and presents a review. The person can orbit it, separate the parts, point to a face and ask for a change without installing anything. Keep the working project for revision history and give the person files for the chosen revision.

## Install once

From a source checkout, run `scripts/setup-agent.sh --fetch-blood`. The same script accepts a new destination as its last argument, such as a project-local `.agents/skills/bloodworks`. An explicit path is relative to the caller. The default is `target/agent/bloodworks` in the checkout. No global registration, Git hooks, live server or SQLite library is needed.

- The installer prefers a local Blood 0.0.25 compiler. Set `BLOOD` to its executable path or omit `--fetch-blood` to forbid downloads. With the flag and no matching compiler it fetches the [official release](https://github.com/anomalyco/blood/releases/tag/v0.0.25) for macOS arm64 or Linux x86-64 or arm64. It verifies the archive against a pinned SHA-256 before extracting it. This path needs `curl`, `tar` and either `sha256sum` or `shasum`.
- The temporary build uses only the required local workspace packages. The script tests the assembled skill outside the checkout and removes the temporary workspace. An identical destination can be reused. For an upgrade, install to a new directory.
- Read the JSON on stdout. `ready` includes absolute `skill` and `binary` paths. Load that [skill](../skills/bloodworks/SKILL.md) and invoke that binary from the job workspace. Below, `bw` stands for the returned binary. Move the complete installed folder to another location on the same platform and use `bin/bw project doctor` to rediscover it. The runtime can work offline.

## Start from the brief

```sh
bw project describe
bw project describe enclosure
bw project new case --design enclosure --set board_length=80 --set board_width=50 --set pitch_x=60 --set pitch_y=43
```

`describe` reports the controls, allowed ranges, increments and scope. Only rows with `edit.key` are writable. Measurements are in mm. This enclosure assumes a bare 1.6 mm board with four centred 4.1 mm mounting holes, M3 hardware, heat-set inserts, a 6 mm round cable and a printed PETG-CF shell. There are no populated components or connector cutouts. Do not promise a populated board will fit.

For a flat two-bolt spacer, start with `bw project describe shim`. For a new part or a multi-part assembly use `bw project new fixture --recipe FILE.json`. The [recipe guide](../skills/bloodworks/references/assembly.md) and [worked example](../skills/bloodworks/examples/guide.json) describe the primitives, shared dimensions, assembly order, gaps and straight insertion checks. Custom assemblies use Y up. The printed case and shim retain the Z-up build frame of their source models.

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
- Each `rN` contains the effective inputs, source recipe when applicable, checks, image, review and manifest. The revision is the SHA-256 of `manifest.json`. The history in `project.json` separately pins the review because the HTML displays the revision. The lock serializes project operations. An interrupted write cannot replace the active history with an incomplete revision.
- `status` checks file names, hashes, verdict and engine. `check` can recover damaged outputs from intact inputs in a new revision. Restore missing or changed source inputs or history from the original copy. These checks detect accidental mismatches and do not authenticate the sender of a project.
- `handoff` accepts only a current checked revision and a new ZIP path. It carries that revision's exact files, starts a one-entry history at `bloodworks/r1` and omits other revisions and unrelated files. The review embeds the complete geometry, including hidden parts. Extract to a fresh directory and run `bw project status bloodworks` from there. If the binary changed, recheck. Keep the original project if you need undo history.

## Verification

Run `scripts/test-agent.sh PATH_TO_INSTALLED_SKILL` from the repository. It uses an empty temporary home, real shell commands and the system `unzip`. It checks three design paths, an incompatible request, stale edits, a blocked pin, a failed gap, correction, archive isolation, reopen and undo. No compiler is used by this test.

The installation and job have been exercised on Apple silicon. The Linux download paths need separate host tests. The scripted job measures the software and leaves open how an unfamiliar agent handles a brief. For a blind trial, give a fresh agent the checkout and a brief without commands. Ask for a revision after it shows the first result. Count tool calls, retries, time to first review, interventions and any design assumptions lost in the handoff.
