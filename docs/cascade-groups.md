# Grouping small fluid pieces for transport

**The smallest transport volume exceeded half a square on all 99 blade layouts.** The [pressure graph](cascade-cut-blade.md) keeps its original fragments, masses and openings. Only the transported quantity shares a value across a group. The extra averaging can remove real variation, especially beside a curved wall. These geometry checks cannot establish a stable time step for the coupled flow.

## Which pieces can share a value?

The [test helper](../pkg/flow/cut/groups_tests.blood) `piece_groups(g, least)` accepts a clipped [OpenGrid](../pkg/flow/cut/graph_tests.blood) with 2 to 512 cells per pitch. The threshold is `least` × h², default 0.5 h². Every piece at or above the threshold anchors a separate transport volume.

1. Join smaller pieces to anchors through actual open intervals. Try the widest intervals first. Break ties by larger anchor area and then by input piece indices.
2. If a piece still needs an anchor, allow one more face crossing through a directly assigned member. Rank each path by its narrower opening. Freeze the candidates before this pass so no path can grow beyond two crossings.
3. Allow at most five members, all in distinct squares. Each new member borders only its chosen predecessor within the group. Touching a corner or the opposite side of a wall gives no route. All first and last rows and columns remain singletons.

For example, at N64 and phase zero the two fragments of (19, 48) have the same sole direct candidate in (19, 47). Only one can join it. The other takes two open intervals to a different anchor. This preserves the two separate scalar values in (19, 48).

An invalid threshold outside (0, 1] fails. A seam sliver or lack of a bounded path returns `InvalidMask`. The search is greedy and can fail even when a different assignment could work. It never relaxes the requested minimum.

## Mapping and conservation

For result r, `r.group[i]` maps each pressure piece to its transport volume. `r.links[k]` maps each external aperture back to its original pressure link. Read the normal speed at that original index. Keep all external intervals in order, with their original lengths, midpoints and signs. Remove internal links only from the transport graph. The wall array keeps the same index, endpoints and direction. Only its incident piece changes.

Use `r.grid.pieces[j].cell` for the anchor square and periodic wrapping. An aggregate can touch several squares, so its anchor need not directly neighbor the anchor across a retained aperture. Use [`validate_piece_groups(g, r, least)`](../pkg/flow/cut/groups_validate_tests.blood) to check the original endpoints, both maps, every internal path, walls, areas and centroids. It scans the supplied assignment without rerunning the aperture sort. The original clipping supplies the physical topology. The pressure projection and reaction calculations continue to use g.

For group G with anchor a and centroids c, sum the areas A and first moments in descending pressure index after the anchor. On each member i let Dᵢ be the signed outward volume rate and Mᵢ the first moment of the same fluxes about cᵢ. Contributions across each internal link cancel after shifting the reference.

```text
A_G = Σ Aᵢ                         c_G = c_a + Σ Aᵢ (cᵢ − c_a) / A_G
D_G = Σ Dᵢ                         M_G = Σ [Mᵢ + (cᵢ − c_G) Dᵢ]
```

For a balanced carrier, M_G / A_G therefore equals the area-weighted average of the original piece velocities reconstructed from face moments. The [checks](../pkg/flow/cut/groups_check_tests.blood) deliberately use signed unbalanced data so they also test the correction involving Dᵢ.

## Size and turnover

For each volume of area A, sum the lengths ℓ of **open** intervals. For locally balanced velocities bounded by U, the outward flux equals half the sum of absolute fluxes. Hence B gives a dimensionless geometric upper bound.

```text
B = max [h Σ ℓ / (2 A)]             max (outward volume rate / A) ≤ B U / h
```

If the incoming and outgoing fluxes differ, add |D| / (2 A) to the local rate bound. The geometric comparison uses no projected velocities. Its decrease does not give the speedup of a simulation. The table uses pressure squares, the [189 mm section](cascade-cut-blade.md), 32 subdivisions, the default threshold, and area in units of h². The size column counts members of the largest group.

| N | Phase | Pieces → volumes | Groups with >1 member | Size | Smallest area before → after | B before → after |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 64 | 0 | 8167 → 8120 | 46 | 3 | 1.98 × 10⁻⁴ → 0.50330 | 193.53 → 2.000 |
| 128 | 0 | 32575 → 32486 | 89 | 2 | 3.33 × 10⁻⁷ → 0.50739 | 2586.43 → 2.007 |
| 128 | ¼ | 32574 → 32485 | 88 | 3 | 4.13 × 10⁻⁵ → 0.50483 | 282.96 → 2.010 |
| 128 | ½ | 32572 → 32486 | 86 | 2 | 8.16 × 10⁻⁵ → 0.51504 | 164.21 → 2.000 |
| 256 | 0 | 130120 → 129944 | 176 | 2 | 5.67 × 10⁻⁸ → 0.50383 | 6403.49 → 2.000 |
| 256 | ¼ | 130119 → 129944 | 175 | 2 | 3.76 × 10⁻⁵ → 0.50624 | 837.99 → 2.000 |
| 256 | ½ | 130118 → 129944 | 174 | 2 | 1.76 × 10⁻⁵ → 0.50519 | 367.27 → 2.236 |
| 384 | 0 | 292638 → 292379 | 259 | 2 | 3.00 × 10⁻⁶ → 0.50696 | 862.14 → 2.169 |
| 384 | ¼ | 292634 → 292376 | 258 | 2 | 3.35 × 10⁻⁶ → 0.50080 | 2936.39 → 2.000 |
| 384 | ½ | 292638 → 292378 | 260 | 2 | 7.94 × 10⁻⁶ → 0.50021 | 536.98 → 2.000 |
| 512 | 0 | 520126 → 519778 | 348 | 2 | 2.27 × 10⁻⁷ → 0.50049 | 3201.75 → 2.137 |
| 512 | ¼ | 520130 → 519778 | 352 | 2 | 8.83 × 10⁻⁸ → 0.50039 | 4915.12 → 2.166 |
| 512 | ½ | 520128 → 519788 | 340 | 2 | 1.98 × 10⁻⁶ → 0.50017 | 1007.55 → 2.136 |

Across 11 resolutions, three phases and all three square placements, no group exceeded three pieces or 1.5 h². Twelve layouts each used one two-crossing path. B after grouping stayed below 2.742.

## Reproduce

Run `blood test --release -k "piece groups"` for the [adversarial checks](../pkg/flow/cut/groups_cases_tests.blood) and short blade runs. The checks include two thin parallel channels in the same squares, a forbidden third crossing and a missing internal aperture in a group with no external links.

<details>
<summary>Repeat all 99 layouts</summary>

From the workspace root with Blood on PATH, use this bounded test. Only the copy under `target` enables test output. The shifts are in cell widths, first on pressure squares, then pitch and axial velocity squares.

```sh
(
set -eu
export BLOOD_THREADS=1
unset BLOOD_DB
mkdir -p target
d=$(mktemp -d "$PWD/target/groups.XXXXXXXX")
echo "$d"
mkdir "$d/pkg"
cp -R pkg/math pkg/flow "$d/pkg/"
awk '{print} /    caps: / {print "    test_caps: [.Stdio]"}' pkg/flow/package.blood > "$d/pkg/flow/package.blood"
cd "$d"
printf 'Workspace { members: ["pkg/math", "pkg/flow"] }\n' > workspace.blood
cat > pkg/flow/cut/sample_tests.blood <<'EOF'
namespace bw.flow
test "measure group geometry" {
    provide { std.sys.SystemStdio } {
        for n in [16u64,24,32,48,64,96,128,192,256,384,512] {
            for phase in [0.0f64,0.25,0.5] {
                for shift in [bw.math.Vec2.zero(),bw.math.Vec2.new(0.5,0.0),bw.math.Vec2.new(0.0,0.5)] {
                    let g = open_blade_offset(station_case(n,phase),32,shift)?
                    let r = piece_groups(g)?
                    validate_piece_groups(g,r)?
                    let stats = group_check(g,r)
                    std.sys.Stdio.eprintln("n=$n phase=$phase shift=${shift.x},${shift.y} ${std.json.encode(stats)}")
                }
            }
        }
    }
}
EOF
nice -n 13 blood test --release -k "measure group geometry" --timeout 40 --show-output
)
```

</details>
