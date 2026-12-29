// What the user looks at and points at, for any agent that asks. While they work only numbers are kept: where the camera and the pointer
// were. When an agent asks, those moments are played back by the viewer itself and laid out as one sheet of small pictures with their times.
// It goes to target/view on this computer and nowhere else.
const KEPT = 180000, EVERY = 100, CALM = 300, STALE = 2000;
// The pointer rests when it stays within STILL pixels for CALM ms.
const STILL = 24, REACH = 8, AGAIN = 1500;
const WIDE = 320, TALL = 200, CAPTION = 20, GAP = 4, LARGEST = 1600, PINK = '#ff2d95';
const me = Math.random().toString(36).slice(2), ink = $('ink');
let track = [], moments = [], open = null, mouse = null, view = null, clicks = [];
let shape = 0, marksOf = '', drawnAt = null, quiet = false, isLate = false, asked = { id: '', at: 0 };
let timer = 0, calling = 0, shown = 0, isStale = true, sending = false, answered = '';

const plain = (part, face) => !face || face === part ? 'face' : face.replace(part + ' ', '');
const near = (a, b, most) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= most;
const partOf = name => parts.find(p => p.name === name);

// ---- what is kept: numbers only
function record(now, isView) {
  if (isView || isLate || !view) view = { turn: cam.turn, tilt: cam.tilt, far: cam.far, focus: cam.focus, spread, hidden: [...hidden], shape, wide: canvas.clientWidth, high: canvas.clientHeight };
  isLate = false; if (moments.length > 400) moments = moments.slice(-200);
  track.push({ at: now, view, x: mouse ? mouse[0] : -1, y: mouse ? mouse[1] : -1 });
  if (track.length > 6000) track = track.slice(track.findIndex(t => now - t.at < KEPT) >>> 0);
}
/** One timer runs while something moves, and none when nothing does. */
function wake(now) { calling = now; if (!timer) timer = setTimeout(rest, CALM); }
function shut(now) { if (open) { open.to = Math.max(open.from, now); moments.push(open); open = null; } }

let recorded = 0;
addEventListener('pointermove', e => {
  if (e.target !== canvas && e.target !== ink) { if (mouse) { mouse = null; shut(Date.now()); } return; }
  const now = Date.now(); mouse = [e.clientX, e.clientY];
  // With a button down the hand turns the model or draws: that points at nothing.
  if (open && (e.buttons || !near(open.on, mouse, STILL))) shut(now);
  if (now - recorded >= 30) { recorded = now; record(now, false); }
  wake(now);
}, { capture: true, passive: true });
addEventListener('wheel', () => shut(Date.now()), { capture: true, passive: true });
document.documentElement.addEventListener('pointerleave', () => { mouse = null; shut(Date.now()); });
let seen = 0;
painted.push(() => {
  if (quiet) return;
  const now = Date.now(); isStale = true;
  // The last view of a quick change is kept by the next movement or rest.
  if (now - seen >= EVERY) { seen = now; record(now, true); } else isLate = true;
  wake(now);
});

// ---- what is pointed at: looked up once, when the hand rests
function target([x, y]) {
  const { first, solid } = cast(x, y); if (!first) return null;
  const p = partOf(first.part);
  return { part: p.name, what: plain(p.name, first.face), at: constructionAxes(sub(first.at, p.shift)), mark: p.mark, behind: solid && solid.part !== p.name ? solid.part : '' };
}
const edgeName = (p, edge) => `edge between ${p.seams[edge].between.map(i => plain(p.name, p.faces[i].name)).join(' and ')}`;
function pointed(now, from) {
  const edge = window.edgeAt(...mouse), p = edge && partOf(edge.part);
  const t = edge ? { part: p.name, what: edgeName(p, edge.edge), at: constructionAxes(edge.at), mark: p.mark, behind: '' } : target(mouse);
  if (open && t && open.part === t.part && open.what === t.what) { open.on = mouse; open.at = t.at; return; }
  shut(now); if (t) open = { ...t, did: 'pointed at', from, to: from, on: mouse };
}
/** A loop that the pointer drew in the last two seconds and closed. */
function loop(now) {
  const way = track.filter(t => now - t.at < 2000 && t.x >= 0 && t.view === view), end = way.at(-1);
  for (let i = way.length - 8; i >= 0; i--) {
    let low = [1e9, 1e9], high = [-1e9, -1e9], turned = 0;
    for (let k = i; k < way.length; k++) { const { x, y } = way[k]; low = [Math.min(low[0], x), Math.min(low[1], y)]; high = [Math.max(high[0], x), Math.max(high[1], y)]; }
    const size = Math.hypot(high[0] - low[0], high[1] - low[1]), mid = [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2];
    if (size < 30 || size > .7 * Math.hypot(view.wide, view.high) || Math.hypot(end.x - way[i].x, end.y - way[i].y) > .3 * size) continue;
    for (let k = i + 1; k < way.length; k++) { const a = Math.atan2(way[k - 1].y - mid[1], way[k - 1].x - mid[0]), b = Math.atan2(way[k].y - mid[1], way[k].x - mid[0]); turned += Math.atan2(Math.sin(b - a), Math.cos(b - a)); }
    if (Math.abs(turned) > 1.75 * Math.PI) return { mid, size, from: way[i].at, to: end.at };
  }
  return null;
}
function circled(l) {
  const last = moments.findLast(m => m.did === 'circled');
  if (last && l.from - last.to < AGAIN && near(last.on, l.mid, l.size / 2)) { last.to = l.to; return; }
  const t = target(l.mid); if (t) moments.push({ ...t, did: 'circled', from: l.from, to: l.to, on: l.mid });
}
function rest() {
  timer = 0; const now = Date.now(); if (!design) return;
  if (isLate) record(now, true);
  if (mouse && !fingers.size) {
    const last = track.filter(t => t.x >= 0 && now - t.at < CALM), before = track.findLast(t => t.x >= 0);
    const isStill = last.every(t => near([t.x, t.y], mouse, STILL)), l = !isStill || !open ? loop(now) : null;
    if (l) circled(l);
    if (isStill && (!open || !near(open.on, mouse, REACH))) pointed(now, last[0]?.at ?? before?.at ?? now);
  }
  const isCalm = now - calling >= CALM - 20;
  if (!mouse !== !drawnAt || mouse && !near(mouse, drawnAt, REACH)) isStale = true;
  if (isStale && !sending && (isCalm || now - shown > STALE)) screen(now);
  if (!isCalm) timer = setTimeout(rest, CALM);
}

picks.push(e => {
  const c = measured.at(-1), p = c && partOf(c.part), now = Date.now(); clicks.push(now); clicks = clicks.slice(-200); if (!p) return;
  shut(now); open = { part: p.name, what: c.edge === undefined ? plain(p.name, p.faces[c.face].name) : edgeName(p, c.edge), at: c.at ? constructionAxes(c.at) : null, mark: p.mark, behind: '', did: 'clicked', from: now, to: now, on: [e.clientX, e.clientY] };
  record(now, false);
});
const once = (did, part, what, at) => { const now = Date.now(); shut(now); moments.push({ did, part, what, at, mark: partOf(part)?.mark, behind: '', from: now, to: now, on: mouse }); record(now, true); };
addEventListener('part-chosen', () => { if (picked) once('chose in the list', picked.part, 'whole part', null); });
addEventListener('mark-made', ({ detail: m }) => {
  const at = m.kind === 'arrow' ? m.points.at(-1) : [0, 1, 2].map(k => m.points.reduce((s, p) => s + p[k], 0) / m.points.length), touched = [...new Set(m.touches.map(t => t.part))].filter(name => name !== m.on);
  once({ circle: 'drew a circle round', arrow: 'drew an arrow to', text: `wrote "${m.text}" on` }[m.kind] ?? 'drew on', m.on ?? 'nothing', m.touches.filter(t => t.part === m.on).map(t => plain(t.part, t.face)).slice(0, 3).join(', ') + (touched.length ? `, with ${touched.join(', ')}` : ''), at);
});
addEventListener('model-loaded', () => { shut(Date.now()); const now = parts.map(p => p.name + p.mark).join(); if (now !== marksOf) { marksOf = now; shape++; } isStale = true; wake(Date.now()); });

// ---- pictures: only the screen when it has come to rest, and the sheet when it is asked for
// A worker turns them into JPEG, so the page never waits for that. It also beats: behind another window the browser lets a page look for
// questions, and make a JPEG, only about once a second, but not a worker.
const HELP = `let c; setInterval(() => postMessage(0), 100);
onmessage = async ({ data: [job, picture] }) => {
  c ??= new OffscreenCanvas(1, 1); c.width = picture.width; c.height = picture.height; c.getContext('2d', { alpha: false }).drawImage(picture, 0, 0); picture.close();
  postMessage([job, await c.convertToBlob({ type: 'image/jpeg', quality: .9 })]);
};`;
const jobs = new Map(); let helper = null, job = 0, looking = false;
try {
  helper = new Worker(URL.createObjectURL(new Blob([HELP], { type: 'text/javascript' })));
  helper.onerror = () => { helper = null; for (const { no } of jobs.values()) no(Error('no picture')); jobs.clear(); };
  helper.onmessage = async ({ data }) => {
    if (data) { jobs.get(data[0])?.yes(data[1]); jobs.delete(data[0]); return; }
    if (looking || performance.now() - (window.polled ?? 0) < 250) return;
    looking = true; try { const { ask } = await (await fetch('/state')).json(); if (ask) dispatchEvent(new CustomEvent('asked', { detail: ask })); } catch { /* The page itself says that the viewer has stopped. */ } looking = false;
  };
} catch { helper = null; /* Then the page makes them itself. */ }
function jpeg(sheet) {
  if (!helper) return sheet.convertToBlob({ type: 'image/jpeg', quality: .9 });
  const picture = sheet.transferToImageBitmap();
  return new Promise((yes, no) => { jobs.set(++job, { yes, no }); helper.postMessage([job, picture], [picture]); });
}
/** Four bytes of length, a description, and a picture. */
async function post(path, words, sheet) {
  const picture = await jpeg(sheet);
  const text = new TextEncoder().encode(JSON.stringify(words, (k, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)), long = new Uint8Array(4); new DataView(long.buffer).setUint32(0, text.length, true);
  const got = await fetch(path, { method: 'POST', body: new Blob([long, text, picture]) }); if (!got.ok) throw Error(got.status);
}
const board = (wide, tall) => { const c = new OffscreenCanvas(wide, tall).getContext('2d', { alpha: false }); c.fillStyle = getComputedStyle(document.body).backgroundColor; c.fillRect(0, 0, wide, tall); return c; };
/** The pointer and the way it came, drawn at `on(x, y)`. */
function pointer(c, on, way, size, isClick) {
  if (!way.length) return;
  c.lineCap = c.lineJoin = 'round'; c.beginPath(); way.forEach((t, i) => c[i ? 'lineTo' : 'moveTo'](...on(t.x, t.y))); c.strokeStyle = PINK + '88'; c.lineWidth = size * .6; c.stroke();
  const [x, y] = on(way.at(-1).x, way.at(-1).y);
  c.beginPath(); c.arc(x, y, isClick ? size * 1.7 : size, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = size * .8; c.stroke(); c.strokeStyle = PINK; c.lineWidth = size * .45; c.stroke();
  if (isClick) { c.beginPath(); c.arc(x, y, size * .7, 0, 7); c.fillStyle = PINK; c.fill(); }
}
/** Paints the model as it was seen, without what only belongs to the present. */
function replay(v) { Object.assign(cam, { turn: v.turn, tilt: v.tilt, far: v.far, focus: v.focus }); hidden = new Set(v.hidden); if (spread !== v.spread) { spread = v.spread; place(); } paint(); window.paintMarks(); }

async function screen(now) {
  sending = true; isStale = false; shown = now; drawnAt = mouse;
  try {
    // Painted again, for the browser clears it once it has been shown.
    quiet = true; try { paint(); } finally { quiet = false; }
    const k = Math.min(1, LARGEST / Math.max(canvas.width, canvas.height)), c = board(Math.round(canvas.width * k), Math.round(canvas.height * k)), d = c.canvas.width / canvas.clientWidth;
    c.drawImage(canvas, 0, 0, c.canvas.width, c.canvas.height); for (const f of beneath) f(c); c.drawImage(ink, 0, 0, c.canvas.width, c.canvas.height);
    if (mouse) pointer(c, (x, y) => [x * d, y * d], [{ x: mouse[0], y: mouse[1] }], 10, false);
    const at = measured.at(-1);
    await post('/now', {
      at: now, design: document.title, version, picked: picked ? `${picked.part}${picked.whole ? '' : `: ${plain(picked.part, picked.face)}`}` : '', picked_at: at?.at ? constructionAxes(at.at) : [],
      sizes: $('size').hidden ? [] : [...$('size').children].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean), pointing: open ? `${open.part}: ${open.what}` : '', pointing_at: open?.at ?? [],
      step: $('apart').hidden ? '' : $('step').textContent, hidden: [...hidden], state: $('state').textContent, camera: { focus: constructionAxes(cam.focus), eye: constructionAxes(rig().eye) },
    }, c.canvas);
  } catch { isStale = true; /* The viewer is starting again, and the next look tells it. */ }
  sending = false;
}

/** The part of the window that holds the model and the pointer: its corner, and how much smaller it is in a frame. */
function around(at, w, h) {
  const r = rig(), some = at ? [at] : [];
  for (const p of parts) if (!hidden.has(p.name)) for (let i = 0; i < 8; i++) {
    const d = sub(add([0, 1, 2].map(k => (i >> k & 1 ? p.high : p.low)[k]), p.shift), r.eye), far = -dot(d, r.back), k = LENS * h / 2 / far;
    // Behind the eye: then the model fills the window.
    some.push(...(far > 0 ? [[w / 2 + dot(d, r.right) * k, h / 2 - dot(d, r.up) * k]] : [[0, 0], [w, h]]));
  }
  if (!some.length) some.push([0, 0], [w, h]);
  const end = (k, most, pad) => [Math.max(0, Math.min(...some.map(q => q[k])) - pad), Math.min(most, Math.max(...some.map(q => q[k])) + pad)], [x0, x1] = end(0, w, 25), [y0, y1] = end(1, h, 25);
  const k = Math.min(WIDE / Math.max(1, x1 - x0), TALL / Math.max(1, y1 - y0), 1);
  return [(x0 + x1 - WIDE / k) / 2, (y0 + y1 - TALL / k) / 2, k];
}

/** As much of a text as fits. The list has all of it. */
function cut(c, text, wide) { let n = text.length; while (n && c.measureText(n < text.length ? text.slice(0, n) + '…' : text).width > wide) n--; return n < text.length ? text.slice(0, n) + '…' : text; }

const ago = (t, now) => `-${(Math.max(0, now - t) / 1000).toFixed(1)}s`;
const clock = t => { const d = new Date(t), two = n => String(n).padStart(2, '0'); return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`; };
/** `most` moments of the track since then: each thing that was pointed at, and the rest evenly in between. */
function chosen_of(all, since, now, most) {
  const first = Math.max(0, track.findLastIndex(t => t.at <= since)), list = track.slice(first); if (!list.length) return [];
  const at = t => Math.max(0, list.findLastIndex(q => q.at <= t)), taken = new Set();
  for (const m of all.slice(-most)) taken.add(at(m.did === 'circled' ? m.to : (m.from + m.to) / 2));
  // The rest evenly over what moved, so that a long rest takes no more than one.
  // Of a quick change the last view counts, for that is the one that stayed.
  const each = new Map(); list.forEach((t, k) => each.set(Math.floor(t.at / 200), k));
  const others = [...each.values()].filter(k => ![...taken].some(j => j === k || list[j].view === list[k].view && Math.abs(list[j].at - list[k].at) < 150));
  const count = Math.min(others.length, most - taken.size); for (let i = 0; i < count; i++) taken.add(others[Math.floor((i + .5) * others.length / count)]);
  return [...taken].sort((a, b) => a - b).map(k => list[k]);
}
function told(m, now) {
  const p = partOf(m.part), place = m.at ? ` at ${m.at.map(x => +x.toFixed(1)).join(', ')} mm` : '', long = m === open ? ', still there' : m.to - m.from >= 100 ? `, ${((m.to - m.from) / 1000).toFixed(1)} s` : '';
  return `${ago(m.from, now).padStart(8)}  ${m.did} ${m.part}${m.what ? `: ${m.what}` : ''}${place}${long}${m.behind ? `, ${m.behind} behind it` : ''}${!p && m.part !== 'nothing' ? '  [this part is gone since]' : p && p.mark !== m.mark ? '  [this part has changed since]' : ''}`;
}
/** Everything asked for, made in one go: the page never shows any of it. */
async function answer(id, last, most) {
  const now = Date.now(), since = now - last * 1000, all = [...moments, ...(open ? [open] : [])].filter(m => m === open || m.to >= since);
  const frames = chosen_of(all, since, now, most), across = Math.min(frames.length, Math.ceil(Math.sqrt(frames.length * 1.5))) || 1, down = Math.ceil(frames.length / across) || 1;
  const c = board(across * (WIDE + GAP) + GAP, down * (TALL + CAPTION + GAP) + GAP), others = painted.splice(0), was = { view: { ...cam, spread, hidden: [...hidden] }, picked, measured, hidden };
  try {
    picked = null; measured = []; let last = null;
    frames.forEach((t, i) => {
      const v = t.view, x = GAP + i % across * (WIDE + GAP), y = GAP + Math.floor(i / across) * (TALL + CAPTION + GAP);
      if (last !== v) { replay(v); last = v; }
      // The height of the window sets the scale, and its middle stays the middle.
      const w = canvas.clientWidth, h = canvas.clientHeight, px = (a, b) => [w / 2 + (a - v.wide / 2) * h / v.high, h / 2 + (b - v.high / 2) * h / v.high];
      const [left, top, k] = around(t.x >= 0 ? px(t.x, t.y) : null, w, h), d = canvas.width / w, on = (a, b) => { const q = px(a, b); return [x + (q[0] - left) * k, y + (q[1] - top) * k]; };
      for (const from of [canvas, ink]) c.drawImage(from, left * d, top * d, WIDE / k * d, TALL / k * d, x, y, WIDE, TALL);
      const near = all.find(m => m.from - 50 <= t.at && m.to + 50 >= t.at) ?? (open && t.at >= open.from ? open : null);
      c.save(); c.beginPath(); c.rect(x, y, WIDE, TALL); c.clip();
      if (t.x >= 0) pointer(c, on, track.filter(q => q.x >= 0 && q.at <= t.at && q.at >= (near?.did === 'circled' ? near.from : t.at - 800) && q.view === v), 6, clicks.some(q => t.at >= q - 40 && t.at - q < 500));
      c.restore();
      c.fillStyle = '#16181c'; c.fillRect(x, y + TALL, WIDE, CAPTION); c.font = '600 13px "Segoe UI", system-ui, sans-serif'; c.textBaseline = 'middle';
      c.fillStyle = '#ffd166'; c.fillText(`${ago(Math.max(since, t.at), now)}  ${clock(Math.max(since, t.at))}`, x + 6, y + TALL + CAPTION / 2 + 1);
      c.fillStyle = '#fff'; c.fillText(cut(c, near ? `${near.part}: ${near.what}` : v.shape !== shape ? '(before the last change)' : '', WIDE - 134), x + 128, y + TALL + CAPTION / 2 + 1);
    });
  } finally {
    ({ picked, measured, hidden } = was); const { turn, tilt, far, focus } = was.view; Object.assign(cam, { turn, tilt, far, focus }); if (spread !== was.view.spread) { spread = was.view.spread; place(); }
    painted.push(...others); quiet = true; try { paint(); } finally { quiet = false; }
  }
  const isOld = frames.some(t => t.view.shape !== shape);
  const text = `${document.title}, the last ${last} s in the viewer:\n${all.map(m => told(m, now)).join('\n') || '  nothing: the pointer rested on no part'}\n${frames.length} frames with their times${isOld ? '; the model was changed since the first of them, and all show it as it is now' : ''}\n`;
  await post('/looked', { id, at: now, text }, c.canvas);
}
addEventListener('asked', async ({ detail }) => {
  const [, id, last, most] = /^(\d+) (\d+) (\d+)$/.exec(detail) ?? []; if (!id || answered === id || !design || Date.now() - id > 10000) return;
  if (asked.id !== id) asked = { id, at: Date.now() };
  // Of several pages the one that was used last answers, and any other if that one is gone.
  try { if (![null, me].includes(localStorage.getItem('bloodworks.eyes')) && Date.now() - asked.at < 600) return; } catch { /* Then each one answers. */ }
  answered = id;
  answer(id, +last, +most).catch(e => console.error(e));
});
const claim = () => { try { localStorage.setItem('bloodworks.eyes', me); } catch { /* Then each page answers. */ } };
canvas.addEventListener('pointerenter', claim); ink.addEventListener('pointerenter', claim);
addEventListener('pagehide', () => { try { if (localStorage.getItem('bloodworks.eyes') === me) localStorage.removeItem('bloodworks.eyes'); } catch { /* Nothing was kept there. */ } });
// A page may be closed or put to sleep, so it leaves what is asked for most often behind.
document.addEventListener('visibilitychange', () => { if (document.hidden && design && track.length) answer('0', 20, 24).catch(() => {}); });
