// The model and renderer are shared by the drawing pages and the standalone geometry review.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((x, i) => x - b[i]), times = (a, k) => a.map(x => x * k);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => times(a, 1 / Math.hypot(...a));

// As in app/view, rotate the camera and lights into the model's frame. Exchanging
// Y and Z also reverses X so orbiting, picking and lighting keep their handedness.
function camera(design, { mid, size, turn, tilt, zoom, pan = [0, 0] }, w, h) {
  const modelAxes = v => design.y_up ? v : [-v[0], v[2], v[1]];
  const vertical = modelAxes([0, 1, 0]);
  const out = modelAxes([Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)]);
  const right = unit(cross(vertical, out)), up = cross(out, right);
  const key = unit(out.map((x, i) => x + .5 * up[i] - .45 * right[i]));
  const k = zoom / (size * 1.04), [kx, ky] = w > h ? [k * h / w, k] : [k, k * w / h], z = -1 / (size * 2.2);
  const cam = new Float32Array([
    right[0] * kx, up[0] * ky, out[0] * z, 0,
    right[1] * kx, up[1] * ky, out[1] * z, 0,
    right[2] * kx, up[2] * ky, out[2] * z, 0,
    pan[0] - dot(right, mid) * kx, pan[1] - dot(up, mid) * ky, -dot(out, mid) * z, 1,
  ]);
  return { out, vertical, key, cam };
}

const $ = id => document.getElementById(id), figure = $('view'), canvas = figure.querySelector('canvas'), gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
const names = $('names') ? JSON.parse($('names').textContent) : {}, rows = [...document.querySelectorAll('tr[data-part]')];
let lit = '', draw = () => {};
const review = typeof window.reviewViewer === 'function';

/** Marks one kind of part everywhere: in the list, on the drawing and in the view. */
function light(part, from) {
  if (part === lit) return;
  lit = part;
  document.querySelectorAll('[data-part]').forEach(e => e.classList.toggle('lit', e.dataset.part === part && part !== ''));
  const row = rows.find(r => r.dataset.part === part);
  if (from === 'view' && row) row.scrollIntoView({ block: 'nearest' });
  if (rows.length) $('told').textContent = row ? row.querySelector('a').textContent : 'Drag to turn. Scroll to zoom.';
  draw();
}
const go = part => { if (part) location.href = `parts/${part}/index.html`; };
if (!review) {
  // The live viewer knows a part only by its name.
  const wanted = location.hash.startsWith('#part=') && names[decodeURIComponent(location.hash.slice(6))];
  if (wanted) location.replace(`parts/${wanted}/index.html#sheet`);
  for (const e of document.querySelectorAll('[data-part]')) { e.addEventListener('pointerenter', () => light(e.dataset.part, 'list')); e.addEventListener('pointerleave', () => light('', 'list')); }
  for (const r of rows) r.addEventListener('click', e => { if (!e.target.closest('a')) go(r.dataset.part); });
  $('find')?.addEventListener('input', e => {
    const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean); let count = 0;
    for (const r of rows) count += !(r.hidden = !words.every(w => r.dataset.text.includes(w)));
    $('none').hidden = count > 0;
  });
  $('print').addEventListener('click', () => print());
  $('copy')?.addEventListener('click', async e => {
    const b = e.currentTarget, text = b.dataset.text;
    try { await navigator.clipboard.writeText(text); b.textContent = `${text}, copied`; } catch { b.textContent = `${text}, not copied: the browser refused`; }
    setTimeout(() => { b.textContent = text; }, 1600);
  });
}
if (!gl) $('told').textContent = review ? 'This review needs a browser with WebGL 2.' : 'This browser cannot draw 3D. The drawing below shows the part.'; else view();

function view() {
  const program = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(kind); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p); return { p, at: name => gl.getUniformLocation(p, name) };
  };
  const solid = program('layout(location=0) in vec3 place; layout(location=1) in vec3 way; uniform mat4 cam; uniform vec3 shift; out vec3 n; void main() { n = way; gl_Position = cam * vec4(place + shift, 1.); }',
    `in vec3 n; uniform vec3 colour, toEye, key, vertical; uniform float solidity, glow, flat_; out vec4 c;
    void main() { if (flat_ > .5) { c = vec4(colour, 1.); return; }
      vec3 m = normalize(n); if (dot(m, toEye) < 0.) m = -m;
      float light = .42 + .2 * dot(m, vertical) + .45 * max(dot(m, key), 0.), shine = .2 * pow(max(dot(m, normalize(key + toEye)), 0.), 40.);
      vec3 lit = mix(pow(colour * light + shine, vec3(.625)), vec3(.23, .61, .83), glow); float a = mix(solidity + (1. - solidity) * .5 * pow(1. - abs(dot(m, toEye)), 2.), 1., glow * .7); c = vec4(lit * a, a); }`);
  const wire = program('layout(location=0) in vec3 place; uniform mat4 cam; uniform vec3 shift; void main() { gl_Position = cam * vec4(place + shift, 1.); gl_Position.z -= .0006; }', 'uniform vec4 ink; out vec4 c; void main() { c = vec4(ink.rgb * ink.a, ink.a); }');
  const source = atob(window.MODEL), bytes = new Uint8Array(source.length);
  for (let i = 0; i < bytes.length; ++i) bytes[i] = source.charCodeAt(i);
  const data = bytes.buffer, long = new DataView(data).getUint32(0, true), design = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long)));
  const parts = design.parts, low = [Infinity, Infinity, Infinity], high = low.map(x => -x); let at = 4 + long;
  const take = (Kind, size, key) => { for (const p of parts) { p[key + 'Data'] = new Kind(data, at, p[key] * size / 4); at += p[key] * size; } };
  take(Float32Array, 16, 'corners'); take(Uint32Array, 12, 'tris'); take(Float32Array, 24, 'lines');
  for (const p of parts) {
    const fill = (target, bytes) => { gl.bindBuffer(target, gl.createBuffer()); gl.bufferData(target, bytes, gl.STATIC_DRAW); };
    gl.bindVertexArray(p.body = gl.createVertexArray()); fill(gl.ARRAY_BUFFER, p.cornersData); fill(gl.ELEMENT_ARRAY_BUFFER, p.trisData);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 12);
    gl.bindVertexArray(p.edges = gl.createVertexArray()); fill(gl.ARRAY_BUFFER, p.linesData); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindVertexArray(null);
    p.shift = [0, 0, 0]; p.hidden = false; p.glow = 0;
    p.low = [Infinity, Infinity, Infinity]; p.high = p.low.map(x => -x);
    for (let i = 0; i < p.cornersData.length; i += 4) for (let k = 0; k < 3; k++) { const x = p.cornersData[i + k]; if (x < p.low[k]) p.low[k] = x; if (x > p.high[k]) p.high[k] = x; }
    for (let k = 0; k < 3; k++) { low[k] = Math.min(low[k], p.low[k]); high[k] = Math.max(high[k], p.high[k]); }
  }
  const mid = low.map((x, k) => (x + high[k]) / 2), size = Math.hypot(...sub(high, low)) / 2;
  let turn = .65, tilt = .42, zoom = 1, waiting = false, frame = null;
  const rig = () => camera(design, frame ?? { mid, size, turn, tilt, zoom }, canvas.clientWidth, canvas.clientHeight);
  const body = (p, colour, flat, glow) => {
    gl.uniform3fv(solid.at('shift'), p.shift); gl.uniform3fv(solid.at('colour'), colour); gl.uniform1f(solid.at('flat_'), flat);
    gl.uniform1f(solid.at('glow'), glow); gl.uniform1f(solid.at('solidity'), p.clear ? .3 : 1);
    gl.bindVertexArray(p.body); gl.drawElements(gl.TRIANGLES, 3 * p.tris, gl.UNSIGNED_INT, 0);
  };
  const start = r => {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(solid.p);
    gl.uniformMatrix4fv(solid.at('cam'), false, r.cam); gl.uniform3fv(solid.at('toEye'), r.out);
    gl.uniform3fv(solid.at('vertical'), r.vertical); gl.uniform3fv(solid.at('key'), r.key);
  };
  const paint = () => {
    waiting = false;
    const s = devicePixelRatio, w = Math.round(canvas.clientWidth * s), h = Math.round(canvas.clientHeight * s), r = rig();
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    start(r); gl.disable(gl.BLEND);
    const visible = review ? parts.filter(p => !p.hidden) : parts;
    const glow = p => lit && names[p.name] === lit ? .8 : p.glow, inked = list => {
      gl.useProgram(wire.p); gl.uniformMatrix4fv(wire.at('cam'), false, r.cam); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const p of list) { gl.uniform3fv(wire.at('shift'), p.shift); gl.uniform4f(wire.at('ink'), .1, .12, .15, p.clear ? .3 : .55); gl.bindVertexArray(p.edges); gl.drawArrays(gl.LINES, 0, 2 * p.lines); }
    };
    for (const p of visible) if (!p.clear) body(p, p.colour, 0, glow(p));
    inked(visible);
    gl.useProgram(solid.p); gl.depthMask(false); for (const p of visible) if (p.clear) body(p, p.colour, 0, glow(p)); gl.depthMask(true);
    // What is inside clear glass still shows when it is marked.
    gl.bindVertexArray(null);
  };
  draw = () => { if (!waiting) { waiting = true; requestAnimationFrame(paint); } };
  // Read the part number at a single pixel centre. The visible canvas is antialiased,
  // so at an edge its blended colour can identify an entirely unrelated part.
  const pixel = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, pixel);
  for (const [slot, format] of [[gl.COLOR_ATTACHMENT0, gl.RGBA8], [gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24]]) {
    const buffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, format, 1, 1);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, buffer);
  }
  gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const under = e => {
    const box = canvas.getBoundingClientRect(), got = new Uint8Array(4);
    const x = Math.floor((e.clientX - box.left) * canvas.width / box.width);
    const y = canvas.height - 1 - Math.floor((e.clientY - box.top) * canvas.height / box.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pixel);
    start(rig()); gl.viewport(-x, -y, canvas.width, canvas.height);
    gl.disable(gl.BLEND); gl.disable(gl.DITHER);
    parts.forEach((p, i) => {
      const id = i + 1;
      if (!p.hidden) body(p, [(id & 255) / 255, ((id >> 8) & 255) / 255, (id >> 16) / 255], 1, 0);
    });
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, got);
    gl.enable(gl.DITHER); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const p = parts[got[0] + 256 * got[1] + 65536 * got[2] - 1];
    return review ? p : names[p?.name] ?? '';
  };
  if (review) {
    frame = window.reviewViewer(design, canvas, draw, under);
    return;
  }
  let held = null;
  canvas.addEventListener('pointerdown', e => { held = { x: e.clientX, y: e.clientY, far: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!held) { if (rows.length) { const part = under(e); light(part, 'view'); canvas.style.cursor = part ? 'pointer' : ''; } return; }
    const dx = e.clientX - held.x, dy = e.clientY - held.y; held = { x: e.clientX, y: e.clientY, far: held.far + Math.hypot(dx, dy) };
    turn -= dx * .008; tilt = Math.min(1.55, Math.max(-1.55, tilt + dy * .008)); draw();
  });
  canvas.addEventListener('pointerup', e => { const still = held && held.far < 4; held = null; if (still && rows.length) go(under(e)); });
  canvas.addEventListener('pointercancel', () => { held = null; });
  canvas.addEventListener('pointerleave', () => { if (!held && rows.length) light('', 'view'); });
  const nearer = k => { zoom = Math.min(20, Math.max(.4, zoom * k)); draw(); };
  canvas.addEventListener('wheel', e => { e.preventDefault(); nearer(Math.exp(-e.deltaY * .0015)); }, { passive: false });
  canvas.addEventListener('dblclick', () => { zoom = 1; draw(); });
  canvas.addEventListener('keydown', e => {
    const step = { ArrowLeft: [.15, 0], ArrowRight: [-.15, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key];
    if (step) { turn += step[0]; tilt = Math.min(1.55, Math.max(-1.55, tilt + step[1])); draw(); } else if (e.key === '+' || e.key === '=') nearer(1.2); else if (e.key === '-') nearer(1 / 1.2); else return;
    e.preventDefault();
  });
  new ResizeObserver(draw).observe(canvas); draw();
}
