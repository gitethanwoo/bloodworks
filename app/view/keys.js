// The keys that SolidWorks has for looking: F, Escape, the arrows, Tab over a part, and Ctrl with 1 to 8. Chrome on Windows keeps Ctrl with a
// number for its tabs, so the number alone does the same.
const STEP = 15 * Math.PI / 180;
const canvas = document.getElementById('view'), views = [...document.querySelectorAll('[data-view]')];
let over = null;
canvas.addEventListener('pointermove', e => { over = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerleave', () => { over = null; });

/** Turns the camera straight onto the flat face that is picked. */
function normalTo() {
  const p = picked && parts.find(p => p.name === picked.part), face = p?.faces[picked.index];
  if (face?.kind !== 'plane') return;
  let n = unit(face.nums.slice(0, 3)); if (dot(n, rig().back) < 0) n = times(n, -1);
  n = modelAxes(n);
  cam.tilt = Math.max(-1.56, Math.min(1.56, Math.asin(n[1])));
  if (Math.hypot(n[0], n[2]) > 1e-6) cam.turn = Math.atan2(n[0], n[2]);
  fit(); draw();
}
const menu = document.getElementById('ways'), way = document.getElementById('way');
const show = on => { menu.hidden = !on; way.setAttribute('aria-expanded', on); };
way.addEventListener('click', () => show(menu.hidden));
menu.addEventListener('click', () => show(false));
document.getElementById('normal').onclick = normalTo;
addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !way.contains(e.target)) show(false); }, true);
addEventListener('keydown', e => {
  if (e.metaKey || e.altKey || e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const free = e.target === document.body, digit = /^Digit([1-8])$/.exec(e.code)?.[1], arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (digit && !e.shiftKey) { if (digit === '8') normalTo(); else views.find(b => b.dataset.key === digit).click(); }
  else if (e.ctrlKey) return;
  else if (e.key.toLowerCase() === 'f') { fit(); draw(); }
  else if (e.key === 'Escape') { show(false); if (picked) choosePart(null); return; }
  else if (arrow && free) { const by = e.shiftKey ? Math.PI / 2 : STEP; about = centre(); orbit(arrow[0] * by / .008, arrow[1] * by / .008); mark(null); draw(); }
  else if (e.key === 'Tab' && free && over) {
    // With Shift, the nearest hidden part under the pointer comes back.
    const all = parts.filter(p => hidden.has(p.name)).map(p => p.name), before = new Set(hidden);
    if (e.shiftKey) { hidden.clear(); for (const p of parts) if (!all.includes(p.name)) hidden.add(p.name); }
    const hit = cast(...over).first?.part;
    hidden = before; if (hit) { isolation = null; if (e.shiftKey) hidden.delete(hit); else hidden.add(hit); if (picked?.part === hit) choosePart(null); }
    tell(); draw();
  } else return;
  e.preventDefault();
});

/** Opens the page of the part that is picked at its print sheet, or that of the whole design. */
const sheet = () => open(`/pages/index.html#${picked ? `part=${encodeURIComponent(picked.part)}` : 'sheet'}`, 'sheets');
document.getElementById('drawing').addEventListener('click', sheet);
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'p') { e.preventDefault(); sheet(); } });
