// The photograph: Blender's picture of the same view, to the right of a line that can be moved. It is taken again whenever the view or the
// model rests, a rough one first.
const photo = $('photo'), line = $('line'), told = $('told');
const REST = 150, LOOK = 60, MOST = 1800;
let on = false, share = .5, sight = '', build = 0, wanted = 0, have = null, due = 0;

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
  const now = look();
  if (now === sight && build === version) return;
  // A picture from another place is of no use. One of the model before the last change still is, until the new one comes.
  if (now !== sight) { have = null; lay(); }
  sight = now; build = version; wanted = 0; clearTimeout(due); due = setTimeout(ask, REST);
});
async function ask() {
  const id = wanted = Date.now(), k = Math.min(1, MOST / Math.max(canvas.width, canvas.height));
  told.textContent = 'Rendering';
  try {
    const got = await post({ id, cam, wide: Math.round(canvas.width * k), high: Math.round(canvas.height * k), shifts: Object.fromEntries(parts.map(p => [p.name, p.shift])), hidden: [...hidden] });
    if (!got.ok) throw Error(got.status);
    for (let stage = ''; on && wanted === id;) {
      const r = await (await fetch('/rendered')).json();
      if (r.trouble && (r.id === id || !r.id)) { told.textContent = r.trouble; return; }
      if (r.id === id && stage !== `${r.fine}`) {
        const next = new Image(); next.src = URL.createObjectURL(await (await fetch('/render.jpg')).blob()); await next.decode();
        if (wanted !== id) return URL.revokeObjectURL(next.src);
        if (photo.src) URL.revokeObjectURL(photo.src);
        photo.src = next.src; have = next; stage = `${r.fine}`; lay();
        told.textContent = r.fine ? `Rendered in ${(r.ms / 1000).toFixed(1)} s` : 'Refining';
        if (r.fine) return;
      }
      await new Promise(go => setTimeout(go, LOOK));
    }
  } catch { if (wanted === id) { told.textContent = 'Not rendered, trying again'; due = setTimeout(ask, 2000); } }
}
$('shoot').onclick = () => { on = !on; $('shoot').setAttribute('aria-pressed', on); sight = ''; wanted = 0; have = null; clearTimeout(due); lay(); draw(); };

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
