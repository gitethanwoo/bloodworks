# Grown shapes

`bw.grow` finds a shape instead of drawing it. You say where the part may be, what holds it, what pushes on it and what it may weigh. It answers with the stiffest shape it can find. Other programs call this generative design or topology optimization.

```sh
blood run shelf.main --release -- 144     # race 144 starts, check the winner, leave target/bracket.stl and three stress pictures
blood run view.main --release -- shelf.show
```

## The shelf bracket

[`app/shelf`](../app/shelf/bracket.blood) grows a bracket for one wall stud with two screws, one above the other. It reaches 200 mm out, is 144 mm high and 32 mm wide, and weighs 80 g in carbon-filled PETG. The loads are 200 N along the shelf, 150 N on its front edge and 50 N sideways there. The way of a screwdriver to both screws stays open.

On an M5 Ultra with 36 cores the race takes 24 s, the part and its mesh about 7 s with the finalists that were passed over, and the check of the three loads 14 s.

| Load | Work on cubes, N mm | Work on tetrahedra, N mm | Most it gives, mm | Largest stress, MPa |
| --- | --- | --- | --- | --- |
| Full shelf | 42.0 | 39.5 | 0.34 | 9.1 |
| Leaning on the front | 67.4 | 62.2 | 0.49 | 14.8 |
| Bumped sideways | 102.1 | 113.1 | 2.48 | 38.3 |

The tetrahedra follow the finished skin, and `bw.fea` solves them. That solver shares no code with the one that grew the part. The material yields at 52 MPa along its layers and at less across them, so the sideways bump leaves little in hand. The peak of 38 MPa is in one small notch and has not been checked on a finer mesh. The upper screw is pulled with 360 N at most.

## The folded bracket

[`app/shelf/folded.blood`](../app/shelf/folded.blood) is the same job for a sheet shop: one piece of 5052-H32 aluminium, 0.187 inch thick, with a flange on the wall and one under the shelf. The web between them is grown, and stays the same all the way through (`Job.through`). `blood run shelf.cut.main --release` leaves a DXF of the flat piece and a STEP of the folded one in `target`, in 12 s.

- `Growth.contour` traces the web, and `bw.flat.arcs_through` turns the trace into arcs that flow into each other. So the DXF and the STEP hold the same true arcs and planes, not facets.
- `bw.flat.Stock` has SendCutSend's bend radius, deduction and distances, as published on 2026-12-30. `Pattern.check` refuses gaps too near a bend, strips and holes too small for the sheet, and legs too short to bend.
- The strips beside the bends are kept solid, because the tool needs them.

It weighs 323 g and is 204 mm deep, 152 mm high and 38 mm wide.

| Load | Most it gives, mm | Largest stress, MPa |
| --- | --- | --- |
| 445 N along the shelf | 2.5 | 95 |
| 222 N on the front edge | 2.0 | 61 |
| 50 N sideways there | 6.1 | 73 |

A finer mesh changes these stresses by less than 1%. The sheet yields at 193 MPa. The upper screw is pulled with 470 N. The flanges are on one side of the web, so the load twists it, and that is most of what it gives. The cubes see only 60% of that work here, because two of them across a sheet bend too stiffly: trust the tetrahedra. Twelve starts all ended in nearly the same web.

With less to spend it turns into a strut and a corner: `-- 12 265 8` weighs 248 g and carries the same loads at 121 MPa. By Euler's formula its strut (7.6 by 4.7 mm, 190 mm long) buckles at about the load it has if its ends could turn freely, and at four times that if they could not turn at all. The truth lies between, and was not calculated.

## How it works

1. Every cube has a density. One solve per load tells for all cubes at once how much stiffer the part would be with more in each, and material moves to where it does most (SIMP with optimality criteria).
2. Densities are smoothed over the thinnest arm wanted and then sharpened, more so each round, until cubes are full or empty.
3. The equations are solved by conjugate gradients with a multigrid. The finest cubes store no matrix: a brick has three mirrors, which leaves 72 numbers of its 576.
4. `Race` starts many growths. Half are dropped half way and half of the rest at three quarters. The best that differ from each other go on to finer cubes.
5. The skin runs through the smoothed densities, is evened out, and is cut by the walls of the room and the holes.

Each growth only walks downhill, so where it starts decides where it ends. On 68 brackets the best gave way a quarter less than the worst.

**When can a loser be told?** The same 68 were all run to the end on finer cubes. A quarter of the way in, their order said nothing about the final order (rank correlation -0.24). Half way it was 0.49, at three quarters 0.85, and at the end of the rough cubes 0.89. The later winner was 57th of 68 at a quarter, 16th half way and first from three quarters on. Dropping anyone earlier than half way would be a guess.

## What it was held to

- Michell proved in 1904 how stiff an arm from a wall can be at best: two bars at 45°. Given only the wall and the load, the growth finds those two bars and comes within 6.4% of his limit.
- A bar of bricks bends as Timoshenko's formula says, within 2% with eight bricks across.
- A shape that falls apart into pieces is refused, not returned as its largest piece.

## What is missing

- **Least thickness.** Three of the first four finalists had a wall under 0.8 mm somewhere and were passed over. Softening the skin more made it worse. The cure is to grow a thinner and a thicker version of each shape along with it, so that no thin wall pays.
- **Stress.** It looks for stiffness only. Stress is checked afterwards and does not steer.
- **Printing.** Overhangs and the direction of the layers do not count yet.
- **Shelf screws.** The printed bracket has no holes for the shelf. The folded one does.
- **Editable surfaces.** Except for plates, the part is a fine mesh with true flats and holes. It can be printed and cut, but its grown faces are not smooth CAD surfaces and there is no STEP file.
