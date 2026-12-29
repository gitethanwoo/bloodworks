# Static loads on a STEP part

Use `bw verify` to compare a specified load case with the material's yield strength. Use `bw pick` with the same flags to measure displacement and stress at a particular point. Without load flags the commands skip the finite-element solve. Specifying only `--material` can affect manufacturing rules without requesting a stress calculation.

## Try the bracket

```sh
blood build bw.main -o ./target/bw
./target/bw bracket --out-dir ./output/m1-bracket
part=./output/m1-bracket/bracket.step
./target/bw inspect "$part" --faces --all
./target/bw verify "$part" --hold "bracket web_back" \
  --push "bracket flange_tip=0,0,-500" --material al6061_t6 --mesh 4 --clear-of 15 --json
./target/bw pick "$part" 25,40,8 --hold "bracket web_back" \
  --push "bracket flange_tip=0,0,-500" --material al6061_t6 --mesh 4 --clear-of 15 --json
```

Expect `INCOMPLETE` and exit 3 from this `verify`. The sharp inside corner prevents a reliable estimate of the physical peak. The point on the flange is away from the corner and `pick` returns its measurement with exit 0.

## Specify the model

Use one connected solid. Select one part of an assembly with `--part NAME`. Each flag applies to a whole face. Use the exact name shown by `inspect` and quote spaces. Repeat a support or load flag for other faces. Combine forces on the same face into one vector. The commands reject ambiguous names and a face selected twice.

| Flag | Meaning |
| --- | --- |
| `--hold FACE` | Fix all three displacements. |
| `--rest FACE=+x` | Hold only the named direction, allowing transverse motion. An axis or a direction such as `1,1,0` works. The rest can carry tension. |
| `--push FACE=X,Y,Z` | Spread the **total** force in N uniformly over the face in file axes. |
| `--press FACE=MPA` | Apply normal pressure in MPa, positive inward and negative outward. |
| `--material NAME` | Use an isotropic material from `bw catalog material`. |
| `--mesh MM` | Nominal TET10 edge length away from thin walls and curves. The automatic value starts at the cube root of volume divided by eight and can halve up to three times. Explicit sizes are never changed. |
| `--clear-of MM` | Also measure the maximum beyond this distance from the regions in `clear.excluded`. These include rigid supports and load edges. Symmetry planes remain in the region. Sharp inside corners may remain too. |

At least one support, one nonzero load and a material are required. The supports must prevent rigid motion. The model assumes small displacements, linear elasticity and one isolated part. It omits contact, slip, fatigue and plastic deformation. Printed parts may depend strongly on build direction and infill.

## Read the result

Both JSON reports include `load_case` after a successful solve. Check the face names, load signs, material properties, mesh quality and node count. Each support lists its reaction in N and torque in N mm about `centre_mm`. Shared constrained directions count toward the first support to hold them. `imbalance_n` is the length of total force plus reaction. `residual` is the relative error in the linear equations. Neither measures mesh convergence.

`verify` compares the highest nodal von Mises stress in MPa with yield, even with `--clear-of`. The reported ratio is yield divided by stress. A ratio above one on a single mesh cannot establish a safe working load.

- Exit 0 means every requested check ran and found no fault on this model.
- Exit 1 includes a `yield` finding if the mesh peak reaches or exceeds yield. Check `not_checked` as well, especially for a singular peak.
- Exit 2 identifies bad arguments. Exit 4 identifies an unreadable STEP model.
- Exit 3 means a requested check was incomplete and no fault took precedence. Look for a loose support, a refused mesh, a region with no remaining nodes or a suspect peak.

`pick` reports the six signed stress components and von Mises stress in MPa, plus the displacement vector in mm. `stress.at_mm` is the undeformed query point. The separate `at` field is the nearest point on the surface. The [point query](../pkg/fea/query.blood) inverts the curved element map and interpolates volume-averaged nodal tensors and displacements using all ten nodes. It computes von Mises from the interpolated tensor. An outside query is refused. If a point on a true surface falls outside the mesh, refine the mesh or move the probe inside. A successful pick reports a local measurement even if `load_case.peak_warning` flags the global peak.

## Refinement on reimported STEP files

These runs used the default STEP tolerance of 0.01 mm. Repeat the picks with the mesh sizes below, keeping each point and the 15 mm exclusion distance fixed. The [independent comparisons](stress-comparison.md) use separately generated meshes. The results here describe the exported and reimported geometry.

**Bracket, 500 N downward.** At (25, 40, 8) mm, simple bending predicts a longitudinal stress of 500 × 40 × 4 / (50 × 8³ / 12) = 37.5 MPa. The 2 mm model gives 37.069 MPa, about 1.15% lower. The web carries a reaction moment of 40,000 N mm about its centre. The point's von Mises stress changes by less than 0.02% between the last two meshes while the inside-corner peak grows by about 20%.

| Mesh mm | Tetrahedra | Point σyy MPa | Point von Mises MPa | Point uz mm | Clear peak MPa | Full peak MPa |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 870 | 37.138 | 35.449 | −0.130451 | 58.150 | 60.915 |
| 6 | 2,566 | 37.359 | 35.466 | −0.133508 | 59.065 | 70.745 |
| 4 | 7,559 | 37.156 | 35.311 | −0.135573 | 59.545 | 77.198 |
| 3 | 18,244 | 37.100 | 35.315 | −0.135839 | 60.035 | 78.371 |
| 2 | 62,571 | 37.069 | 35.319 | −0.136944 | 60.192 | 94.183 |

**Sconce arm, 100 N downward.** This numerical example uses aluminum 6061-T6 as a proxy for consistency with the independent calculation. The intended arm is brass. The fixed bore is an idealization of the support. The run cannot establish the actual casting's strength or the behavior of the mount.

```sh
blood run sconce.main --release -- target/sconce
./target/bw pick target/sconce/step/arm.step 0,4,90 --hold "spigot bore side" \
  --push "arm seat=0,-100,0" --material al6061_t6 --mesh 12 --clear-of 15 --json
```

The sconce exporter writes the STEP file even when its separate photo comparison is incomplete. Run the pick after checking that `target/sconce/step/arm.step` was written.

| Mesh mm | Tetrahedra | Point σzz MPa | Point von Mises MPa | Point uy mm | Clear peak MPa | Full peak MPa |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 25 | 38,987 | −0.585614 | 0.629471 | −0.00085428 | 0.738815 | 2.05843 |
| 20 | 51,177 | −0.585155 | 0.628646 | −0.00085520 | 0.745241 | 2.24557 |
| 16 | 65,641 | −0.585282 | 0.628971 | −0.00085604 | 0.781319 | 3.04832 |
| 12 | 88,135 | −0.584517 | 0.629463 | −0.00085671 | 0.748769 | 3.26153 |

The arm probe changes by less than 0.1% in von Mises stress between the last two meshes. The peak beyond 15 mm changes by about 4%. The full peak remains at the edge of the fixed bore. Neither maximum is established by the stability of one point.

The [command tests](../app/bw/loads/case_tests.blood) compare a pulled bar with force divided by area, Hooke's law, Poisson contraction, superposed loads and equilibrium. The [query tests](../pkg/fea/query_tests.blood) cover pure bending, curved edges and places outside the mesh.
