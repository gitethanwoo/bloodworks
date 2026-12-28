// The photograph: Blender's picture of the same view, to the right of a line that can be moved. While the view moves it follows with small
// quick pictures; once the view or the model rests a good one is taken.
const photo = $('photo'), line = $('line'), told = $('told');
const REST = 120, LOOK = 6, MOST = 1800;
let on = false, share = .5, sight = '', build = 0, since = 0, busy = false, have = null;

const post = body => fetch('/render', { method: 'POST', body: JSON.stringify(body) });
function lay() {
  const x = share * innerWidth;
  photo.style.clipPath = `inset(0 0 0 ${x}px)`; line.style.left = `${x}px`; line.setAttribute('aria-valuenow', Math.round(share * 100));
  photo.hidden = !on || !have; line.hidden = told.hidden = !on;
}
/** What the camera sees, but for the model itself. */
const look = () => JSON.stringify([cam, spread, [...hidden], canvas.width, canvas.height]);
painted.push(() => {
  if (!on || !version) return;
  const now = look(); if (now === sight && build === version) return;
  sight = now; build = version; since = performance.now(); keepUp();
});
const wait = ms => new Promise(go => setTimeout(go, ms));
/** Takes pictures until there is a good one of what is on the screen. */
async function keepUp() {
  if (busy) return;
  busy = true;
  while (on) {
    const quick = performance.now() - since < REST, seen = sight, from = build;
    try { if (!await take(quick, () => sight === seen && build === from)) break; }
    catch { told.textContent = 'Trying again'; await wait(2000); continue; }
    if (sight === seen && build === from) { if (!quick) break; await wait(Math.max(0, since + REST - performance.now())); }
  }
  busy = false;
}
/** Has one picture taken and shows it. False if there will be none. Another page may ask in between: then this one asks again. */
async function take(quick, still) {
  const asked = async () => (await fetch('/rendered')).json(), id = Date.now(), k = Math.min(1, MOST / Math.max(canvas.width, canvas.height)) * (quick ? .5 : 1);
  told.textContent = quick && have ? 'Live' : 'Rendering';
  const got = await post({ id, quick, cam: { ...cam, focus: constructionAxes(cam.focus) }, wide: Math.round(canvas.width * k), high: Math.round(canvas.height * k), shifts: Object.fromEntries(parts.map(p => [p.name, constructionAxes(p.shift)])), hidden: [...hidden] });
  if (!got.ok) throw Error(got.status);
  for (let stage = ''; on && (quick || still()); await wait(LOOK)) {
    const r = await asked();
    if (r.trouble && (r.id === id || !r.id)) { told.textContent = r.trouble; return false; }
    if (r.id > id) return take(quick, still);
    if (r.id !== id || stage === `${r.fine}`) continue;
    const next = new Image(); next.src = URL.createObjectURL(await (await fetch('/render.jpg')).blob()); await next.decode();
    if ((await asked()).id !== id) { URL.revokeObjectURL(next.src); continue; }
    if (photo.src) URL.revokeObjectURL(photo.src);
    photo.src = next.src; have = next; stage = `${r.fine}`; lay();
    if (r.fine) { if (!quick) told.textContent = `Rendered in ${(r.ms / 1000).toFixed(1)} s`; return true; }
  }
  return true;
}
$('shoot').onclick = () => { on = !on; $('shoot').setAttribute('aria-pressed', on); sight = ''; have = null; lay(); draw(); };

// The line between the two.
const put = x => { share = Math.min(1, Math.max(0, x)); lay(); };
line.onpointerdown = e => line.setPointerCapture(e.pointerId);
line.onpointermove = e => { if (line.hasPointerCapture(e.pointerId)) put(e.clientX / innerWidth); };
line.onkeydown = e => { const by = { ArrowLeft: -.02, ArrowRight: .02 }[e.key]; if (by) { e.preventDefault(); put(share + by); } };
addEventListener('resize', lay);
/** For a drawing that is sent: what the page shows is what it shows. */
beneath.push(c => {
  if (!on || !have) return;
  const x = share * c.canvas.width; c.save(); c.beginPath(); c.rect(x, 0, c.canvas.width - x, c.canvas.height); c.clip(); c.drawImage(have, 0, 0, c.canvas.width, c.canvas.height); c.restore();
});
lay();
