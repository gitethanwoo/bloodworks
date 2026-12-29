// Drawing on the model. Every mark is kept in the original construction frame in millimetres on the part it was put on, so it stays there when the model turns or comes apart.
const ink = $('ink'), brush = ink.getContext('2d'), note = $('note');
const REACH = 9;
let tool = 'turn', colour = '#ff4d4f', marks = [], live = null, space = false, restored = false;

// ---- between the screen and the model
function toScreen(p, r = rig()) {
  const d = sub(p, r.eye), far = -dot(d, r.back), k = LENS * canvas.clientHeight / 2 / Math.max(far, 1e-6);
  return [canvas.clientWidth / 2 + dot(d, r.right) * k, canvas.clientHeight / 2 - dot(d, r.up) * k];
}
/** The point under a place on the screen, `deep` mm in front of the eye. */
function toModel([x, y], deep, r) { const d = ray(x, y, r); return add(r.eye, times(d, deep / -dot(d, r.back))); }
const depth = (p, r) => -dot(sub(p, r.eye), r.back);
/** What is drawn on: the first part that is not glass, or the glass where nothing is behind it. */
function under([x, y], r) { const h = cast(x, y, r); return h.solid || h.first; }

const shiftOf = name => parts.find(p => p.name === name)?.shift ?? [0, 0, 0];
const seen = (m, r) => { const shift = shiftOf(m.on); return m.points.map(p => toScreen(add(constructionAxes(p), shift), r)); };

/** Puts what was drawn on the model. A line that stays on one surface follows it. Anything else lies flat, facing the eye. */
function settle(m) {
  const r = rig(), hits = m.at.map(p => under(p, r)), found = hits.filter(Boolean);
  const inside = m.kind === 'circle' ? cover(m.at, r) : [];
  const touched = new Map([...found, ...inside].map(h => [`${h.part}/${h.face}`, { part: h.part, face: h.face }]));
  const order = found.concat(inside).map(h => depth(h.at, r)).sort((a, b) => a - b);
  let deep = order.length ? order[order.length >> 1] : cam.far;
  if (m.kind === 'arrow' && hits.at(-1)) deep = depth(hits.at(-1).at, r);
  const mm = 2 * deep / LENS / canvas.clientHeight;
  const follows = m.kind === 'line' && found.length === hits.length && hits.every((h, i) =>
    !i || Math.abs(depth(h.at, r) - depth(hits[i - 1].at, r)) < 2 + 4 * mm * Math.hypot(m.at[i][0] - m.at[i - 1][0], m.at[i][1] - m.at[i - 1][1]));
  const points = m.at.map((p, i) => follows ? hits[i].at : toModel(p, deep, r)), tip = m.kind === 'arrow' && hits.at(-1);
  const counts = {}; for (const h of tip ? [tip] : found.concat(inside)) counts[h.part] = (counts[h.part] || 0) + 1;
  const on = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0], shift = shiftOf(on);
  return { kind: m.kind, colour: m.colour, text: m.text, on, points: points.map(p => constructionAxes(sub(p, shift))), touches: tip ? [{ part: tip.part, face: tip.face }] : [...touched.values()], onSurface: follows };
}
/** What lies inside a circle, looked at on a small grid. */
function cover(ring, r) {
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]), low = [Math.min(...xs), Math.min(...ys)], high = [Math.max(...xs), Math.max(...ys)], out = [];
  for (let i = 1; i < 8; i++) for (let k = 1; k < 8; k++) {
    if (Math.hypot(i - 4, k - 4) > 4) continue;
    const h = under([low[0] + (high[0] - low[0]) * i / 8, low[1] + (high[1] - low[1]) * k / 8], r); if (h) out.push(h);
  }
  return out;
}

// ---- drawing the marks
function trace(c, at, kind, hue) {
  c.beginPath(); at.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
  if (kind === 'circle') c.closePath();
  if (kind === 'arrow' && at.length > 1) {
    const [a, b] = at, way = Math.atan2(b[1] - a[1], b[0] - a[0]), long = Math.min(16, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
    for (const s of [2.6, -2.6]) { c.moveTo(...b); c.lineTo(b[0] + long * Math.cos(way + s), b[1] + long * Math.sin(way + s)); }
  }
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = '#000a'; c.lineWidth = 6; c.stroke(); c.strokeStyle = hue; c.lineWidth = 3.5; c.stroke();
}
function letters(c, [x, y], text, hue) {
  c.font = '600 16px system-ui, sans-serif'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = '#000c'; c.lineWidth = 5; c.strokeText(text, x, y); c.fillStyle = hue; c.fillText(text, x, y);
}
painted.push(() => {
  if (!restored && parts.length) { restored = true; try { marks = JSON.parse(localStorage.getItem(shelf())) || []; } catch { marks = []; } show(); sendSoon(); }
  paintMarks();
});
function paintMarks() {
  ink.width = canvas.width; ink.height = canvas.height; brush.scale(devicePixelRatio, devicePixelRatio);
  const r = rig();
  for (const m of marks) {
    if (hidden.has(m.on)) continue;
    const at = seen(m, r);
    if (m.kind === 'text') letters(brush, at[0], m.text, m.colour); else trace(brush, at, m.kind, m.colour);
  }
  if (live?.at) trace(brush, live.at, live.kind, live.colour);
}
window.paintMarks = paintMarks;

// ---- the list of marks
const shelf = () => `marks ${document.title}`;
/** Adds a mark, and says so to who keeps the trail. */
function addMark(m) { set([...marks, m]); dispatchEvent(new CustomEvent('mark-made', { detail: m })); }
function set(next) { const before = marks; done({ undo() { marks = before; keep(); }, redo() { marks = next; keep(); } }); marks = next; keep(); }
function keep() { try { localStorage.setItem(shelf(), JSON.stringify(marks)); } catch { /* Without storage they last until the page closes. */ } show(); draw(); sendSoon(); }
function show() {
  for (const b of document.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed', b.dataset.tool === tool);
  for (const b of document.querySelectorAll('[data-colour]')) b.setAttribute('aria-pressed', b.dataset.colour === colour);
  $('clear').disabled = !marks.length;
  ink.style.pointerEvents = tool === 'turn' ? 'none' : 'auto';
  ink.style.cursor = tool === 'text' ? 'text' : 'crosshair';
}
function choose(t) { finishNote(); tool = t; if (t !== 'turn') turnTo('markup'); show(); }

// ---- the pointer
function ring([ax, ay], [bx, by]) {
  return Array.from({ length: 48 }, (_, i) => { const t = i * Math.PI / 24; return [(ax + bx) / 2 + (bx - ax) / 2 * Math.cos(t), (ay + by) / 2 + (by - ay) / 2 * Math.sin(t)]; });
}
function rub(p) {
  const r = rig(), left = marks.filter(m => {
    if (hidden.has(m.on)) return true;
    const at = seen(m, r);
    if (m.kind === 'text') { brush.font = '600 16px system-ui, sans-serif'; return !(p[0] > at[0][0] - 6 && p[0] < at[0][0] + brush.measureText(m.text).width + 6 && Math.abs(p[1] - at[0][1]) < 14); }
    if (m.kind === 'circle') at.push(at[0]);
    return !at.some((b, i) => {
      const a = at[Math.max(i - 1, 0)], dx = b[0] - a[0], dy = b[1] - a[1], k = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy) < REACH;
    });
  });
  if (left.length < marks.length) set(left);
}
ink.onpointerdown = e => {
  // The right button, the space bar and a second finger move the model while a drawing tool is chosen.
  if (live && e.pointerId !== live.id) { const first = live.event; live = null; press(first); return press(e); }
  if (e.button || space || fingers.size) return press(e);
  // A button that keeps the focus would take the space bar for itself.
  finishNote(); document.activeElement?.blur(); ink.setPointerCapture(e.pointerId);
  const p = [e.clientX, e.clientY];
  live = { id: e.pointerId, event: e, from: p, colour, kind: { pen: 'line', circle: 'circle', arrow: 'arrow' }[tool] };
  if (tool === 'pen') live.at = [p];
  if (tool === 'erase') rub(p);
};
ink.onpointermove = e => {
  if (!live) return move(e);
  if (e.pointerId !== live.id) return;
  live.event = e;
  const p = [e.clientX, e.clientY];
  if (tool === 'erase') return rub(p);
  if (tool === 'pen') {
    for (const q of e.getCoalescedEvents?.() ?? [e]) { const last = live.at.at(-1); if (Math.hypot(q.clientX - last[0], q.clientY - last[1]) > 3) live.at.push([q.clientX, q.clientY]); }
  } else if (tool === 'circle') live.at = ring(live.from, p);
  else if (tool === 'arrow') live.at = [live.from, p];
  draw();
};
ink.onpointerup = e => {
  if (!live) return release(e, false);
  const done = live, p = [e.clientX, e.clientY]; live = null;
  if (tool === 'text') return startNote(p);
  if (!done.at) return;
  if (tool === 'pen' && done.at.length === 1) done.at.push([p[0] + .5, p[1]]);
  if (tool !== 'pen' && Math.hypot(p[0] - done.from[0], p[1] - done.from[1]) < 6) return draw();
  addMark(settle(done));
};
ink.onpointercancel = e => { live = null; fingers.delete(e.pointerId); draw(); };
ink.oncontextmenu = e => e.preventDefault();

// ---- notes
function startNote(p) { note.hidden = false; note.value = ''; note.at = p; note.style.left = `${Math.min(p[0], innerWidth - 230)}px`; note.style.top = `${p[1] - 17}px`; note.style.color = colour; note.focus(); }
function finishNote() {
  if (note.hidden) return;
  const text = note.value.trim(); note.hidden = true;
  if (text) addMark(settle({ kind: 'text', colour, text, at: [note.at] }));
}
note.onblur = finishNote;
note.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') finishNote(); if (e.key === 'Escape') { note.value = ''; finishNote(); } };

// ---- sending: every change goes to Claude by itself, once the hand has rested for a moment
const REST = 1200, AGAIN = 3000, sentShelf = () => `sent ${document.title}`;
let due = 0, sending = false;
function sendSoon(ms = REST) { clearTimeout(due); due = setTimeout(send, ms); }
function sent() { try { return localStorage.getItem(sentShelf()) || '[]'; } catch { return ''; } }
async function send() {
  if (live || !note.hidden || sending) return sendSoon();
  const now = JSON.stringify(marks), say = text => { $('sent').textContent = text; };
  if (now === sent()) return say(marks.length ? 'Claude can see this' : '');
  sending = true; say('Sending');
  try {
    paint();
    const all = document.createElement('canvas'); all.width = canvas.width; all.height = canvas.height;
    const c = all.getContext('2d'); c.fillStyle = getComputedStyle(document.body).backgroundColor; c.fillRect(0, 0, all.width, all.height);
    c.drawImage(canvas, 0, 0); for (const f of beneath) f(c); c.drawImage(ink, 0, 0);
    const short = x => typeof x === 'number' ? Math.round(x * 100) / 100 : x;
    const words = new TextEncoder().encode(JSON.stringify({ design: document.title, version, y_up: Boolean(design.y_up), view: { ...cam, eye: rig().eye }, apart: spread, step: $('step').textContent, hidden: [...hidden], marks: marks.map(m => ({ ...m, points: m.points.map(constructionAxes) })) }, (k, v) => short(v)));
    const long = new Uint8Array(4); new DataView(long.buffer).setUint32(0, words.length, true);
    const picture = await new Promise((yes, no) => all.toBlob(b => b ? yes(b) : no(Error('no picture')), 'image/png'));
    const got = await fetch('/marks', { method: 'POST', body: new Blob([long, words, picture]) });
    if (!got.ok) throw Error(got.status);
    try { localStorage.setItem(sentShelf(), now); } catch { /* Then a reload sends it once more. */ }
    if (now === JSON.stringify(marks)) say(marks.length ? 'Claude can see this' : '');
  } catch { say('Not sent, trying again'); sendSoon(AGAIN); }
  sending = false;
}

// ---- buttons and keys
const KEYS = { v: 'turn', p: 'pen', o: 'circle', a: 'arrow', t: 'text', e: 'erase' };
for (const b of document.querySelectorAll('[data-tool]')) b.onclick = () => choose(b.dataset.tool);
for (const b of document.querySelectorAll('[data-colour]')) b.onclick = () => { colour = b.dataset.colour; if (tool === 'turn') tool = 'pen'; show(); };
for (const b of document.querySelectorAll('[data-view]')) b.onclick = () => { [cam.turn, cam.tilt] = JSON.parse(b.dataset.view); fit(); draw(); };
$('clear').onclick = () => set([]);
addEventListener('keydown', e => {
  if (e.target.matches?.('#sizes input')) return;
  if (e.key === ' ') { space = true; if (e.target === document.body) e.preventDefault(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return again(e.shiftKey); }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') choose('turn'); else if (KEYS[e.key]) choose(KEYS[e.key]);
});
addEventListener('keyup', e => { if (e.key === ' ') space = false; });
addEventListener('blur', () => { space = false; });
show(); draw();
