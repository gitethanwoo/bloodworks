# Hand off a preview with library parts

**Geometry review only.** The bundle preserves dimensions, added parts and their poses. It carries no assembly approval. Fit, interference, loads and supplier suitability still need their own checks. The turntable stays on HOLD. [Engineering imports](preview-placements.md) continue to refuse `parameters.json` when it lists added parts.

## Save

Wait for a successful build with the intended edits and placements. Use the matching `.model` and `.placed` files. From the repository root, choose a fresh destination under `target` outside `target/view`. Its parent must already exist.

```sh
blood run view.bundle.main --release -- save enclosure.show \
  target/view/enclosure.show.model target/view/enclosure.show.placed \
  target/box-handoff --step
```

Keep the SHA-256 printed on stdout with the design name, source revision and Blood version. Send the checksum through a trusted channel separate from the folder. It detects changes when compared with that original value. It cannot authenticate the sender.

The folder contains `assembly.model`, the exact `assembly.placed` including the STEP shape of every instance, `parameters.json` with `placed_count`, an optional `assembly.step`, and `manifest.json`. The manifest lists each occurrence, target part, face, face index and part checksum. The placement list also preserves points, directions, placement angles, fit data and library descriptions. Review these contents before sharing.

## Verify and replay

Use the same trusted source and compiler. Obtain the original checksum separately and put it in `PIN`. Keep the received folder unchanged. Replay rebuilds with local code and writes a new folder only after the comparison succeeds.

```sh
blood run view.bundle.main --release -- replay enclosure.show \
  target/box-handoff target/box-replayed --sha256 "$PIN"
blood run view.review.main --release -- \
  target/box-replayed/assembly.model target/box-review.html
```

The returned checksum should match the supplied one. Open [the offline review](offline-review.md) to inspect or separate parts. No running viewer or catalog is needed. The two assembly commands compile the local design, compare all dimensions and require identical packed geometry. Replay also compares the complete STEP export when requested at capture. The source checksum covers `workspace.blood`, `package.lock` and non-test Blood files under `pkg`, `app/pages` and the design's application directory. Even a source-only change there requires the original revision or a new capture.

## Limits and recovery

- Use the direct designs `enclosure.show`, `fan.show`, `sconce.show` and `turntable.show` with optional `--step`. For `actuator.show` and `planetary.show`, omit `--step`. Saved-search previews need additional source records and are outside this format.
- Use the original compact library list with 1–128 additions. Limits are 16 MiB for placements, 64 MiB for the model, 64 KiB for dimensions, 1 MiB for the manifest and 128 MiB for STEP. Keep only the original regular files in the bundle.
- If a part lost its seat, reattach it and rebuild. If the model predates placement checksums, recapture both files from the current viewer. You can also regenerate the model with the design's `--with FILE.placed` and the original `--set` values.

Run `blood test --release -k "placement bundle"` for the format checks. A replay trial used two M4 washers on each of the six edited designs. All six packed models and the four supported STEP files matched direct exports byte for byte.
