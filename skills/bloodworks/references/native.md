# Model an original part or assembly

Use `bw project describe blood` for a minimal start or read [the drilled mount](../examples/mount.blood) for a helper, two cuts and measured hole spacing. Work in the user's directory. For a new job, create `DIR/design.blood` with this entry point.

```blood
namespace design

pub fn build(mut d: bw.design.Design) needs { std.tasks.Tasks } fails { bw.solid.Error } {
    d.title = "Foot"
    d.y_up = false
    let width = d.mm("width", 32.0, 20.0, 80.0, 0.5)?
    let body = bw.solid.Solid.block(width: width, depth: 16.0, height: 6.0, corner: 2.0)?
    let (lo, hi) = body.mesh().bounds()
    d.check("stock thickness", hi.z - lo.z, 5.9, 6.1, "mm")
    d.part("foot", body, fdm: true)?
}
```

```sh
bw project run DIR
bw project edit DIR --expect REVISION --set width=40
bw project handoff DIR --expect NEW_REVISION --out foot.zip
```

- **Lookups.** Get signatures, defaults and result fields together with `bw catalog --batch Solid.block Solid.cylinder Solid.cut Solid.inspect "hole positions"`. Ask for one name to read its documentation. Use `bw catalog Sketch.` for names, `bw catalog Sketch.rev` for a prefix or `bw catalog Support.Fixed` for a variant. A familiar term like `bw catalog Workplane` can suggest an example.
- **Shape.** Write ordinary Blood in one UTF-8 file up to 1 MiB. Use qualified `bw.*` names. Propagate failures even on a helper's final expression, e.g. `body.cut(tool)?`. To pass a borrowed string into an owned option, use `name: label.clone()`. Type a floating literal explicitly if needed, e.g. `2.0f64.sqrt()`. The project supplies the workspace, exporter and viewer.
- **Joints.** The [pivoting arm](../examples/hinge.blood) uses `Assembly.revolute` to line up two bores and put their seats together. For a driven hinge, specify the two references that define zero and check the solved angle. STEP records the chosen pose. To check the path, look up `bw catalog "clearance during motion"`.
- **Dimensions.** `d.mm(key, initial, min, max, 0.1)?` declares a writable dimension in mm. Use each lower-case key once. The default, maximum and edits must lie on the grid from the minimum. Imagine a likely edit and derive the geometry that should follow it. For example, widening a slot around a stock tab changes the clearance while the tab stays fixed. Check independent limits with `d.check("name", measured, low, high, "mm")` (inclusive). Step and unit are optional positional arguments. Omit them for 0.1 and `"mm"`. Measure the resulting shape where possible.
- **Parts.** Add one closed solid per `d.part` in assembly order and final coordinates. Use unique lower-case filenames without extensions, starting with a letter, e.g. `"base_1"`. Optional arguments include `colour: [0.7, 0.5, 0.3]` and `clear: true`. The first part stays fixed. Give each later part an `insert:` vector toward its final seat, e.g. `bw.solid.V3.Y.scale(-1.0)`. For a required range of closest surface distances, call `d.gap("base", "pin", 0.2, 0.5)`. The project checks overlaps and straight insertion on both the design and the imported STEP.
- **Print.** Set `fdm: true` on each part intended for upright FDM printing. This runs the default wall, gap, overhang, bridge and bed-contact checks. The default up vector is +Y. Set `d.y_up = false` for +Z. This selects the review camera and print checks. It leaves the coordinates in the files unchanged. Check actual orientation in the slicer. Without `fdm`, a pass covers geometry and file checks only, plus explicitly requested checks.
- **Revisions.** `run DIR` reads working `DIR/design.blood`, falling back to the saved copy when absent. `new DIR --source FILE.blood` or `run DIR --source FILE.blood` takes an explicit file. `edit --set` and `check` use the saved source. Overridden values carry across matching keys. Returning a value to its default releases the override. Each revision records its own source and inputs. Undo moves the history pointer and leaves your working file alone. To change the source from a handoff, copy the current revision's `design.blood` to the project root, edit there and use `run`.
- **Execution.** Review code before compiling it. A native build needs Blood 0.0.25, reported by `bw project doctor`. The build function receives a task pool and no host I/O capabilities. This is compiled code, with no OS sandbox guarantee. Status, undo, redo, handoff and the offline review work without running it.
