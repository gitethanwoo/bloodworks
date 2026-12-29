# Optional STEP face curves for assemblies

Use `bw.step.assembly_with_pcurves` when the receiving program can use explicit trim paths in surface coordinates. Supply the same items as for `bw.step.assembly`, with each solid already in its assembly position.

```blood
let items: Vec<bw.step.Item> = [
    bw.step.Item { name: "arm", solid: arm, colour: .Some((0.72, 0.58, 0.32)) }
    bw.step.Item { name: "plate", solid: plate }
]
let file = bw.step.assembly_with_pcurves("pair", items)
```

Each occurrence uses the [single-part option](spline-support.md). Its `PCURVE` references the surface of that occurrence. The spatial curve stays primary. Unsupported edges keep the ordinary representation. If a part fails to export, the call returns the same `STEP export failed` error text as the ordinary writer. Check the result before saving it. The separate `graph_bore_step` operation can replace spatial curves and is outside this option.

## Measured effect

We rebuilt all 17 assemblies in the [face-curve retest](step-face-retest.md) from source at `646d550` with this addition. All ordinary exports matched the earlier native SHA-256 digests. The option changed only the five sconce exports, which include two plate sizes. Each gained 42 parameter curves on its arm and grew by 159,447 bytes.

| Sampled edge uses | Tested | Above tolerance before → after | Off the spatial edge before → after |
| --- | ---: | ---: | ---: |
| Five changed assemblies | 6,532 | 210 → 60 | 200 → 50 |
| All 17 assemblies | 74,660 | 441 → 291 | 393 → 243 |

The [sampling procedure](step-face-audit.md) uses each imported edge's tolerance. We checked both versions of each changed file with OCP 7.9.3.1, using 4,096 intervals for spline pcurves plus knot and endpoint probes. The other twelve files retained their bytes and earlier measurements. The totals exclude 21 degenerate uses. Of the remaining 291 discrepancies, 45 were near the spatial edge elsewhere and three were unresolved. No changed use gained a flag or a larger tolerance.

On the five pairs, following the master curves through `SURFACE_CURVE` and renumbering references reproduced the same STEP entities, including names, placements, colours and incidence. OCCT found identical bounds and topology, no invalid faces and no overlaps in 332 common-part checks per version. The largest relative volume change per occurrence was below 9.49 × 10⁻¹⁰.

The ten [geometry replays](step-oracle.md) passed. The ten [face-curve replays](step-pcurves.md) still failed. Each optional file had twelve sampled excursions and one excluded lamp pole. An unchanged assembly retains its earlier overlap findings. No interference or acceptance threshold changed.

Run `blood test --release -k "assembly UV"` for mixed parts, repeated names, occurrence colours and positions, a dangling support and a failed second part.
