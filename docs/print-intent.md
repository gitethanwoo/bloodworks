# From design inputs to an inspection record

Give `pages.write` or `pages.files_of` a list of [requirements](../pkg/sheet/intent.blood). Each `Intent.part` matches one part number, or the exact grouped name when there is no number. Every copy shares the same requirements. A missing key, duplicate key or conflicting procurement designation stops the export.

The [bored plate fixture](../app/pages/intent_tests.blood) uses two copies of a plate and three purchased shims. An example for a plate with a 6 mm bore follows. The values are test inputs.

```blood
let plate = bw.sheet.Intent {
    part: "P-01", revision: "B3", supply: .Make
    general_mm: .Some(0.1), finish: "Ra 0.8 µm on pilot and seat"
    dimensions: [
        bw.sheet.Dimension {
            feature: "Bore", nominal_mm: 6.0, minus_mm: 0.0, plus_mm: 0.015
            faces: ["pilot side"]
        }
    ]
    datums: [bw.sheet.Datum { label: "A", face: "plate base" }]
    controls: [
        bw.sheet.Control {
            kind: .Parallelism, feature: "plate top", tolerance_mm: 0.025
            datums: ["A"]
        }
    ]
}
let kit = pages.write("kit", "Mount", pieces, facts, date, false, [], [plate])?
```

For a single drawing, put `intent: .Some(plate)` in `bw.sheet.Titles` and call `subject.sheet(titles)?`. For a purchase outside the model, pass a `bw.sheet.Kind` in `extra` with `which: []` and a positive `more` quantity. Give each purchase a distinct part key. An extra has no geometry, so references to model faces are refused.

- **Supply and revision.** Use `.Make` or `.Buy`. Existing `Made to order` stock and `Outsource` source designations still work. Other parts stay open. Revision belongs to the part and is independent of the drawing date.
- **Dimensions.** The general tolerance is symmetric and applies to other linear sizes. Individual deviations are nonnegative magnitudes in mm. Either side can be zero. The example allows 6.000 through 6.015 mm inclusive. One face names a cylinder for a diameter. Two parallel planes define a distance. The engine checks the nominal on every instance. A dimension without faces is marked “design only”.
- **Datums and controls.** Use the exact, unique names of surviving model faces, including any ` side` suffix. Datum labels are uppercase letters. Flatness takes no datum. Parallelism, perpendicularity and position take one to three ordered references. Position uses a cylindrical zone specified by diameter. Leaders connect the letter and numbered requirements to visible edges. A hidden feature that needs another view produces a drawing fault.
- **Finish.** Supply the treatment, scope and units as a shop instruction. The rendering material in `Piece.finish` has no effect. Text that the PDF font cannot print or the requirements table cannot fit stops the drawing.

## Read the kit

`index.html` distinguishes modelled parts from additional purchases. Open `decisions.html` for the assembly section and unresolved choices. The part page, SVG, PDF and inspection report use the same requirements. A purchased part with inspection specifications gets a drawing in the combined PDF even when its order size is known.

`inspection.html` is a printable worksheet. `inspection.json` decodes as `pages.InspectionReport`. Open inputs, drawing faults and readings outside limits are separate in both the report and the `Written` result. `Sheet.missing` lists open design fields. `Inspection.unmeasured` lists explicit dimensions and geometric controls without any recorded observation. A clear page alone provides no evidence of conformity.

## Record a measurement

Pass optional `readings` to either page function. To illustrate the format, the fixture uses this synthetic reading at the upper limit.

```blood
let sample = pages.Reading {
    part: "P-01", revision: "B3", specimen: "Lot 7"
    evidence: "CMM test record", feature: "Bore", observed_mm: 6.015
}
```

A geometric deviation also names its characteristic, for example `characteristic: .Some(.Parallelism)`, and uses the controlled face as `feature`. The [comparison](../app/pages/readings.blood) checks each reported value against the explicit limits. It rejects stale revisions, unknown features, duplicate observations of the same specimen and missing evidence. A result covers only the named check on that specimen. General tolerances, finish and datum setup still require review.

This is a limited, text-based GD&T schedule. It carries declared references and deviations. It does not reconstruct a datum reference frame, evaluate a point cloud, apply material-condition modifiers, certify standards compliance or approve a part for manufacture.

Run `blood test --release -k "print intent"` for the drawing, report and adverse cases. The [sconce test](../app/sconce/show/show_tests.blood) checks the offline links and purchase quantities.
