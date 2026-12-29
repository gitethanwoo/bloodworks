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
| `--meshes MM,MM,...` | For `pick` only. Compare two to four strictly decreasing nominal mesh sizes, in place of `--mesh`. |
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

## Compare meshes at the same point

Use the bracket and `part` variable above. The command reads the STEP file once and solves each mesh in order, keeping the load case and point fixed.

```sh
./target/bw pick "$part" 25,40,8 --hold "bracket web_back" \
  --push "bracket flange_tip=0,0,-500" --material al6061_t6 --meshes 8,4,3,2 --clear-of 15 --json
```

Read `refinement.levels` in order. Each successful level carries the usual `stress` and `load_case` reports, including peak warnings. The `change` fields subtract the preceding measurement from the current one. They give local von Mises stress in MPa, displacement components in mm, full peak in MPa and, when requested, the clear peak in MPa. For example, from 3 to 2 mm the bracket's local stress rose by 0.00475 MPa while the peak rose by 15.81 MPa.

- Exit 0 means all points were measured. It says nothing about convergence or safety. Check the actual element counts. For example, `--meshes 16,12` on the bracket gives 866 then 848 tetrahedra and a `mesh_warning`.
- Exit 2 rejects a malformed list, such as `--meshes 6,8`, before solving.
- Exit 3 means `all_probes_found` is false. Each failed level gives `error.message` and `error.next`. A mesh that solved but missed the point retains its `load_case`. A missing measurement never produces a `change` across the gap. For example, `--meshes 8,0.00001` keeps the first result and reports the mesher's size refusal on the second.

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
  --push "arm seat=0,-100,0" --material al6061_t6 --meshes 25,20,16,12 --clear-of 15 --json
```

The sconce exporter writes the STEP file even when its separate photo comparison is incomplete. Run the pick after checking that `target/sconce/step/arm.step` was written.

Both arm tables use the export with SHA-256 `72dcc96e54740ac1d584f0484d87c19442933eed866ba8dfb2b44c3a9e058c9b`. The earlier export recorded in `e07ca9b` gave 86,995 tetrahedra at 12 mm. The same nominal size on this file gives 87,245. Keep the file fixed when comparing meshes. See the [arm load study](arm-load-study.md) for signed stresses on the native and reimported solids.

| Mesh mm | Tetrahedra | Point σzz MPa | Point von Mises MPa | Point uy mm | Clear peak MPa | Full peak MPa |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 25 | 38,927 | −0.586069 | 0.628404 | −0.00085429 | 0.744162 | 1.93488 |
| 20 | 50,647 | −0.586474 | 0.629758 | −0.00085531 | 0.747344 | 2.05008 |
| 16 | 64,706 | −0.583022 | 0.627001 | −0.00085585 | 0.742565 | 3.29616 |
| 12 | 87,245 | −0.585740 | 0.629144 | −0.00085668 | 0.770266 | 3.67205 |

From 16 to 12 mm the arm probe changes by 0.34% in von Mises stress. The peak beyond 15 mm changes by 3.73%. The full peak rises by 11.4% at the edge of the fixed bore. Neither maximum is established by the stability of one point.

## Try a specific cast brass

The [arm design](../app/sconce/wall_parts.blood) calls for a brass casting with a wire channel. Its grade and casting process are unspecified. For this example alone, assume UNS C87860 silicon brass in the as-sand-cast condition M01, at 20 °C. Select `brass_c87860_m01` explicitly. The commands reject `brass` and `brass_c87860` because they leave the condition open.

The [Copper Development Association profile for C87860](https://alloys.copper.org/alloy/C87860) gives an M01 **minimum** 0.2% offset yield of 20.3 ksi (about 140 MPa). The solver compares against that minimum. The typical value is 26.1 ksi (about 180 MPa). Permanent-mold M05 has different strengths.

The same profile lists alloy-wide properties of 15,200 ksi in tension for Young's modulus (104.8 GPa), Poisson's ratio 0.33 and density 0.3 lb/in³ (rounded to 8,300 kg/m³, consistent with specific gravity 8.3). The [NIST conversion factors](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8) give 6.894757 MPa per ksi and 27,679.9 kg/m³ per lb/in³. The solver uses the converted modulus and minimum yield without further rounding.

Use the same exported STEP arm, fixed bore and 100 N downward force as above.

```sh
arm=target/sconce/step/arm.step
./target/bw inspect "$arm" --material brass_c87860_m01 --json
./target/bw pick "$arm" 0,4,90 --hold "spigot bore side" \
  --push "arm seat=0,-100,0" --material brass_c87860_m01 --meshes 16,12 --clear-of 15 --json
./target/bw verify "$arm" --hold "spigot bore side" \
  --push "arm seat=0,-100,0" --material brass_c87860_m01 --mesh 12 --clear-of 15 --json
```

| Mesh mm | Tetrahedra | Point σzz MPa | Point von Mises MPa | Point uy mm | Clear peak MPa | Full peak MPa |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 16 | 64,706 | −0.583022 | 0.627001 | −0.00056267 | 0.742565 | 3.29616 |
| 12 | 87,245 | −0.585740 | 0.629144 | −0.00056321 | 0.770266 | 3.67205 |

Both materials have Poisson's ratio 0.33. For this homogeneous linear model with prescribed forces and zero support motion, stress stays the same and displacement scales inversely with Young's modulus. On both meshes the brass displacement is 65.74% of the aluminum value, as predicted by 68.9 / 104.8.

`inspect` reports an arm volume of 217,046.68 mm³ and an estimated mass of 1.80 kg with this brass. This solve omits self-weight, casting defects and the actual mounting contact. The peak lies at the fixed bore edge, so `verify` returns `INCOMPLETE` (exit 3). These results describe the assumed case only. The actual alloy, condition and support need independent confirmation.

## Regression tests

The [command tests](../app/bw/loads/case_tests.blood) compare a pulled bar with force divided by area, Hooke's law, Poisson contraction, superposed loads and equilibrium. A 150 MPa bar load checks that M01 flags yield between its minimum and typical values. The [query tests](../pkg/fea/query_tests.blood) cover pure bending, curved edges and places outside the mesh.

The [refinement tests](../app/bw/loads/refinement_tests.blood) check four bar meshes, independent single picks of the bracket, bad lists, failed meshes and missed probes.
