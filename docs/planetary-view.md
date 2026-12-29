# Review the planetary stage

From the repository root, run `blood run view.main --release -- planetary.show`. Open the local address it prints, then **Design Dimensions**.

Change **Sun teeth** from 24 to 30. The stage still has three 18-tooth planets, each now 48 mm from the sun axis. The housing grows to fit the larger ring. Change **Sun and planet width** from 16 to 12 mm to see how the stage fits in less axial space. Each planet now takes one bearing. **Exploded View** separates the rows above and below the low carrier plate, following [the stage drawing](../app/planetary/pictures.blood). For the actual insertion sequence, see [assembly moves](../app/planetary/order.blood).

| Editable key | Allowed values | Source default |
| --- | --- | --- |
| `sun_teeth` | 21, 24, 27, 30 teeth | 24 |
| `width` | 12, 14, 16, 18, 20 mm | 16 mm |

The sun changes in steps of three to keep the three planets evenly spaced. The ring has 36 more teeth than the sun and a face 1 mm wider than the planets. The 12 and 14 mm widths take one bearing per planet, the other widths take two.

| Result | Default | 30 teeth and 12 mm |
| --- | ---: | ---: |
| Reduction | 3.5× | 3.2× |
| Ring teeth | 60 | 66 |
| Sun to planet centres | 42 mm | 48 mm |
| Housing diameter without lugs | 136 mm | 148 mm |
| Base to lid top | 54.15 mm | 50.15 mm |
| Named solids | 46 | 43 |

## Repeat an edit offline

```sh
blood run planetary.show.main --release -- --params
blood run planetary.show.main --release -- --params --set sun_teeth=30 --set width=12
blood run planetary.show.main --release -- target/stage.model --set sun_teeth=30 --set width=12
```

The [parameter interface](parameters.md) lists the current layout without building solids. The model uses the [stage itself](../app/planetary/stage.blood) and the [solved poses](../app/planetary/motion.blood) at zero carrier angle, as in the assembly STEP file. Its checks cover the stage solids, gear meshes by formula and static fits. Library additions supplied with `--with` are outside those checks.

All 20 combinations wrote complete models in an offline release run with `BLOOD_THREADS=2`. Builds took 1.82–2.10 seconds each and used up to 129 MiB of resident memory, excluding compilation. [Tests](../app/planetary/show/show_tests.blood) compare the placed triangles, colours and names to the design, check the three bearing seat axes and reject a deliberately loose seat.

## Inspect and export

Use the same settings in the existing engineering command for the full turn, backlash, load, tolerance, printing and assembly checks, report and STEP exports.

```sh
blood run planetary.main --release -- target/stage-check --set sun_teeth=30 --set width=12
```

A successful preview establishes the static geometry only. Read the inspection report before relying on a change. The viewer omits STEP export and print sheets. The design command and its wider set of parameters stay unchanged.
