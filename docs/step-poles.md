# Check STEP pole paths against a vertex

At a cone apex or a lamp tip, the reader can close a wire with an edge whose entire surface path maps to a single point. There is no spatial edge curve to sample. We checked these paths separately against the **placed vertex** in OCCT 7.9.3.1.

The [365-file audit](step-face-audit.md) isolated 41 such uses in 13 files with ten distinct STEP digests. We also checked the five sconce assemblies built with tight tracing, [assembly parameter curves](step-assembly-curves.md) and [cylinder paths](bore-uv.md) at `3de08ae` plus `1c30f71`.

| Files | Support | Pole uses | Peak sampled gap, mm | Geometric upper bound, mm |
| --- | --- | ---: | ---: | ---: |
| Four original bases or enclosures | Cone | 32 | 7.95 × 10⁻¹⁵ | 1.28 × 10⁻¹⁴ |
| Nine original lamps or assemblies | Surface of revolution | 9 | 2.85 × 10⁻¹⁴ | 0 |
| Five new assemblies | Surface of revolution | 5 | 2.85 × 10⁻¹⁴ | 0 |

The nonzero maxima are rounded upward. Both the vertex and edge tolerance were 10⁻⁷ mm throughout. The original 13 files retain 228 ordinary-use excursions in seven files. The five new files had none among 6,532 ordinary uses. These additional checks leave the original [replay results](step-pcurves.md) intact.

## Which paths qualify

- Match the STEP SHA-256 and the occurrence. Trace the source `VERTEX_POINT('apex',…)` through the two opposing uses of its `tip seam` or `profile tip` to one face and solid. All 46 placed vertices matched the corresponding marker coordinates exactly.
- Check the imported component, every wire use and the closed cycle. The pole occurs once in one outer wire of four uses, between opposite uses of one seam, with a regular rim opposite it. Its two endpoint uses refer to one vertex with opposite orientations. The adjacent UV paths join at both ends.
- Require the degenerate flag, no 3D curve, both parameter flags and positive finite tolerances. Compare the edge, face, pcurve and lifted adaptor ranges and the two oriented vertex parameters. Here all intervals were [0, 2π]. The pcurves were lines at constant V spanning one turn in U.
- Sample the surface at the native UV against the vertex, using 1,024 uniform intervals with both ends, then five quarter points including the ends and six points at fractions 10⁻⁸, 10⁻⁶ and 10⁻⁴ from either end. Compare with the smaller of the two tolerances. The independent edge-on-face adaptor agreed exactly at both ends and the midpoint.

## Between samples

The bound applies to the real geometry defined by the imported binary64 coefficients. It is separate from rounding during numerical evaluation.

For a cone with origin O, frame X, Y, Z, reference radius R and semi-angle α, the constant-V path is

```text
O + V cos(α) Z + (R + V sin(α)) (X cos U + Y sin U).
```

For the lamp, the trim ends at V = 1 on a clamped cubic profile. Its last knot has multiplicity four, so the final control point is the profile endpoint. This point is the vertex and lies on the rotation axis. It stays fixed over the whole turn. The small nonzero sample gaps come from finite-precision evaluation.

After applying the placement and subtracting the vertex, write either path as A + B cos U + C sin U. The sum of the three vector 1-norms bounds its Euclidean distance at every U. The checker uses exact rational arithmetic on the stored numbers. It encloses sine and cosine of α with degree-24 Taylor polynomials and remainder at most |α|²⁵/25! each, propagates both errors through the placement and rounds the final bound upward.

## Negative controls

We replaced a lamp line **in memory** by a degree-one B-spline with the same endpoints. It dipped from V = 1 to 0.999 halfway through grid interval 154, counting from zero, and returned within that interval. The 1,036 line probes missed a **0.03934 mm** deviation at the interior knot. The checker rejected the spline. A half-turn cone still mapped to its vertex but failed angular coverage. Two displaced trims, two missing parameter flags, an added 3D curve and a substituted vertex also failed.

Rigidly moved lamp and cone controls passed. Both poles of a standalone sphere also met the geometric bound with axial height R sin V and radial coefficient R cos V, before and after motion. Its wire has two poles. It fails the single-pole wire rule and contributes no inventory evidence.

## Recheck

The separate pole evidence bundle contains `paths.csv`, exact source and record hashes, per-use witnesses, controls and `check-poles.py`. Supply the original exports under the relative paths in the table. With the same OCP environment, run from the bundle directory.

```sh
shasum -a 256 -c SHA256SUMS
python3 -I -B check-poles.py --historic "$ORIGINALS" --combined "$TIGHT_ASSEMBLIES" --out "$NEW_DIRECTORY"
```

The check revisits only the selected imports and their pole paths. It verifies the recorded topology and preserves the ordinary-use samples. A missing lift, unsupported trim or unverified vertex stays a gap.
## Replay the evidence

The [version 2 replay](step-pcurves.md#measure-a-degenerate-pole) reads
the original STEP bytes and checks both the imported samples and the
source marker. The 13 historic records replace only their own measurements
in the aggregate below. The five newer assemblies use different STEP bytes.

| Measurements | Passed | Failed | Incomplete |
| --- | ---: | ---: | ---: |
| 365 original paths, version 1 | 318 | 41 | 6 |
| Of those, 13 paths with poles, version 1 | 0 | 7 | 6 |
| Same 13 paths, version 2 | 6 | 7 | 0 |
| 352 unaffected paths plus the 13 new records | 324 | 41 | 0 |
| Five final sconce assemblies, version 2, separate from original paths | 5 | 0 | 0 |

The version 1 reader returned identical report bytes and exit codes across all
365 original records before and after the change. Across the 18 version 2
records, all 16,360 ordinary edge uses and the 228 over-tolerance uses
retained their earlier results. A completed measurement can still fail.
