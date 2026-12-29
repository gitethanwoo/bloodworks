# Checking a purchased part

The parts library checks a saved entry against a **specific supplier option**. It runs offline. Confirm current availability, the exact variant and the required fit before ordering. “Stocked” is a local stocking policy and “Outsource” describes how the part is obtained.

```sh
blood build library.main -o target/library
target/library find Holo-Krome 76066
target/library supplier "M4 × 14 cap screw"
target/library audit "608 bearing"
target/library audit "M4 nut"
```

`audit` returns JSON with the saved name, size, status and evidence. `evidence.origin` and `revision` identify the drawing data. For a verified entry, `evidence.offer` identifies the supplier, SKU, source document and page, document revision, review date, checked dimensions and ratings. `supplier` returns that offer or exits 1. A missing entry means **no match in the reviewed local table**. A provider may sell other sizes.

## Reviewed on 2026-12-29 UTC

Toolbox 10 contains **2,690 standard entries**. The following 203 have reviewed supplier options. The other 2,487 are unverified. They include 624 O-rings, 75 taper pins, 18 quick-release pins, 13 rivet nuts, 34 press-fit nuts and 43 sealing washers from a shop's tables, and 35 thumb screws, 7 flange nuts, 108 spring pins, 140 shims and 7 rod ends. These families identify their local source and standard. Some flange, pin, shank and rod end features are estimates.

| Scope | First-party references | Fields checked |
|---|---|---|
| 151 Holo-Krome alloy-steel cap screws, M2–M12, through 120 mm | [9702604HK WF_712001, 2023, pp. 22–23](https://www.holo-krome.com/uploads/7/2/7/5/72754089/2023-hk_9702604_holokrome_gencat_web.pdf#page=22) and [HK.M.SHCS.4762.12.9.BO rev 00, 2019-01-07, p. 1](https://www.holo-krome.com/uploads/7/2/7/5/72754089/metric_socket_head_cap_screw.pdf#page=1) | ISO 4762, property class 12.9, exact under-head length and product code, thread, pitch, key, head diameter limits, maximum height and minimum socket depth |
| 41 open NSK ball bearings | [E1103d 2025 B-10 Part C, C020–C026](https://www.nsk.com/content/dam/nsk/common/catalogs/ctrgPdf/bearings/e1103c_partc.pdf#page=11) and [C058–C060](https://www.nsk.com/content/dam/nsk/common/catalogs/ctrgPdf/bearings/e1103c_partc.pdf#page=30) | Bare designation, bore, outside diameter and width in mm, basic radial dynamic Cr and static C0r in N |
| 11 open NSK bearings, 6700–6710 | [3701 2026 A-11, PDF p. 3](https://www.nsk.com/content/dam/nsk/jp/ja/catalogs/pdf/bearings/3701.pdf#page=3) and [English E3701 2026 Z-11](https://www.nsk.com/content/dam/nsk/common/catalogs/ctrgPdf/bearings/e3701.pdf#page=3) | Same bearing fields. The Japanese edition explicitly labels mm and N. Width is 3 mm for the open 6700 and 4 mm for the sealed version. Only the open row is covered. |

Only the named option carries these ratings. Cr and C0r are basic bearing ratings. A design still needs a load case, life and fit checks. The bearing bevels, internal features and recesses are schematic. The cap screw uses a plain shank and nominal head diameter. For M4 the model uses 7 mm and the supplier permits 6.78–7.22 mm. Check clearance at the upper limit. Hole sizes and installation instructions remain outside the check.

## Comparing the printed enclosure and actuator inserts

**The actuator's M4 fixing bore is 0.1 mm smaller than the CNC Kitchen drawing.** The M3 example matches the listed length, outside diameter, bore and minimum wall. Both samples remain unverified. Neither insert has a joint rating in this drawing.

The product pages give the manufacturer numbers. Page 2 of [Dimensions & Design Guidelines](https://cnckitchen.com/s/CNCKitchen_Heat-Set-Insert-Dimensions-and-Design-Guidelines.pdf#page=2) gives the following dimensions in mm. Blind holes require at least L + 1 mm depth. The sheet has no printed revision. The [store copy](https://cdn.shopify.com/s/files/1/0654/4821/4767/files/Poster_Dimensions-Guidlines.pdf?v=1751444185#page=2) has file version `1751444185` and a PDF modification date of 2025-06-30. Both copies had the same digest on 2026-12-29.

| Candidate | Length L | Outside D1 | Bore D2 | Min. radial wall W | Min. blind depth | Sample bore |
|---|---:|---:|---:|---:|---:|---:|
| [TC-M3x5.7](https://cnckitchen.store/products/heat-set-insert-m3-x-5-7-100-pieces) | 5.7 | 4.6 | 4.0 | 1.6 | 6.7 | 4.0 |
| [TC-M4x8.1](https://cnckitchen.store/products/heat-set-insert-m4-x-8-1-50-pieces) | 8.1 | 6.3 | 5.7 | 2.1 | 9.1 | 5.6 |

Use `library audit NAME --blind-hole BORE DEPTH WALL LEAD` for a straight blind hole. Supply the straight bore diameter, total depth from the face, least remaining radial wall and radial width of the 45° lead in mm. Use `-` for an unknown wall. The command compares the model and your inputs independently. It reads no design geometry and saves no measurements.

```sh
target/library find CNC Kitchen
target/library audit "M3 × 5.7 heat-set insert" --blind-hole 4 6.7 1.5 0.3
target/library audit "M4 × 8.1 heat-set insert" --blind-hole 5.6 10 - 0
```

These are nominal inputs for the default printed versions, before print compensation. Recheck them for an edited design. See the enclosure [dimensions](../app/enclosure/params.blood) and [bores](../app/enclosure/base.blood), and the actuator [layout](../app/actuator/layout.blood) and [bores](../app/actuator/housing.blood).

| Location | Thread | BORE DEPTH WALL LEAD | What to review |
|---|---|---|---|
| Enclosure lid post | M3 | `4 6.7 1.9 0.3` | Lead at mouth |
| Enclosure board standoff | M3 | `4 6.7 1.5 0.3` | 1.8 mm along the bore, 1.5 mm at the mouth |
| Actuator retainer | M3 | `4 7 - 0` | Check minimum surrounding wall |
| Actuator cap screw | M3 | `4 8 - 0` | Check minimum surrounding wall |
| Actuator encoder board post | M3 | `4 8 1.9 0` | Nominal match |
| Actuator front fixing | M4 | `5.6 10 - 0` | Bore mismatch. Check surrounding wall |

The enclosure's [boss check](../app/enclosure/checks_make.blood) excludes the mouth. This comparison conservatively includes it. The board standoff radius is 3.8 mm, leaving 3.8 − 2.0 − 0.3 = 1.5 mm there. The drawing shows a straight opening and gives no separate bevel limit. Review that edge before treating the 1.6 mm straight-wall criterion as sufficient.

`audit` returns a report even on disagreement. Read `insert_comparison.status` for `mismatch`, `needs_review` or `nominal_match`, and inspect both `differences` and `review`. Missing hole data always requires review. The top-level status remains `unverified` and `supplier` refuses both samples. In Blood use `Metric.insert_drawing()` and `Insert.compare_blind()`.

These checks assume heat installation in printed thermoplastic. Follow the [maker's guide](https://cnckitchen.com/blog/tips-and-tricks-for-heat-set-inserts) and test coupons with the same PETG-CF, print orientation, walls, infill and printer settings. Confirm the resulting bore and screw engagement, then test joint strength for the application. The table gives no process tolerance, pull-out load or torque rating. The workflow excludes milled tapped holes and bonded resin inserts.

## Selecting a length

- `Metric.cap_stock()` and `Metric.cap_supplier(length)` use exact Holo-Krome pairs. The table has SKU 76066 for M4 × 14 and no row for M4 × 18. It does not interpolate between lengths. `Bearing.supplier()` requires the designation and all three envelope dimensions to match.
- `Metric.catalog_lengths(head)`, `order`, the screw constructors and the library cover both the preferred series and additional checked lengths. `Metric.lengths` and `shortest` keep the preferred series for automatic design choices. A legacy Zoro reference in an order string remains unverified even when a separate Holo-Krome option is listed.
- `is_sold` tests local catalogue membership only. Legacy entries from standards, remembered values, bd_warehouse, historical shop lookups and example inserts remain available for drawings and fail the strict supplier check. Threaded rod can be cut from a longer listed piece.

## Existing libraries

Toolbox 10 refreshes older libraries once, including both version 7 layouts. It adds the evidence column where missing and keeps imported STEP files, citations, user edits, IDs and placements. A same-name user part wins over an incoming standard entry. An old size override stays visible but loses supplier verification until its catalogue size is restored. Choose another entry to change size. A retired standard part with edits or placements remains available for reference. A new placement requires a current size. Placement notes carry the supplier code and revision or an unverified warning.

For an imported part, `target/library cite NAME DOCUMENT REVISION` records the user's reference without certifying the part. Both arguments are required. The default database is in the home folder. Set `BLOODWORKS_LIBRARY` to a path under `target/` for a disposable test.

## Rechecking the sources

The compiled values live in [holo_krome.blood](../pkg/parts/holo_krome.blood), [nsk.blood](../pkg/parts/nsk.blood) and [insert_drawings.blood](../pkg/parts/insert_drawings.blood). The manufacturer's catalogue title and PDF revision take precedence over a file name, especially NSK's `e1103c_partc.pdf`. Compare downloaded files with these SHA-256 digests using `shasum -a 256`. If a revision changes, check individual rows again and update the review date. Increment `TOOLBOX` for changes to saved entries. Insert comparisons are computed on demand. Run `blood test --release -k supplier`.

| File | SHA-256 |
|---|---|
| 9702604HK | `ff44b6ae17e4434363a12bec479af8e1f751b4c261bb415591158c39fc927b00` |
| HK.M.SHCS.4762.12.9.BO | `21beed6a2f93cb0f5647e6fd1953dacd91af486c20f03f264bbf4146985f9e5f` |
| E1103d Part C | `3c1acfda536bb6a77487d1fcf6812618e31c62582fb20089659d20b7af07a6e2` |
| 3701 Japanese | `0797693c155cdcc54a26a4f5f4358e5c8a3f432132a90a2e31a16ec37910c3bb` |
| E3701 English | `d4b41b1c58d264b41310c81161b1236092798b742c652d59f481989b8cda9dc1` |
| CNC Kitchen Dimensions & Design Guidelines | `899ae9ae86921f6e5214883fea252cb536b8158b7c51968a4f447a202c91c706` |
