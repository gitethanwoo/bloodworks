// Run from the repository root with osascript -l JavaScript app/pages/axes_tests.js.
// Only the camera math, up to the first DOM lookup, runs in JavaScriptCore.
function run() {
  ObjC.import('Foundation');
  const script = ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError('app/pages/page.js', $.NSUTF8StringEncoding, null));
  const math = script.split('\nconst $ = ')[0];
  const camera = Function(math + '\nreturn camera;')();
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const check = (ok, why) => { if (!ok) throw Error(why); };

  // The same asymmetric point is 7 right, 5 above and 3 behind the centre in
  // both designs. Turn that displacement horizontally, then tilt vertically.
  const cases = [
    { y_up: true, mid: [12, -4, 8], point: [19, 1, 5], vertical: [0, 1, 0] },
    { y_up: false, mid: [-12, 8, -4], point: [-19, 5, 1], vertical: [0, 0, 1] },
  ];
  let count = 0;
  for (const design of cases) for (const [w, h, zoom] of [[800, 400, 1], [320, 640, .4], [512, 512, 2]]) {
    for (const turn of [0, .65, Math.PI / 2, -Math.PI / 2, Math.PI]) for (const tilt of [0, .42, 1.55, -1.55]) {
      const { mid, point, vertical } = design, size = 40;
      const frame = camera(design, { mid, size, turn, tilt, zoom }, w, h);
      const x = 7 * Math.cos(turn) + 3 * Math.sin(turn), z = 7 * Math.sin(turn) - 3 * Math.cos(turn);
      const y = 5 * Math.cos(tilt) - z * Math.sin(tilt), depth = z * Math.cos(tilt) + 5 * Math.sin(tilt);
      const scale = Math.min(w, h) * zoom / (size * 1.04);
      const where = [x * scale / w, y * scale / h, -depth / (size * 2.2)];
      const label = JSON.stringify({ y_up: design.y_up, turn, tilt, w, h, zoom });
      for (let i = 0; i < 3; i++) {
        const terms = [...point, 1].map((p, k) => p * frame.cam[4 * k + i]);
        const got = terms.reduce((a, b) => a + b);
        // The matrix sent to WebGL rounds its four coefficients to float32.
        const bound = terms.reduce((sum, t) => sum + Math.abs(t), 0) * 2 ** -23;
        check(Math.abs(got - where[i]) <= bound, 'Projection ' + i + ' ' + label);
      }
      check(dot(frame.vertical, vertical) === 1, 'Vertical ' + label);
      check(dot(frame.out, vertical) === Math.sin(tilt), 'Orbit ' + label);
      const key = (Math.sin(tilt) + .5 * Math.cos(tilt)) / Math.hypot(1, .5, .45);
      check(Math.abs(dot(frame.key, vertical) - key) <= 4 * Number.EPSILON, 'Light ' + label);
      count++;
    }
  }
  return count + ' static camera checks passed';
}
