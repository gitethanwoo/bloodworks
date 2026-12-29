// The parts library, as the Design Library of SolidWorks: folders above, pictures of the parts below. A part is dragged onto the model, or
// clicked and then set down by a click for each copy until Escape. It is mated to the hole, shaft or flat face it lands on, by the program
// of the design (bw.show.filled), so it goes along when the design changes. What is said here about fitting is only the preview of that.
const $ = id => document.getElementById(id), canvas = $('view');
const icon = (...d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.map(x => `<path d="${x}"/>`).join('')}</svg>`;
const FOLDER = icon('M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'), TURNED = icon('m9 18 6-6-6-6');
const MINE = 'My parts', PICTURE = 78, MOST = 60, NEAR = .01, TAP_OFF = .1;
document.head.insertAdjacentHTML('beforeend', `<style>
  #books { position: fixed; top: var(--ribbon); right: 0; bottom: var(--strip); width: 300px; box-sizing: border-box; display: grid; grid-template-rows: 26px 38px 32px 158px 1fr 214px; background: var(--bar); border-left: 1px solid var(--rule); }
  #books > header { display: flex; align-items: center; justify-content: center; font-weight: 600; background: var(--head); }
  #books svg { width: 15px; height: 15px; flex: none; fill: none; stroke: var(--steel); stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  #books .tools { display: flex; align-items: center; gap: 4px; padding: 0 8px; border-bottom: 1px solid var(--rule); } #books .tools button { width: 26px; height: 26px; display: grid; place-items: center; }
  #books input { font: inherit; color: inherit; box-sizing: border-box; height: 25px; border: 1px solid var(--rule); border-radius: 2px; padding: 0 7px; background: #fff; min-width: 0; } #books input:focus-visible { outline: 2px solid var(--steel); outline-offset: -1px; } #books .tools input { flex: 1; }
  #books select { font: inherit; font-size: 11.5px; color: inherit; height: 24px; min-width: 0; border: 1px solid var(--rule); border-radius: 2px; background: #fff; } #books select.on { background: var(--on); border-color: var(--edge); }
  #narrow { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 4px; align-items: center; padding: 0 8px; border-bottom: 1px solid var(--rule); }
  #folders { overflow-y: auto; padding: 4px 0; border-bottom: 1px solid var(--rule); } #folders button { width: 100%; height: 23px; display: flex; align-items: center; gap: 5px; border-radius: 0; text-align: left; white-space: nowrap; }
  #folders button[aria-expanded=true]:not(:hover) { background: none; border-color: transparent; }
  #folders button[aria-selected=true][aria-selected=true] { background: var(--on); border-color: var(--edge); } #folders button > :first-child { width: 11px; } #folders [aria-expanded=true] > :first-child { transform: rotate(90deg); } #folders .leaf > :first-child { visibility: hidden; } #folders svg + svg { fill: #ffe39a; stroke: #b58a1c; }
  #tiles { overflow-y: auto; display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: 122px; gap: 2px; padding: 4px; align-content: start; }
  #tiles button { display: flex; flex-direction: column; align-items: center; padding: 3px; overflow: hidden; touch-action: none; user-select: none; } #tiles button[aria-pressed=true] { background: var(--on); border-color: var(--edge); }
  #tiles canvas { position: static; } #tiles canvas, #tiles button > svg { width: ${PICTURE}px; height: ${PICTURE}px; flex: none; pointer-events: none; } #tiles button > svg { padding: 14px; box-sizing: border-box; stroke-width: 1; fill: #ffe39a; stroke: #b58a1c; }
  #tiles span { height: 32px; line-height: 16px; font-size: 11.5px; text-align: center; overflow: hidden; overflow-wrap: anywhere; pointer-events: none; } #tiles p { grid-column: 1 / -1; margin: 8px; color: var(--soft); }
  #card { border-top: 1px solid var(--rule); padding: 8px 12px; display: grid; grid-template-rows: 20px 114px 1fr 28px; gap: 4px; } #card > * { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #card b { font-weight: 600; } #card .soft, #card label span, #card dt { color: var(--soft); } #card dl { margin: 0; display: grid; grid-template-columns: 78px 1fr; grid-auto-rows: 19px; } #card dd { margin: 0; overflow: hidden; text-overflow: ellipsis; }
  #card label { display: grid; grid-template-columns: 78px 1fr; align-items: center; overflow: visible; } #card label select { width: 100%; }
  #card .row { display: flex; gap: 5px; } #card .row button { height: 26px; padding: 0 7px; border-color: var(--rule); } #card .row button.main { background: var(--on); border-color: var(--edge); }
  #card form { display: contents; } #books.asks { grid-template-rows: 26px 1fr; } #books.asks > :not(header, #card) { display: none; } #card.asks { border: 0; grid-template-rows: repeat(9, 28px) 146px 36px 1fr 28px; }
  #card .known { display: flex; flex-wrap: wrap; gap: 4px; align-content: start; overflow-y: auto; white-space: normal; } #card .known button { height: 24px; padding: 0 8px; border-color: var(--rule); } #card .known button[aria-pressed=true] { background: var(--on); border-color: var(--edge); } #card .bad { color: var(--bad); white-space: normal; }
  #where { position: fixed; width: 236px; height: 42px; box-sizing: border-box; padding: 3px 8px; line-height: 17px; overflow: hidden; background: var(--bar); border: 1px solid var(--rule); pointer-events: none; box-shadow: 0 2px 8px #0003; } #where.bad { color: var(--bad); }
  #where b { display: block; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } body.setting #view { cursor: copy; }
</style>`);
document.body.insertAdjacentHTML('beforeend', `<aside id="books" aria-label="Design Library" hidden><header>Design Library</header>
  <div class="tools"><input id="seek" type="search" placeholder="Search, for example M4 12" aria-label="Search the library">
    <button id="keep" title="Add the picked part to the library" aria-label="Add the picked part to the library">${icon('M5 12h14', 'M12 5v14')}</button>
    <button id="take-in" title="Add a STEP file to the library" aria-label="Add a STEP file to the library">${icon('M12 3v12', 'm17 8-5-5-5 5', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4')}</button><input id="file" type="file" accept=".step,.stp" hidden></div>
  <div id="narrow"></div>
  <div id="folders" role="tree" aria-label="Folders"></div><div id="tiles"></div><div id="card"></div></aside><div id="where" role="status" hidden></div>`);

/** What is chosen in the list; the part that the next click sets down; and where it would go now: { item, part, face, at, out, why }. */
let items = [], folder = MINE, open = new Set(['Toolbox']), item = null, held = null, goal = null, asks = null, sure = false, wrong = '';
const STOCKS = ['Stocked', 'Made to order'], SOURCES = ['In-source', 'Outsource'], UNSET = 'Not set', USUAL = ['Arm', 'Backplate', 'Canopy', 'Glass', 'Shade'];
/** What the list is narrowed to, by field. */
const only = { categories: '', stock: '', source: '' }, tags = i => i.categories.split(', ').filter(Boolean);
const models = new Map(), pictures = new Map();

async function send(path, what) {
  const a = await fetch(`/library/${path}`, what === undefined ? {} : { method: 'POST', body: JSON.stringify(what) });
  if (!a.ok) throw Error(await a.text() || 'The library does not answer');
  return a;
}
const said = text => { wrong = text; card(); };
async function renew() { items = await (await send('parts')).json(); show(); }

// ---- one part as the viewer draws it
/** The part's model as it was packed, asked for once. */
function model(id) {
  if (!models.has(id)) models.set(id, send(`model/${id}`).then(a => a.arrayBuffer()).then(data => {
    const long = new DataView(data).getUint32(0, true), p = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, long))).parts[0];
    let at = 4 + long; const take = (Kind, size, n) => { const a = new Kind(data, at, n * size / 4); at += n * size; return a; };
    return { ...p, cornersData: take(Float32Array, 16, p.corners), trisData: take(Uint32Array, 12, p.tris), linesData: take(Float32Array, 24, p.lines) };
  }));
  return models.get(id);
}
/** Turns z the short way to `out`, as bw.show.Seat.put does. */
function turned(out) {
  const [x, y, z] = out;
  if (1 + z < 1e-9) return v => [v[0], -v[1], -v[2]];
  const k = 1 / (1 + z);
  return v => { const s = x * v[0] + y * v[1]; return [v[0] - x * s * k + x * v[2], v[1] - y * s * k + y * v[2], z * v[2] - s]; };
}
/** Ready to draw at a place. Free it when done. */
function stood(p, at, out) {
  const turn = turned(out), corners = new Float32Array(p.cornersData.length), ways = new Int8Array(corners.buffer), from = new Int8Array(p.cornersData.buffer, p.cornersData.byteOffset, p.cornersData.byteLength), lines = new Float32Array(p.linesData.length);
  for (let i = 0; i < corners.length; i += 4) {
    corners.set(add(turn([...p.cornersData.subarray(i, i + 3)]), at), i);
    ways.set(turn([...from.subarray(4 * i + 12, 4 * i + 15)]).map(Math.round), 4 * i + 12);
  }
  for (let i = 0; i < lines.length; i += 3) lines.set(add(turn([...p.linesData.subarray(i, i + 3)]), at), i);
  const buffers = [], fill = (target, data) => { const b = gl.createBuffer(); buffers.push(b); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); }, body = gl.createVertexArray(), edges = gl.createVertexArray();
  gl.bindVertexArray(body); fill(gl.ARRAY_BUFFER, corners); fill(gl.ELEMENT_ARRAY_BUFFER, p.trisData);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 12);
  gl.bindVertexArray(edges); fill(gl.ARRAY_BUFFER, lines); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindVertexArray(null);
  return { corners, body, edges, tris: p.tris, lines: p.lines, free() { gl.deleteVertexArray(body); gl.deleteVertexArray(edges); buffers.forEach(b => gl.deleteBuffer(b)); } };
}
function paintPart(s, look, m, eye, shift) {
  gl.useProgram(solid()); gl.uniformMatrix4fv(solid('cam'), false, m); gl.uniform3fv(solid('eye'), eye); gl.uniform3fv(solid('vertical'), look.up); gl.uniform3fv(solid('keyOffset'), look.key);
  gl.uniform3fv(solid('colour'), look.colour); gl.uniform1f(solid('solidity'), look.solidity); gl.uniform1f(solid('glow'), 0); gl.uniform3fv(solid('shift'), shift);
  gl.bindVertexArray(s.body); gl.drawElements(gl.TRIANGLES, s.tris * 3, gl.UNSIGNED_INT, 0);
  gl.useProgram(wire()); gl.uniformMatrix4fv(wire('cam'), false, m); gl.uniform3fv(wire('eye'), eye); gl.uniform4fv(wire('ink'), [.05, .06, .08, .6]); gl.uniform3fv(wire('shift'), shift);
  gl.bindVertexArray(s.edges); gl.drawArrays(gl.LINES, 0, s.lines * 2); gl.bindVertexArray(null);
}
/** Draws a part's picture beside the screen and copies it. A long part lies across the corners. */
async function picture(id, onto) {
  if (!pictures.has(id)) pictures.set(id, model(id).then(p => {
    const s = stood(p, [0, 0, 0], [0, 0, 1]), size = PICTURE * 2, back = unit([.75, -1, .62]), side = unit(cross([0, 0, 1], back)), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9];
    for (let i = 0; i < s.corners.length; i += 4) for (let k = 0; k < 3; k++) { low[k] = Math.min(low[k], s.corners[i + k]); high[k] = Math.max(high[k], s.corners[i + k]); }
    const lean = high[2] - low[2] > 1.8 * (high[0] - low[0]) ? Math.PI / 4 : 0, tall = cross(back, side), right = add(times(side, Math.cos(lean)), times(tall, Math.sin(lean))), up = cross(back, right);
    const mid = low.map((x, k) => (x + high[k]) / 2); let reach = 0;
    for (let i = 0; i < s.corners.length; i += 4) { const v = sub([...s.corners.subarray(i, i + 3)], mid); reach = Math.max(reach, Math.abs(dot(v, right)), Math.abs(dot(v, up))); }
    const k = .92 / reach, far = 1 / (4 * Math.hypot(...sub(high, low))), eye = add(mid, times(back, 1000)), rows = [[right, k], [up, k], [back, -far]].map(([v, by]) => [...times(v, by), -by * dot(v, mid)]);
    const m = new Float32Array([0, 1, 2, 3].flatMap(i => [rows[0][i], rows[1][i], rows[2][i], i === 3 ? 1 : 0]));
    const ink = gl.createFramebuffer(), flat = gl.createFramebuffer(), stores = [[ink, gl.COLOR_ATTACHMENT0, gl.RGBA8, 4], [ink, gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24, 4], [flat, gl.COLOR_ATTACHMENT0, gl.RGBA8, 0]].map(([to, spot, kind, samples]) => {
      const b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, kind, size, size);
      gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, spot, gl.RENDERBUFFER, b); return b;
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, ink); gl.viewport(0, 0, size, size); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    paintPart(s, { up: [0, 0, 1], key: [-.25, .1, .7], colour: p.colour, solidity: 1 }, m, eye, [0, 0, 0]);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ink); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat); gl.blitFramebuffer(0, 0, size, size, 0, 0, size, size, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, flat); const raw = new Uint8Array(size * size * 4); gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); stores.forEach(b => gl.deleteRenderbuffer(b)); gl.deleteFramebuffer(ink); gl.deleteFramebuffer(flat); s.free(); draw();
    // The rows come from the bottom up, and the colours already times their cover.
    const out = new ImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const a = 4 * ((size - 1 - y) * size + x), b = 4 * (y * size + x), cover = raw[a + 3]; for (let k = 0; k < 3; k++) out.data[b + k] = cover ? raw[a + k] * 255 / cover : 0; out.data[b + 3] = cover; }
    return out;
  }));
  const data = await pictures.get(id); onto.width = onto.height = data.width; onto.getContext('2d').putImageData(data, 0, 0);
}

// ---- where a part would go
const upOf = () => design.y_up ? [0, 1, 0] : [0, 0, 1];
const firstTri = (p, face) => p.faces.slice(0, face).reduce((n, f) => n + f.tris, 0);
const corner = (p, k) => [...p.cornersData.subarray(4 * k, 4 * k + 3)];
const wayAt = (p, k) => unit([...new Int8Array(p.cornersData.buffer, p.cornersData.byteOffset + 16 * k + 12, 3)]);
/** A round face: its axis, how wide it is, how far it reaches along it, and whether it is a hole. */
function round(p, face) {
  const f = p.faces[face]; if (f.kind !== 'cylinder' && f.kind !== 'cone') return null;
  const o = f.nums.slice(0, 3), d = f.nums.slice(3, 6), first = firstTri(p, face); let low = 1e9, high = -1e9, inward = 0;
  for (let i = 3 * first; i < 3 * (first + f.tris); i++) { const c = corner(p, p.trisData[i]), v = sub(c, o), h = dot(v, d); low = Math.min(low, h); high = Math.max(high, h); inward -= dot(wayAt(p, p.trisData[i]), sub(v, times(d, h))); }
  return { face, o, d, low, high, hollow: inward > 0, across: f.kind === 'cone' ? null : 2 * f.nums[6] };
}
const intoHole = (i, across) => i.tap > 0 && Math.abs(across - i.tap) <= TAP_OFF ? '' : across < i.least - NEAR ? `The hole of ${+across.toFixed(2)} mm is too small` : i.wide > 0 && across > i.wide - NEAR ? `It falls through the hole of ${+across.toFixed(2)} mm` : '';
const ontoShaft = (i, across) => !i.bore ? 'It has no bore for a shaft' : across > i.bore + NEAR ? `The shaft of ${+across.toFixed(2)} mm is too thick` : '';
/** The size of the same screw that goes into this hole with the least play. */
function better(i, across) {
  const size = /^(M[\d.]+) × (\S+) (cap|flat) screw$/.exec(i.name); if (!size) return '';
  const fits = items.filter(x => x.name.endsWith(` × ${size[2]} ${size[3]} screw`) && !intoHole(x, across)).sort((a, b) => b.least - a.least)[0];
  return fits ? `${fits.name.split(' ')[0]} fits here` : '';
}
function find(i, x, y) {
  const r = rig(), hit = cast(x, y, r).first; if (!hit) return null;
  const p = parts.find(p => p.name === hit.part), f = p.faces[hit.index], at = sub(hit.at, p.shift), screw = i.least > 0 && !i.bore, spot = (face, at, out, why = '', tip = '') => ({ item: i, part: p, face, at, out, why, tip });
  const on = (c, out) => {
    const k = dot(out, c.d) < 0 ? -1 : 1, rim = add(c.o, times(c.d, k > 0 ? c.high : c.low));
    if (c.hollow) { const why = c.across === null ? '' : intoHole(i, c.across); return spot(c.face, rim, out, why, why && better(i, c.across)); }
    return spot(c.face, sub(rim, times(out, i.high)), out, c.across === null ? 'It does not go onto a cone' : ontoShaft(i, c.across));
  };
  if (f.kind === 'plane') {
    const n = wayAt(p, p.trisData[3 * firstTri(p, hit.index)]), way = times(f.nums.slice(0, 3), dot(n, f.nums) < 0 ? -1 : 1);
    // Beside a hole that opens in this face the hole is meant.
    const holes = p.faces.map((g, k) => g.kind === 'cylinder' && Math.abs(dot(g.nums.slice(3, 6), way)) > 1 - 1e-6 ? round(p, k) : null).filter(c => c?.hollow && Math.abs(dot(sub(add(c.o, times(c.d, dot(c.d, way) > 0 ? c.high : c.low)), at), way)) < .05);
    const off = c => { const v = sub(at, c.o); return Math.hypot(...sub(v, times(c.d, dot(v, c.d)))); }, near = holes.sort((a, b) => off(a) - off(b))[0];
    if (near && off(near) < Math.max(near.across * (screw ? 2 : .8), screw ? 5 : 0)) return on(near, way);
    return spot(hit.index, sub(at, times(way, i.low)), way, screw ? 'A screw needs a hole: point at one' : '');
  }
  const c = round(p, hit.index);
  if (!c) return spot(hit.index, at, r.back, 'This face is neither flat nor round');
  // Into a hole from the side that is seen; onto a shaft from the nearer end.
  return on(c, dot(c.d, c.hollow ? r.back : times(c.d, dot(sub(at, c.o), c.d) - (c.low + c.high) / 2)) < 0 ? times(c.d, -1) : c.d);
}

// ---- setting it down
let ghost = null;
function hover(i, x, y) {
  goal = i && document.elementFromPoint(x, y) === canvas ? find(i, x, y) : null;
  const box = $('where'); box.hidden = !goal; ghost?.free(); ghost = null;
  if (goal) {
    box.className = goal.why ? 'bad' : ''; box.replaceChildren(document.createElement('b'), goal.why ? goal.tip || i.name : `on ${goal.part.name}`); box.firstChild.textContent = goal.why || i.name;
    box.style.left = `${Math.min(x + 16, innerWidth - 252)}px`; box.style.top = `${Math.min(y + 18, innerHeight - 80)}px`;
    const mine = goal; model(i.id).then(p => { if (goal === mine) { ghost?.free(); ghost = stood(p, mine.at, mine.out); draw(); } });
  }
  draw();
}
painted.push(() => {
  if (!goal || !ghost) return;
  const r = rig(); gl.depthMask(true);
  paintPart(ghost, { up: modelAxes([0, 1, 0]), key: modelAxes([-.25, .7, .1]), colour: goal.why ? [.85, .2, .15] : [.24, .52, .95], solidity: .8 }, matrix(r), r.eye, goal.part.shift);
});
async function place(order) { const saved = await (await send('place', order)).json(); return { ...order, ...saved }; }
const taken = name => send('remove', { name }).then(a => a.json());
async function put(g) {
  if (!g || g.why) return;
  const { faces } = g.part, face = faces[g.face].name;
  try {
    const order = await place({ part: g.item.id, onto: g.part.name, face, nth: faces.slice(0, g.face).filter(f => f.name === face).length, out: g.out, at: g.at });
    done({ undo: () => taken(order.name).catch(e => said(e.message)), redo: () => place(order).catch(e => said(e.message)) }); said('');
  } catch (e) { said(e.message); }
}
function hold(i) { held = i; document.body.classList.toggle('setting', !!i); hover(null); show(); }
canvas.addEventListener('pointermove', e => { if (held && !e.buttons) hover(held, e.clientX, e.clientY); else if (held && goal) hover(null); });
canvas.addEventListener('pointerleave', () => { if (held) hover(null); });
grabs.push(e => { if (!held) return false; put(find(held, e.clientX, e.clientY)); return true; });

async function remove() {
  const name = picked?.part; if (!design.added.includes(name)) return;
  choosePart(null);
  try { const order = await taken(name); done({ undo: () => place(order).catch(e => said(e.message)), redo: () => taken(name).catch(e => said(e.message)) }); } catch (e) { said(e.message); }
}
$('unplace').onclick = remove;
addEventListener('assembly-change', () => { $('unplace').disabled = !picked || !design.added.includes(picked.part); $('keep').disabled = !picked || design.added.includes(picked.part); });
// Before the other keys: Escape first lets go of the part.
addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key === 'Escape' && held) { hold(null); e.stopImmediatePropagation(); } else if ((e.key === 'Delete' || e.key === 'Backspace') && picked) { e.preventDefault(); remove(); }
}, true);

// ---- the list
const make = (tag, text, more = {}) => Object.assign(document.createElement(tag), text === null ? {} : { textContent: text }, more);
/** The three ways to narrow the list, over the whole library. */
function narrow() {
  const all = [...new Set(items.flatMap(tags))].sort();
  $('narrow').replaceChildren(...[['categories', 'Category', all], ['stock', 'Stock', [...STOCKS, UNSET]], ['source', 'Source', [...SOURCES, UNSET]]].map(([field, label, choices]) => {
    if (field === 'categories' && only[field] && !all.includes(only[field])) only[field] = '';
    const s = make('select', null, { className: only[field] ? 'on' : '', onchange: () => { only[field] = s.value; show(); } }); s.setAttribute('aria-label', label);
    s.append(make('option', label, { value: '' }), ...choices.map(c => make('option', c, { value: c }))); s.value = only[field]; return s;
  }));
}
const kept = i => (!only.categories || tags(i).includes(only.categories)) && ['stock', 'source'].every(f => !only[f] || (i[f] || UNSET) === only[f]);
function show() {
  narrow();
  const all = [...new Set([MINE, ...items.map(i => i.folder)].flatMap(f => f.split('/').map((_, k, a) => a.slice(0, k + 1).join('/'))))], words = $('seek').value.toLowerCase().replace('×', ' ').split(' ').filter(w => w && w !== 'x'), wide = words.length > 0 || Object.values(only).some(Boolean);
  const box = $('folders'), up = box.scrollTop, inside = f => all.filter(g => g.startsWith(`${f}/`) && !g.slice(f.length + 1).includes('/'));
  const row = (f, depth) => {
    const more = inside(f), b = make('button', null, { innerHTML: TURNED + FOLDER, className: more.length ? '' : 'leaf' }); b.append(f.split('/').at(-1)); b.style.paddingLeft = `${6 + 14 * depth}px`;
    b.setAttribute('role', 'treeitem'); b.setAttribute('aria-selected', f === folder && !wide); if (more.length) b.setAttribute('aria-expanded', open.has(f));
    b.onclick = () => { if (more.length && (folder === f || !open.has(f))) { if (open.has(f)) open.delete(f); else open.add(f); } go(f); };
    return [b, ...open.has(f) ? more.flatMap(g => row(g, depth + 1)) : []];
  };
  box.replaceChildren(...all.filter(f => !f.includes('/')).flatMap(f => row(f, 0))); box.scrollTop = up;
  const fits = i => { const text = [i.name, i.folder, i.number, i.description, i.size, i.note, i.stock, i.source, i.categories].join(' ').toLowerCase().replaceAll('×', ' '), whole = [...text.split(/[ /,]+/), ...text.split(/[ /,-]+/)], number = i.number.toLowerCase(); return words.every(w => /^\d/.test(w) ? whole.includes(w) || w.length > 2 && number.startsWith(w) : text.includes(w)); };
  const found = items.filter(i => wide ? kept(i) && fits(i) : i.folder === folder), tiles = $('tiles');
  tiles.replaceChildren(...(wide ? [] : inside(folder)).map(f => { const b = make('button', null, { innerHTML: FOLDER, onclick: () => { open.add(folder); go(f); } }); b.append(make('span', f.split('/').at(-1))); return b; }), ...found.slice(0, MOST).map(tile));
  if (found.length > MOST) tiles.append(make('p', `${found.length - MOST} more. Add a word or a filter.`));
  if (!tiles.children.length) tiles.append(make('p', wide ? 'Nothing fits this search.' : 'No parts here yet. Pick a part of the model and press + to keep it, or add a STEP file.'));
  card();
}
function clear() { $('seek').value = ''; for (const f in only) only[f] = ''; }
function go(f) { folder = f; clear(); show(); $('tiles').scrollTop = 0; }
function tile(i) {
  const b = make('button', null, { title: [i.name, i.number, i.description, i.note].filter(Boolean).join('\n') }), c = make('canvas', null); b.append(c, make('span', i.name)); b.setAttribute('aria-pressed', item?.id === i.id);
  picture(i.id, c).catch(() => {});
  let from = null, drags = false;
  b.onpointerdown = e => { if (e.button) return; from = [e.clientX, e.clientY]; drags = false; b.setPointerCapture(e.pointerId); };
  b.onpointermove = e => { if (!from) return; drags ||= Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 5; if (drags) hover(i, e.clientX, e.clientY); };
  b.onpointerup = e => { if (!from) return; from = null; if (!drags) return; const g = goal; hover(null); item = i; put(g); show(); };
  b.onpointercancel = () => { from = null; hover(null); };
  b.onclick = () => { if (drags) { drags = false; return; } item = i; asks = null; sure = false; wrong = ''; hold(held?.id === i.id ? null : i); };
  return b;
}
/** The form for all that is said about a part: a new one, or one that is there. Its values live in `asks`, so that a refusal keeps them. */
function form(button, row) {
  const f = make('form', null), v = asks.values, known = make('div', null, { className: 'known' });
  const field = (key, label, more) => { const l = make('label', null), n = make('input', null, { value: v[key], maxLength: 120, autocomplete: 'off', oninput: () => { v[key] = n.value; if (key === 'categories') chips(); }, ...more }); l.append(make('span', label), n); return l; };
  const choice = (key, label, all) => { const l = make('label', null), s = make('select', null, { onchange: () => { v[key] = s.value; } }); s.append(make('option', UNSET, { value: '' }), ...all.map(c => make('option', c, { value: c }))); s.value = v[key]; l.append(make('span', label), s); return l; };
  const words = field('categories', 'Categories', { placeholder: 'Fastener, Hex', maxLength: 480 }), list = () => v.categories.split(',').map(c => c.trim()).filter(Boolean);
  const chips = () => known.replaceChildren(...[...new Set([...USUAL, ...items.flatMap(tags)])].sort().map(c => {
    const on = list().some(x => x.toLowerCase() === c.toLowerCase()), b = button(c, () => { v.categories = (on ? list().filter(x => x.toLowerCase() !== c.toLowerCase()) : [...list(), c]).join(', '); words.lastChild.value = v.categories; chips(); });
    b.setAttribute('aria-pressed', on); return b;
  }));
  chips();
  const fixed = { required: true, maxLength: 80, disabled: !!asks.fixed }, end = [button(asks.id ? 'Save' : 'Add to Library', null, 'submit'), button('Cancel', () => { asks = null; said(''); })];
  if (asks.id && !asks.fixed) end.push(button(sure ? 'Really Delete' : 'Delete', async () => { if (!sure) { sure = true; return card(); } try { await send('delete', { id: asks.id }); asks = item = null; sure = false; wrong = ''; hold(null); await renew(); } catch (e) { sure = false; said(e.message); } }));
  f.append(field('name', 'Name', fixed), field('folder', 'Folder', fixed), field('number', 'Part number', { maxLength: 80 }), field('description', 'Description'), field('size', 'Size', asks.id ? {} : { placeholder: 'Measured if left empty' }), field('note', 'Notes', { placeholder: 'Material, finish, standard' }),
    choice('stock', 'Stock', STOCKS), choice('source', 'Source', SOURCES), words, known, make('div', wrong || asks.note || '', { className: wrong ? 'bad' : 'soft' }), make('div', null), row(...end));
  f.onsubmit = async e => {
    e.preventDefault(); const { name, folder: into, ...about } = v;
    try { const i = await (await send(asks.path, { ...asks.more, name, folder: into, about })).json(); if (!asks.id) { clear(); folder = i.folder; } asks = null; wrong = ''; item = i; await renew(); } catch (e) { said(e.message); }
  };
  return f;
}
/** Asks for what is said about a part: `more` is what goes along with it. */
function ask(path, i, more, rest = {}) { sure = false; asks = { path, more, ...rest, values: Object.fromEntries(['name', 'folder', 'number', 'description', 'size', 'note', 'stock', 'source', 'categories'].map(k => [k, i[k] ?? ''])) }; said(''); $('card').querySelector(rest.fixed ? 'input:enabled' : 'input').focus(); }
/** Below the list: what is chosen, or the form. */
function card() {
  const box = $('card'); box.className = asks ? 'asks' : ''; $('books').classList.toggle('asks', !!asks); box.replaceChildren();
  const button = (text, onclick, main) => make('button', text, { onclick, type: main === 'submit' ? 'submit' : 'button', className: main ? 'main' : '' }), row = (...b) => { const d = make('div', null, { className: 'row' }); d.append(...b); return d; };
  if (asks) return box.append(form(button, row));
  if (!item) return box.append(make('b', 'Nothing chosen'), make('div', 'Drag a part onto the model.', { className: 'soft' }), make('div', wrong, { className: 'bad' }));
  const facts = make('dl', null);
  for (const [label, text] of [['Part number', item.number], ['Description', item.description], ['Size', item.size], ['Notes', item.note], ['Supply', [item.stock, item.source].filter(Boolean).join(', ')], ['Categories', item.categories]]) facts.append(make('dt', label), make('dd', text || '–', { title: text }));
  const save = button('Save STEP', () => make('a', null, { href: `/library/step/${item.id}`, download: `${item.name.replaceAll('/', '-')}.step` }).click());
  box.append(make('b', item.name), facts, make('div', wrong || (held ? 'Click where it goes. Escape ends it.' : ''), { className: wrong ? 'bad' : 'soft' }), row(button(held ? 'Stop' : 'Insert', () => hold(held ? null : item), true), button('Edit', () => { const i = item; hold(null); ask('describe', i, { id: i.id }, { id: i.id, fixed: !i.own }); }), save, ...item.call ? [button('Copy Code', () => navigator.clipboard.writeText(item.call))] : []));
}
$('seek').oninput = show;
$('keep').onclick = () => {
  const p = picked && parts.find(p => p.name === picked.part); if (!p) return;
  // It sits on the flat face that is picked, or else on its lowest side.
  const f = picked.whole ? null : p.faces[picked.index], up = upOf(), k = up.indexOf(1); let at = p.low.map((x, i) => i === k ? x : (x + p.high[i]) / 2), out = up;
  if (f?.kind === 'plane') {
    const first = firstTri(p, picked.index), sum = [0, 0, 0]; let area = 0; out = times(wayAt(p, p.trisData[3 * first]), -1);
    for (let t = first; t < first + f.tris; t++) { const [a, b, c] = [0, 1, 2].map(j => corner(p, p.trisData[3 * t + j])), w = Math.hypot(...cross(sub(b, a), sub(c, a))); area += w; for (let j = 0; j < 3; j++) sum[j] += w * (a[j] + b[j] + c[j]) / 3; }
    at = times(sum, 1 / area);
  }
  hold(null); ask('keep', { name: p.name[0].toUpperCase() + p.name.slice(1), folder: folder.startsWith('Toolbox') ? MINE : folder }, { part: p.name, at, out, colour: p.colour, finish: p.finish }, { note: f?.kind === 'plane' ? 'It will sit on the face that is picked' : 'It will sit on its lowest side' });
};
$('take-in').onclick = () => $('file').click();
$('file').onchange = async e => { const f = e.target.files[0]; if (!f) return; hold(null); const step = await f.text(); e.target.value = ''; ask('take', { name: f.name.replace(/\.(step|stp)$/i, ''), folder: folder.startsWith('Toolbox') ? MINE : folder }, { step }, { note: 'It sits at the origin of the file' }); };

// ---- the pane, which it shares with the design dimensions
function pane(on) { $('books').hidden = !on; $('shelf').setAttribute('aria-pressed', on); if (!on) hold(null); }
$('shelf').onclick = () => { const on = $('books').hidden; if (on && !$('sizes').hidden) $('list').click(); pane(on); document.body.classList.toggle('paned', on); fit(); draw(); if (on && !items.length) renew().catch(e => said(e.message)); };
$('list').addEventListener('click', () => { if (!$('sizes').hidden) pane(false); });
$('unplace').disabled = $('keep').disabled = true; open.add('Toolbox'); folder = 'Toolbox'; card();
