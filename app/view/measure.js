// Measuring, as in other CAD programs: a click on an edge or a face says at the bottom right how large it is, and a second one with Shift,
// Ctrl or Cmd how the two lie to each other. The sizes come with the model from its true curves and surfaces: nothing here is read off the
// triangles. Also the list of the sizes that the design was made with.
const NEAR = 6, WIDE = 4.5, INKS = [[.18, .49, .96], [.96, .55, .1]];
document.head.insertAdjacentHTML('beforeend', `<style>
  .plate { position: fixed; box-sizing: border-box; background: var(--bar); border: 1px solid var(--rule); font-variant-numeric: tabular-nums; }
  /* As large for one short line as for all of them. */
  #size { right: calc(var(--pane) + 10px); bottom: calc(var(--strip) + 10px); width: 252px; height: 146px; padding: 6px 12px; overflow: hidden; }
  #size > * { display: flex; justify-content: space-between; gap: 10px; height: 22px; line-height: 22px; white-space: nowrap; }
  #size .what { justify-content: start; font-weight: 600; } #size .what::before { content: ''; flex: none; width: 10px; height: 10px; margin-top: 6px; background: var(--hue); }
  #size span, #sizes span { color: var(--soft); overflow: hidden; text-overflow: ellipsis; } #size b, #sizes b { font-weight: 500; white-space: nowrap; }
  #size .hint b { color: var(--soft); font-weight: 400; }
  #sizes { top: var(--ribbon); right: 0; bottom: var(--strip); width: 300px; overflow-y: auto; padding: 0 12px 12px; border-width: 0 0 0 1px; }
  #sizes h2 { margin: 10px -12px 4px; padding: 3px 12px; font-size: 12.5px; font-weight: 600; background: #e4e6ea; } #sizes header { position: sticky; top: 0; margin: 0 -12px; padding: 3px 12px; text-align: center; font-weight: 600; background: var(--head); } #sizes header + h2 { margin-top: 0; } #sizes h2 small { font-weight: 400; color: var(--soft); }
  #sizes div { display: flex; justify-content: space-between; gap: 12px; padding: 2px 0; }
  body:has(#apart:not([hidden])) #size { bottom: calc(var(--strip) + 54px); }
</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="size" class="plate" role="status" aria-label="Size of what is picked" hidden></div><aside id="sizes" class="plate" aria-label="Dimensions" hidden></aside>');

/** What is picked: at most two, each { part, mark, edge or face (its number), at }. */
let chosen = [], known = null, bands = [];

// ---- what the sizes say
const figure = (x, places = 3) => `${+x.toFixed(places) || 0}`;
const mm = (x, exact = true) => `${exact ? '' : '≈ '}${figure(x, exact ? 3 : 2)} mm`, mm2 = (x, exact) => `${exact ? '' : '≈ '}${figure(x, exact ? 2 : 1)} mm²`, degrees = x => `${figure(x)}°`;
const home = c => parts.find(p => p.name === c.part), thing = c => c.edge === undefined ? home(c).faces[c.face] : home(c).seams[c.edge];
const three = (t, k) => t.nums.slice(k, k + 3);
const NAMES = { line: 'Straight edge', ellipse: 'Ellipse', curve: 'Free curve', plane: 'Flat face', cylinder: 'Cylinder', cone: 'Cone', sphere: 'Sphere', torus: 'Ring', free: 'Free surface' };
const isRing = t => t.kind === 'circle' && t.nums[7] > 360 - 1e-6;
const called = t => t.kind === 'circle' ? isRing(t) ? 'Circle' : 'Arc' : NAMES[t.kind] || 'Face without a known shape';
/** The lines for one edge or face. */
function told(t) {
  const n = t.nums, round = r => [['Diameter', mm(2 * r)], ['Radius', mm(r)]], area = ['Area', mm2(t.area ?? 0, t.exact)], long = t.long > 0 ? [['Length', mm(t.long)]] : [];
  switch (t.kind) {
    case 'line': return [['Length', mm(t.length)]];
    case 'circle': return isRing(t) ? [...round(n[6]), ['Length', mm(t.length)]] : [...round(n[6]).reverse(), ['Arc length', mm(t.length)], ['Angle', degrees(n[7])]];
    case 'ellipse': return [['Long diameter', mm(2 * n[6])], ['Short diameter', mm(2 * n[7])], ['Length', mm(t.length)]];
    case 'curve': return [['Length', mm(t.length, false)]];
    case 'plane': return [area, ['Perimeter', mm(t.round, t.exact)]];
    case 'cylinder': return [...round(n[6]), ...long, area];
    case 'cone': return [['Angle between the sides', degrees(2 * n[6])], ...long, area];
    case 'sphere': return [...round(n[3]), area];
    case 'torus': return [['Radius of the section', mm(n[7])], ['Radius of the ring', mm(n[6])], area];
    case 'free': return [area];
  }
  return [];
}
/** Where it is, as far as it has one place or direction: flat (n, p), line (p, d, and its ends), axis (p, d) or centre (c, and d). */
function place_of(t) {
  switch (t.kind) {
    case 'plane': return { flat: true, d: three(t, 0), p: three(t, 3) };
    case 'line': return { line: true, p: three(t, 0), q: three(t, 3), d: unit(sub(three(t, 3), three(t, 0))), name: 'edge' };
    case 'cylinder': case 'cone': return { p: three(t, 0), d: three(t, 3), name: 'axis' };
    case 'circle': case 'ellipse': case 'torus': return { c: three(t, 0), p: three(t, 0), d: three(t, 3), name: 'centre' };
    case 'sphere': return { c: three(t, 0), p: three(t, 0), name: 'centre' };
  }
  return null;
}
const off = (p, line) => Math.hypot(...cross(sub(p, line.p), line.d));
/** The least distance between two straight edges, ends and all. */
function between(a, b) {
  const u = sub(a.q, a.p), v = sub(b.q, b.p), w = sub(a.p, b.p), uu = dot(u, u), uv = dot(u, v), vv = dot(v, v), uw = dot(u, w), vw = dot(v, w), det = uu * vv - uv * uv, in01 = x => Math.min(1, Math.max(0, x));
  let s = det > 1e-12 * uu * vv ? in01((uv * vw - vv * uw) / det) : 0, t = (uv * s + vw) / vv;
  if (t < 0 || t > 1) { t = in01(t); s = in01((uv * t - uw) / uu); }
  return Math.hypot(...sub(add(a.p, times(u, s)), add(b.p, times(v, t))));
}
/** The lines for how two lie to each other. */
function both(one, two) {
  const [a, b] = [one, two].map(c => place_of(thing(c))), rows = [], apart = sub(two.at, one.at);
  const loose = [['Clicked points', mm(Math.hypot(...apart), false)]];
  if (!a || !b) return loose;
  let level = false;
  if (a.d && b.d) {
    // An angle between two directions, or a direction and a flat face, whichever way they point.
    const lean = Math.atan2(Math.hypot(...cross(a.d, b.d)), Math.abs(dot(a.d, b.d))) * 180 / Math.PI, angle = !!a.flat === !!b.flat ? lean : 90 - lean;
    level = angle < 1e-5; rows.push(['Angle', level ? 'Parallel' : degrees(angle)]);
  }
  if (a.flat || b.flat) {
    const [f, o] = a.flat ? [a, b] : [b, a], far = Math.abs(dot(f.d, sub(o.p, f.p)));
    if (o.flat ? level : o.c || level) rows.unshift([o.flat ? 'Distance' : o.name === 'edge' ? 'Edge to face' : o.name === 'axis' ? 'Axis to face' : 'Centre to face', mm(far)]);
  } else if (a.c && b.c) {
    const d = sub(b.c, a.c); rows.unshift(['Centre to centre', mm(Math.hypot(...d))], ['In x, y, z', modelAxes(d).map(x => figure(Math.abs(x))).join(', ')]);
  } else if (a.c || b.c) {
    const [c, o] = a.c ? [a, b] : [b, a]; rows.unshift([`Centre to ${o.name}`, mm(off(c.c, o))]);
  } else if (a.line && b.line) rows.unshift(level ? ['Distance', mm(off(b.p, a))] : ['Shortest distance', mm(between(a, b))]);
  else {
    const n = cross(a.d, b.d), far = level ? off(b.p, a) : Math.abs(dot(sub(b.p, a.p), unit(n)));
    rows.unshift([a.name === b.name ? 'Axis to axis' : 'Edge to axis', mm(far)]);
  }
  return rows.length > 1 || rows[0] && rows[0][0] !== 'Angle' ? rows : [...rows, ...loose];
}
function say() {
  const box = $('size'); box.hidden = !chosen.length; box.replaceChildren();
  const line = (kind, ...words) => { const d = document.createElement('div'); d.className = kind; words.forEach((w, i) => { const s = document.createElement(i || kind ? 'b' : 'span'); s.textContent = w; d.append(s); }); box.append(d); return d; };
  chosen.forEach((c, i) => line('what', called(thing(c))).style.setProperty('--hue', `rgb(${INKS[i].map(x => x * 255)})`));
  if (!chosen.length) return;
  for (const r of chosen.length > 1 ? both(...chosen) : told(thing(chosen[0]))) line('', ...r);
  if (chosen.length === 1) line('hint', 'Shift or Ctrl click a second one');
}

// ---- finding what was clicked
/** The edge within a few pixels of a place on the screen that nothing hides. */
function edge_at(x, y) {
  const r = rig(), m = matrix(r), w = canvas.clientWidth, h = canvas.clientHeight, found = [];
  for (const p of parts) if (!hidden.has(p.name)) {
    const v = p.linesData, seen = q => { const a = v[q] + p.shift[0], b = v[q + 1] + p.shift[1], c = v[q + 2] + p.shift[2], d = m[3] * a + m[7] * b + m[11] * c + m[15]; return [((m[0] * a + m[4] * b + m[8] * c + m[12]) / d + 1) * w / 2, (1 - (m[1] * a + m[5] * b + m[9] * c + m[13]) / d) * h / 2, d]; };
    let k = 0;
    p.seams.forEach((s, edge) => {
      let best = null;
      for (const end = k + s.lines; k < end; k++) {
        const a = seen(6 * k), b = seen(6 * k + 3); if (a[2] <= 0 || b[2] <= 0) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), px = a[0] + t * dx, py = a[1] + t * dy, far = Math.hypot(px - x, py - y);
        // Halfway on the screen is not halfway along the edge.
        if (far <= NEAR && (!best || far < best.far)) best = { far, px, py, k, s: t * a[2] / (b[2] + t * (a[2] - b[2])) };
      }
      if (best) found.push({ p, edge, ...best });
    });
  }
  found.sort((a, b) => a.far - b.far);
  for (const f of found.slice(0, 12)) {
    const v = f.p.linesData, a = [...v.subarray(6 * f.k, 6 * f.k + 3)], b = [...v.subarray(6 * f.k + 3, 6 * f.k + 6)], at = add(a, times(sub(b, a), f.s)), far = Math.hypot(...sub(add(at, f.p.shift), r.eye));
    const front = cast(f.px, f.py, r).first;
    if (!front || front.far > far - .02 - 2 * far / LENS / h) return { part: f.p.name, mark: f.p.mark, edge: f.edge, at, far };
  }
  return null;
}
picks.push(e => {
  const edge = edge_at(e.clientX, e.clientY), more = e.shiftKey || e.ctrlKey || e.metaKey;
  let now = edge;
  if (edge) picked = { part: edge.part, face: edge.part, far: edge.far, at: add(edge.at, home(edge).shift) };
  else if (picked) { const p = home(picked); now = { part: p.name, mark: p.mark, face: picked.index, at: sub(picked.at, p.shift) }; }
  const same = c => now && c.part === now.part && c.edge === now.edge && c.face === now.face;
  if (more && chosen.length) {
    if (now) chosen = chosen.some(same) ? chosen.filter(c => !same(c)) : [chosen[0], now];
    if (chosen.length && !now) picked = { part: chosen[0].part, face: chosen[0].part };
  } else chosen = now ? [now] : [];
  if (!chosen.length) picked = null;
  light(); say();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && chosen.length && e.target.tagName !== 'INPUT') { chosen = []; picked = null; light(); say(); tell(); draw(); } });

addEventListener('part-chosen', () => { chosen = []; light(); say(); });

// ---- showing what is picked
const band = program(`
  layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in vec2 k; uniform mat4 cam; uniform vec3 eye, shift; uniform vec2 per;
  void main() {
    vec4 p = cam * vec4(mix(a + shift, eye, .001), 1.), q = cam * vec4(mix(b + shift, eye, .001), 1.);
    vec2 d = (q.xy / q.w - p.xy / p.w) / per; d = length(d) > 0. ? normalize(d) : vec2(1., 0.);
    vec4 at = k.x < 0. ? p : q; gl_Position = at + vec4((vec2(-d.y, d.x) * k.y + d * k.x * .3) * per * at.w, 0., 0.);
  }`, `uniform vec4 ink; out vec4 c; void main() { c = vec4(ink.rgb * ink.a, ink.a); }`);
/** Makes the broad lines for the edges that are picked. */
function light() {
  for (const b of bands) if (b) { gl.deleteVertexArray(b.vao); gl.deleteBuffer(b.buffer); }
  bands = chosen.map(c => {
    if (c.edge === undefined) return null;
    const p = home(c), first = p.seams.slice(0, c.edge).reduce((s, e) => s + e.lines, 0), out = [];
    for (let k = first; k < first + p.seams[c.edge].lines; k++) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) out.push(...p.linesData.subarray(6 * k, 6 * k + 6), x, y);
    const vao = gl.createVertexArray(), buffer = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
    [[3, 0], [3, 12], [2, 24]].forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, at); });
    gl.bindVertexArray(null);
    return { vao, buffer, count: out.length / 8 };
  });
}
painted.push(() => {
  if (known !== design) renew();
  // What is put out of sight is no longer picked.
  if (chosen.some(c => hidden.has(c.part))) { chosen = chosen.filter(c => !hidden.has(c.part)); light(); say(); }
  const r = rig(), m = matrix(r), ready = (prog, p, ink) => { gl.useProgram(prog()); gl.uniformMatrix4fv(prog('cam'), false, m); gl.uniform3fv(prog('eye'), r.eye); gl.uniform3fv(prog('shift'), p.shift); gl.uniform4fv(prog('ink'), ink); };
  gl.depthMask(false);
  chosen.forEach((c, i) => {
    const p = home(c);
    if (bands[i]) {
      ready(band, p, [...INKS[i], 1]); gl.uniform2f(band('per'), WIDE / canvas.clientWidth, WIDE / canvas.clientHeight); gl.bindVertexArray(bands[i].vao); gl.drawArrays(gl.TRIANGLES, 0, bands[i].count);
      // Faintly where something is in front of it.
      gl.disable(gl.DEPTH_TEST); gl.uniform4fv(band('ink'), [...INKS[i], .25]); gl.drawArrays(gl.TRIANGLES, 0, bands[i].count); gl.enable(gl.DEPTH_TEST);
    } else {
      const first = p.faces.slice(0, c.face).reduce((s, f) => s + f.tris, 0);
      ready(wire, p, [...INKS[i], p.clear ? .25 : .5]); gl.bindVertexArray(p.body); gl.drawElements(gl.TRIANGLES, p.faces[c.face].tris * 3, gl.UNSIGNED_INT, first * 12);
    }
  });
  gl.bindVertexArray(null);
});

// ---- the sizes of the design
/** After a new model: what is picked stays while its part is the same. */
function renew() {
  known = design; chosen = chosen.filter(c => home(c)?.mark === c.mark); light(); say();
  if (!known) return;
  const box = $('sizes'), up = box.scrollTop, row = (name, value) => { const d = document.createElement('div'), s = document.createElement('span'), b = document.createElement('b'); s.textContent = name; b.textContent = value; d.append(s, b); box.append(d); };
  const head = (text, more) => { const h = document.createElement('h2'); h.textContent = text; if (more) { const s = document.createElement('small'); s.textContent = ` ${more}`; h.append(s); } box.append(h); };
  box.innerHTML = '<header>Design Dimensions</header>'; head('Overall', 'put together'); const axes = known.y_up ? [0, 2, 1] : [0, 1, 2]; ['Width', 'Depth', 'Height'].forEach((name, k) => row(name, mm(known.whole[axes[k]], known.sharp[axes[k]])));
  let last = '';
  for (const s of known.sizes) { if (s.group !== last) head(last = s.group); row(s.name, `${figure(s.value, 4)} ${s.unit}`); }
  box.scrollTop = up;
}
$('list').onclick = () => { const on = $('sizes').hidden; $('sizes').hidden = !on; document.body.classList.toggle('paned', on); fit(); draw(); $('list').setAttribute('aria-pressed', on); };
draw();
