# Turntable R3 alignment tools

The [R3 shop guide](../app/turntable/shop.blood) calls for one temporary steel setting sleeve and one temporary steel mandrel. They share the same axis during different operations. Each drawing uses the solid that writes its original STEP file. Neither tool belongs in the 42-body product assembly.

```sh
blood run turntable.main --release -- target/r3 --no-pictures
blood test --release -k "turntable tool prints"
```

Open `target/r3/alignment-tools/index.html` offline. The illustrated export includes the same set. Keep the export together so the links to `fabrication.md`, `setting-sleeve.step` and `setting-mandrel.step` work.

- Print `alignment-tools.pdf` on two A3 sheets, or open the individual PDFs and SVGs in `parts/`.
- Print `inspection.html` for the shop. Its [JSON record](../app/pages/inspection.blood) in `inspection.json` has eight unmeasured dimensions. Each diameter names a single cylinder. Each length names two parallel planes. A missing or ambiguous face, changed nominal or drawing fault stops the export.
- Check sizes after finishing. The [limits](../app/turntable/tool_limits.blood) apply the guide’s general ±0.05 mm metal tolerance to the sleeve nose length, flange diameter and thickness, mandrel bore and mandrel length. The sleeve’s 18.6 mm overall length is the sum of 14.6 and 4 mm and is shown for reference.

| Tool | Individual limits | Additional shop checks |
| --- | --- | --- |
| Setting sleeve | Nose Ø21.010 ±0.002 mm and through bore Ø5.010 ±0.002 mm | Check radial eccentricity up to 0.003 mm. Lap for free slide on the measured shaft. Withdraw before indexing and refit at each quarter turn. Remove before installing bearings. |
| Bearing mandrel | Outside Ø11.980 ±0.005 mm | Select for 0.010–0.025 mm diametral clearance in **each** measured inner race. Verify free withdrawal before bonding. Remove after the outer rings cure. |

The drawings and records carry the additional checks as shop notes. The housing bore defines the assembly axis. R3 leaves tool datum labels and formal GD&T controls unspecified. Part numbers, specific steel grades, numerical surface roughness and drawing date remain open. The [inspection workflow](print-intent.md) records no measurements or approval for this export.
