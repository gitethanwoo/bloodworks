# Compare desk fans at the same breeze

**The physical trial is pending.** This command analyzes a supplied run log. No desk-fan measurements ship here. Neither the fan geometry nor the FAN-01 flow model predicts these sound levels.

```sh
blood build fan.bench.main --release -o ./target/fan-bench
./target/fan-bench --template > trial.csv
# Fill trial.csv with direct repeats, retaining the header.
./target/fan-bench trial.csv > comparison.json
```

The template contains only the header. Keep both files with the instrument logs and setup record. The [tests](../app/fan/bench/bench_tests.blood) include a synthetic example and deliberately bad inputs. Run them with `blood test --release -k "fan bench"`.

## Plan the trial

1. Give each as-built revision a unique `build` ID. Record the rotor arrangement, measured deviations, drive, grille, mounting and control settings. Choose a common target speed **before** collecting trials. Use pilot runs to find one fixed `setting` per build. Leave those pilots out of the comparison.
2. Give the setup a single ID tied to a dated record of the room, nearby surfaces, fixture, outlet orientation and height, USB source and metering point, instruments, calibration checks, error budgets, probe and microphone positions. Keep all these conditions fixed. Record ambient temperature and humidity on each run.
3. Measure air speed at the **outlet centerline 500 mm downstream**, along the actual fan axis even when tilted. Place the microphone 500 mm horizontally to the right of the outlet center as seen facing the outlet, outside the jet. Keep probe noise, reflections, unrelated drafts and vibration from contaminating the comparison.
4. Take at least three complete pairs, reversing the order each pair (`AB BA AB BA …`). Start each run independently and allow the fan to settle. Use the same duration for all windows. Record fan-off background immediately before and after each trial. During the steady fan-on window, record mean axial air speed, mean USB input in watts and the meter's A-weighted equivalent sound pressure level (LAeq). Use mean instantaneous electrical power, including controls. A product of separate average voltage and current readings can miss correlated fluctuations.
5. Keep all runs in acquisition order. Use a unique `run` ID linked to the original logs. Adjacent samples of one run, interpolation between speeds and simulated points cannot substitute for repeats. Document failed runs and repeat a series if its conditions change. Software can check declarations and duplicates but cannot establish independence or calibration.

## Fill in the CSV

Use the exact header, one unquoted row per run, UTF-8, LF or CRLF, at most 256 KiB. Use plain nonnegative decimal numbers with up to six fractional digits. No spaces, signs, exponents or unit labels. IDs are case-sensitive, 1–64 ASCII letters, digits, dots, underscores or hyphens, starting with a letter or digit.

| Columns | What to record |
| --- | --- |
| `kind` | `measured` for direct records or `synthetic` for software tests. Use a single kind throughout. |
| `setup,run,build,setting` | IDs from the trial record. The first two rows define builds A and B. |
| `target_m_s,probe_mm,mic_right_mm,seconds` | One target, both distances 500 mm, equal windows of 30–3600 s. |
| `room_c,rh_pct` | Temperature in °C (0–50) and relative humidity in percent (0–100). |
| `speed_m_s,usb_w` | Positive means. This tool handles target and measured speeds up to 30 m/s and inputs up to 250 W. |
| `on_laeq_dba,before_laeq_dba,after_laeq_dba` | Three LAeq readings in dBA (0–140), including background in the on reading. |
| `bound_m_s,bound_w,bound_db` | Positive absolute error bounds for each reading in its own units. Use common bounds covering every run, including resolution, calibration and placement effects. The power bound must be below every reading. |

## Read the result

These are project screening choices. The entire speed interval of **every run**, including its error, must lie within ±2.5% of target. The two builds’ speed ranges, expanded by their errors, must overlap. The maximum spans across the series are 2 °C, 5 percentage points of humidity and 2 dB across all off readings. Each on level must exceed both backgrounds by at least 6 dB even after subtracting the on error and adding the off error.

For an LAeq reading `L`, let `E(L) = 10^(L/10)`. Assuming uncorrelated sound and a stable background, compute `E(on) − (E(before) + E(after))/2` for each run. Average the resulting energies across equal windows and apply `10 log10` once. The [FHWA Noise Measurement Handbook](https://www.fhwa.dot.gov/ENVIRonment/noise/measurement/handbook.cfm) gives the background subtraction formula in Equation 4-2 and describes energy averaging in §8.6.1. We always subtract background and use our own acceptance limits.

For the low sound bound, pair the lowest plausible on level with the highest plausible off level of the two. Reverse those extremes for the high bound. This assumes the background during the run stayed within the two off readings expanded by their errors. For speed and watts use arithmetic means and the individual value ± its bound. Each build's `low` and `high` cover **all repeats**. These ranges do not quantify population confidence or remove residual speed mismatch.

The JSON reports second minus first. Negative differences favor the second build for that metric. The ID of the lower-reading build appears only if the full ranges separate by **more than 1 dB** for sound or **more than 0.01 W** for input, evaluated separately at six decimal places. An unresolved metric is `null`. A trade-off can resolve both metrics without identifying an overall winner. One listening position and a point speed say little about tonality, perceived comfort, total flow or performance elsewhere.

Exit 0 covers a resolved comparison, help or the template. Exit 2 indicates wrong arguments, 3 insufficient or inconclusive evidence, and 4 an unreadable or malformed file. A valid comparison with an unresolved metric still writes JSON and exits 3. Check the exit code, the `kind` and the original records before drawing conclusions.
