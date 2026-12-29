// From the repository root: osascript -l JavaScript app/view/client_tests.js
// Use the system WebKit and the real page, without a server, library or browser profile.
ObjC.import('AppKit');
ObjC.import('WebKit');

function fixture(stage) {
  const fail = why => { window.result = 'Failed: ' + why; };
  addEventListener('error', e => fail(e.message + ' at ' + e.lineno));
  addEventListener('unhandledrejection', e => fail(e.reason));
  const edit = { key: 'wall', min: 2.5, max: 3.5, step: .1, initial: 3 };
  const size = { name: 'Wall', group: 'Glass', unit: 'mm', value: stage === 1 ? 3.1 : 3, edit };
  const sizes = [size, { ...size, edit: null }, { ...size, edit: { ...edit, key: 'invalid', step: 0 } }];
  const piece = (name, way) => {
    const flat = n => ({ name: n, kind: 'plane', nums: [0, 0, 1, 0, 0, 0], tris: 1, area: 50, round: 40, exact: true });
    const faces = [flat('top'), flat('side')];
    const seams = [{ between: [0, 1], kind: 'line', nums: [0, 0, 0, 10, 0, 0], lines: 1, length: 10 }];
    return { name, way, faces, seams, colour: [.5, .5, .5], clear: false, mark: 'A', corners: 3, tris: 2, lines: 1 };
  };
  const parts = [piece('base', []), piece('arm', [0, 1, 0]), piece('glass', [0, 0, 1]), piece('nut', [0, -1, 0])];
  const model = { title: 'Shared title', parts, sizes, whole: [10, 12, 14], sharp: [true, false, true], y_up: true, astray: [], added: [] };
  const state = { design: stage === 2 ? 'other.show' : 'test.show', version: 1, busy: false, trouble: '' };
  const encode = () => {
    const text = new TextEncoder().encode(JSON.stringify(model)), padded = (text.length + 3) & ~3;
    const data = new ArrayBuffer(4 + padded + parts.length * (48 + 24 + 24));
    new DataView(data).setUint32(0, padded, true);
    new Uint8Array(data, 4, padded).fill(32).set(text);
    let at = 4 + padded;
    for (const p of parts) {
      new Float32Array(data, at, 12).set([-5, -5, 0, 0, 5, -5, 0, 0, 0, 5, 0, 0]);
      at += 48;
    }
    for (const p of parts) { new Uint32Array(data, at, 6).set([0, 1, 2, 2, 1, 0]); at += 24; }
    for (const p of parts) { new Float32Array(data, at, 6).set([-5, -5, 0, 5, -5, 0]); at += 24; }
    return data;
  };
  function rebuild(value) {
    size.value = value; state.version++;
    const glass = parts[2];
    glass.mark = 'B'; glass.faces.reverse(); glass.seams[0].between.reverse();
    parts.push(piece('cap', [1, 0, 0]));
  }
  if (stage === 1) rebuild(3.1);
  const mock = window.mock = { model, state, encode, orders: [], told: {} };
  // Let the optional parts tree finish starting after the model arrives.
  window.startTree = async hooks => {
    await new Promise(ready => { mock.start = ready; });
    const refresh = () => hooks.beforeStep({ setAssembly: text => { mock.tree = text; return true; } });
    refresh();
    return { refresh };
  };
  // Advance the real poller explicitly for deterministic build races.
  const later = window.setTimeout;
  window.setTimeout = (fn, delay) => { if (fn.name === 'rest') mock.rest = fn; else if (fn !== window.follow) return later(fn, delay); };
  window.fetch = async (path, request) => {
    if (path === '/state') {
      if (mock.down) throw Error('Disconnected');
      return { json: async () => ({ ...state }) };
    }
    if (path === '/model') {
      const model = encode();
      if (mock.race) state.version++;
      return { arrayBuffer: async () => model };
    }
    if (path === '/now' || path === '/looked') {
      const data = await request.body.arrayBuffer(), long = new DataView(data).getUint32(0, true);
      mock.told[path] = { ...JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long))), jpeg: new Uint8Array(data, 4 + long, 2).join() };
      return { ok: true };
    }
    if (path !== '/parameters') throw Error('Unexpected request ' + path);
    const order = JSON.parse(request.body);
    mock.orders.push({ request, order });
    if (mock.reject) return { ok: false, json: async () => ({ error: mock.reject }) };
    if (mock.lost) throw Error('Offline');
    rebuild(order.value);
    if (mock.early) await follow();
    return { ok: true, json: async () => ({ ...state, sizes }) };
  };
}

async function check(stage) {
  const assert = (ok, label) => { if (!ok) throw Error(label); };
  const same = (a, b, label) => assert(JSON.stringify(a) === JSON.stringify(b), label + ' got ' + JSON.stringify(a));
  const slider = () => document.querySelector('#sizes input[type=range]');
  const number = () => document.querySelector('#sizes input[type=number]');
  const status = () => document.querySelector('#sizes output').textContent;
  const fire = (el, type) => el.dispatchEvent(new Event(type));
  const key = name => number().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
  const pose = () => [cam.turn, cam.tilt, cam.far, cam.focus, chosen];
  const expected = [.75, -.25, 220, [3, 2, -1], { part: 'glass', at: [1, 2, 3] }];
  const redraw = () => load(mock.encode(), ++mock.state.version);
  const settle = () => new Promise(ready => setTimeout(ready, 0));
  mock.start(); await settle();
  function retained() {
    same(pose(), expected, 'camera or pivot');
    same([...hidden], ['base', 'arm', 'nut', 'cap'], 'new parts must remain outside isolation');
    assert(isolation?.part === 'glass' && $('isolate').getAttribute('aria-pressed') === 'true', 'isolation');
    assert(!$('sizes').hidden && number().valueAsNumber === 3.1, 'dimensions open and rebuilt');
    assert(!viewState.groups.assembly && viewState.groups.fasteners, 'parts tree groups');
    assert(mock.tree.split('\n').length === 1 && mock.tree.includes('shut'), 'selection must not reopen a folded group');
    assert(!$('apart').hidden && $('step').textContent === '2 of 4: glass' && spread === 2.5 / 6, 'step progress');
    assert(picked?.index === 1 && picked.face === 'top' && $('crumb-face').textContent === 'top', 'face rebound by name');
    assert(measured.length === 2 && measured[0].edge === 0 && measured[1].at === null, 'edge and face refresh');
    assert(!$('size').hidden && !$('size').textContent.includes('Clicked points'), 'measurements refreshed');
    paint();
    assert(gl.getError() === gl.NO_ERROR, 'WebGL draw');
  }
  // What was pointed at comes back in order, and asking changes nothing on the screen.
  async function lookedAt() {
    // The clock is moved by hand, for a page that nobody sees has slow timers.
    const real = Date.now, x = canvas.clientWidth / 2, y = canvas.clientHeight / 2, before = { ...cam }; let now = real();
    Date.now = () => now;
    const go = (x, y) => { now += 33; canvas.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true })); };
    // Pictures are made beside the page, so the page waits, but without a timer.
    const until = async (is, label) => { const end = performance.now() + 2000, line = new MessageChannel(); while (!is() && performance.now() < end) await new Promise(ready => { line.port1.onmessage = ready; line.port2.postMessage(0); }); assert(is(), label); };
    const rest = () => { now += 400; mock.rest(); };
    Object.assign(cam, { turn: 0, tilt: 0, far: 35, focus: [0, 0, 0] }); now += 200; paint();
    go(x, y); rest();
    await until(() => mock.told['/now']?.pointing.startsWith('base: ') && mock.told['/now'].jpeg === '255,216', 'the screen now');
    for (let i = 0; i <= 26; i++) go(x + 40 * Math.cos(i / 4), y + 40 * Math.sin(i / 4));
    mock.rest();
    // Two views at once: the second is where the screen stays, so it must be the one that is played back.
    now += 200; cam.far = 50; paint(); cam.far = 77; paint(); mock.rest(); Object.assign(cam, before); now += 200; paint();
    const replayed = [], marksOf = window.paintMarks; window.paintMarks = () => { replayed.push(cam.far); marksOf(); };
    const held = JSON.stringify([cam, [...hidden], spread, measured, picked]), count = painted.length;
    dispatchEvent(new CustomEvent('asked', { detail: `${now} 20 24` }));
    window.paintMarks = marksOf; assert(replayed.includes(77), 'the last view of a quick change: ' + replayed);
    assert(JSON.stringify([cam, [...hidden], spread, measured, picked]) === held && painted.length === count, 'asking changed the view');
    await until(() => mock.told['/looked'], 'an answer');
    const { text, jpeg } = mock.told['/looked'];
    assert(jpeg === '255,216' && /pointed at base: .* mm[^]*circled base/.test(text), 'the trail: ' + text);
    Date.now = real;
    document.documentElement.dispatchEvent(new Event('pointerleave'));
  }
  if (stage === 2) {
    assert(!picked && !measured.length && !hidden.size && !isolation && !spread && $('sizes').hidden, 'another design inherited state');
    assert(cam.turn === .65 && viewState.groups.assembly, 'another design inherited camera or tree');
    mock.down = true; await follow(); mock.down = false;
    mock.model.sizes[0].value = 2.9;
    await follow();
    assert(version === 1 && number().value === '2.9', 'reconnect with same revision number');
    mock.early = true;
    number().value = '3.2'; key('Enter'); await settle();
    assert(version === 2 && number().value === '3.2' && !slider().disabled && status().includes('saved'), 'poll arrived before POST');
    const retired = number();
    mock.state.version++; mock.race = true; await follow(); mock.race = false;
    assert(version === 2 && retired.isConnected, 'mixed model revisions');
    mock.model.sizes.push({ ...mock.model.sizes[0] }); await follow();
    assert(version === 4 && !slider() && !number(), 'duplicate edit keys must be read-only');
    retired.value = '3.3'; fire(retired, 'change');
    assert(mock.orders.length === 1, 'stale field submitted an edit');
    return;
  }
  if (stage === 1) {
    retained();
    $('isolate').click();
    same([...hidden], ['nut'], 'exit isolation restores earlier hidden set');
    const glass = mock.model.parts[2];
    glass.mark = 'C'; glass.faces[0].name = 'top';
    redraw();
    assert(!measured.length && picked?.whole && picked.part === 'glass', 'ambiguous face must fall back to part');
    $('isolate').click();
    mock.model.parts.splice(2, 1); redraw();
    assert(!picked && !isolation && hidden.has('nut') && hidden.size === 1, 'deleted isolated part');
    mock.model.parts.forEach(p => { p.way = []; });
    mock.model.y_up = false; redraw();
    same(cam.focus, [-3, -1, 2], 'axis change');
    assert(spread === 0 && $('apart').hidden && $('take').disabled, 'empty plan');
    return;
  }
  await lookedAt();
  $('list').click();
  assert(document.querySelectorAll('#sizes input').length === 2, 'only declared edits');
  const top = slider().getBoundingClientRect().top;
  for (const bad of ['', '3.6', '2.55']) {
    number().value = bad; fire(number(), 'change');
    assert(status().includes('Restored') && number().value === '3' && !mock.orders.length, 'invalid value ' + bad);
    assert(slider().getBoundingClientRect().top === top, 'validation moved the slider');
  }
  // The thumb came back to its starting value. The browser can omit both the
  // last input and change. The preceding preview must not survive release.
  slider().value = '2.8'; fire(slider(), 'input');
  slider().value = '3'; fire(slider(), 'pointerup'); await settle();
  assert(number().value === '3' && !mock.orders.length, 'abandoned drag left a draft');
  for (const event of ['pointercancel', 'lostpointercapture', 'blur']) {
    slider().value = '3.3'; fire(slider(), 'input'); fire(slider(), event); await settle();
    assert(slider().value === '3' && number().value === '3' && !mock.orders.length, 'draft survived ' + event);
  }
  slider().value = '3.3'; fire(slider(), 'input'); fire(slider(), 'pointerup');
  slider().value = '3.1'; fire(slider(), 'input'); await settle();
  assert(number().value === '3.1', 'late cleanup reset a newer drag');
  fire(window, 'blur');
  assert(number().value === '3' && slider().value === '3' && !mock.orders.length, 'window blur');
  number().value = '2.51'; fire(number(), 'input'); fire(number(), 'blur');
  assert(number().value === '3' && slider().value === '3' && !mock.orders.length, 'invalid typed draft on blur');
  choosePart('nut'); $('hide').click();
  choosePart('glass'); $('isolate').click();
  Object.assign(cam, { turn: 0, tilt: 0, far: 35, focus: [0, 0, 0] });
  const clientX = canvas.clientWidth / 2, clientY = canvas.clientHeight / 2;
  pick({ clientX, clientY: clientY + 5 * LENS * clientY / cam.far });
  pick({ clientX, clientY, shiftKey: true });
  assert(measured.length === 2 && measured[0].edge === 0 && picked.index === 0, 'click edge and face');
  number().value = '3.4'; key('Escape');
  assert(number().value === '3' && !mock.orders.length && picked.index === 0, 'Escape cancels typing only');
  $('take').click(); $('spread').value = '.3'; fire($('spread'), 'input');
  assert($('step').textContent === '2 of 3: glass', 'original step');
  Object.assign(cam, { turn: .75, tilt: -.25, far: 220, focus: [3, 2, -1] });
  chosen = { part: 'glass', at: [1, 2, 3] };
  Object.assign(viewState.groups, { assembly: false, fasteners: true });
  mock.reject = 'Rebuild refused <script> ' + 'The glass wall is too thin. '.repeat(8);
  number().value = '3.2'; fire(number(), 'change');
  await settle();
  assert(status().includes(mock.reject) && !number().disabled && number().value === '3', 'server refusal and recovery');
  assert(slider().getBoundingClientRect().top === top, 'long error moved the slider');
  mock.reject = ''; mock.lost = true;
  number().value = '3.2'; fire(number(), 'change');
  await settle();
  assert(status().includes('Could not confirm') && number().value === '3', 'network recovery');
  mock.lost = false;
  for (const n of ['2.9', '3', '3.3']) { slider().value = n; fire(slider(), 'input'); }
  assert(mock.orders.length === 2 && number().value === '3.3', 'drag must only preview');
  // A final change without a corresponding input must submit the thumb's value.
  slider().value = '3.1'; fire(slider(), 'pointerup'); fire(slider(), 'change');
  assert(number().value === '3.1', 'change used the old preview');
  assert(number().disabled && slider().disabled, 'single in-flight request');
  await settle();
  assert(mock.orders.length === 3 && number().disabled, 'wait for the model after acceptance');
  const { order, request } = mock.orders.at(-1);
  same(order, { design: 'test.show', version: 1, key: 'wall', value: 3.1, unit: 'mm' }, 'request');
  assert(request.method === 'POST' && request.headers['X-Bloodworks'] === 'edit' && request.headers['Content-Type'] === 'application/json', 'edit headers');
  await follow();
  assert(!number().disabled && status().includes('saved'), 'successful retry');
  retained();
}

function run() {
  $.NSApplication.sharedApplication;
  const cfg = $.WKWebViewConfiguration.alloc.init;
  cfg.websiteDataStore = $.WKWebsiteDataStore.nonPersistentDataStore;
  const view = $.WKWebView.alloc.initWithFrameConfiguration($.NSMakeRect(0, 0, 1200, 800), cfg);
  const read = file => ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError('app/view/' + file, $.NSUTF8StringEncoding, null));
  const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">`;
  const page = read('page.html').replace('<title>', policy + '<title>')
    .replace(/<script([^>]*) src="\/([\w.-]+\.js)"><\/script>/g, (_, attrs, file) => '<script' + attrs + '>' + read(file) + '</script>')
    .replace("import('/sidebar/host.js')", 'Promise.resolve({ start: window.startTree })');
  const spin = () => $.NSRunLoop.currentRunLoop.runUntilDate($.NSDate.dateWithTimeIntervalSinceNow(.03));
  for (const stage of [0, 1, 2]) {
    const setup = `<script>(${fixture})(${stage})</script>`;
    const test = `<script type="module">(${check})(${stage}).then(() => window.result ||= 'ok${stage}', e => window.result = e.message + ' ' + e.stack)</script>`;
    view.loadHTMLStringBaseURL(page.replace('<script>', () => setup + '<script>').replace('</html>', () => test + '</html>'), $.NSURL.URLWithString('https://viewer.invalid/'));
    for (let i = 0; i < 100 && view.loading; i++) spin();
    let result;
    for (let i = 0; i < 200 && !result; i++) {
      view.evaluateJavaScriptCompletionHandler("window.result || ''", (data, error) => { if (data) result = ObjC.unwrap(data); });
      spin();
    }
    if (result !== 'ok' + stage) throw Error('Page ' + stage + ' · ' + (result || 'timed out'));
  }
  return 'Viewer edits, reload and design switch passed';
}
