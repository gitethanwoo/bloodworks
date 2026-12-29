// The existing design dimensions pane. Only sizes that the model declares editable
// get controls. Both controls send the same request for the model that supplied them.
document.head.insertAdjacentHTML('beforeend', `<style>
  #sizes { top: var(--ribbon); right: 0; bottom: var(--strip); width: 300px; overflow-y: auto; padding: 0 12px 12px; border-width: 0 0 0 1px; }
  #sizes h2 { margin: 10px -12px 4px; padding: 3px 12px; font-size: 12.5px; font-weight: 600; background: #e4e6ea; }
  #sizes header { position: sticky; top: 0; z-index: 1; margin: 0 -12px; padding: 3px 12px; text-align: center; font-weight: 600; background: var(--head); }
  #sizes header + h2 { margin-top: 0; } #sizes h2 small { font-weight: 400; color: var(--soft); }
  #sizes div, #sizes label { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 2px 0; }
  #sizes span { color: var(--soft); overflow: hidden; text-overflow: ellipsis; } #sizes b { font-weight: 500; white-space: nowrap; }
  #sizes input { font: inherit; color: inherit; accent-color: var(--steel); }
  #sizes input[type=number] { width: 76px; padding: 2px 4px; text-align: right; border: 1px solid var(--rule); }
  #sizes input[type=range] { width: 100%; margin: 0 0 4px; cursor: ew-resize; }
  #sizes input:disabled { cursor: wait; }
  /* Keep controls under the pointer when a message wraps. Longer errors scroll here. */
  #sizes:has(input) output, #sizes output:not(:empty) { display: block; background: var(--bar); margin: 3px -12px -3px; padding: 5px 12px; text-align: left; font-weight: 400; overflow-wrap: anywhere; height: 2.8em; line-height: 1.4; overflow: auto; }
  #sizes output.bad { color: var(--bad); }
</style>`);
document.body.insertAdjacentHTML('beforeend', '<aside id="sizes" class="plate" aria-label="Dimensions" hidden><header>Design Dimensions<output aria-live="polite"></output></header></aside>');
const box = $('sizes'), header = box.firstChild, status = header.querySelector('output');
const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const label = s => [s.group, s.name].filter(Boolean).join(' · ');
const hint = 'Drag a slider or enter a value.';
const show = (message, bad = false) => { status.textContent = message; status.classList.toggle('bad', bad); status.scrollTop = 0; };
const display = (value, unit) => unit === 'count' ? String(value) : unit === 'times' ? value + '×' : unit === 'deg' ? value + '°' : [value, unit].join(' ').trim();
let pending = null;

// Native ranges can return to their starting value without a final input or change.
// Wait through mouseup for a change, then discard only that unfinished preview.
let preview = null;
function cancelPreview(event) {
  const draft = preview;
  if (event?.pointerId != null && draft?.pointer != null && event.pointerId !== draft.pointer) return;
  preview = null;
  if (draft) draft.reset();
}
function endPreview(event) {
  const draft = preview;
  if (draft) setTimeout(() => { if (preview === draft) cancelPreview(event); }, 0);
}
addEventListener('blur', cancelPreview);
addEventListener('pointerup', endPreview, true);
addEventListener('pointercancel', cancelPreview, true);

function busy() {
  box.setAttribute('aria-busy', !!pending);
  for (const input of box.querySelectorAll('input')) input.disabled = !!pending;
}

// Polling and the POST can finish in either order. Keep the old geometry until the
// server publishes its replacement and the page actually displays that revision.
function confirm() {
  if (!pending?.accepted || version < pending.accepted) return;
  const { key, name, value, unit } = pending;
  const size = design.sizes.find(s => s.edit?.key === key);
  if (size?.unit === unit && size.value === value) show(`${name} saved at ${display(value, unit)}.`);
  else show(`The model changed again. Check ${name} before editing.`, true);
  pending = null;
  busy();
}

async function submit(s, value, reset) {
  const order = { design: designId, version, key: s.edit.key, value, unit: s.unit };
  pending = { ...order, name: s.name };
  busy();
  show(`Building ${s.name} at ${display(value, s.unit)}…`);
  let why = 'Could not confirm the change. Check the current value before retrying.';
  try {
    const response = await fetch('/parameters', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Bloodworks': 'edit' }, body: JSON.stringify(order),
    });
    const reply = await response.json();
    if (!response.ok) {
      if (typeof reply.error === 'string' && reply.error) why = reply.error;
    } else if (reply.design === order.design && Number.isSafeInteger(reply.version) && reply.version > order.version) {
      pending.accepted = reply.version;
      confirm();
      return;
    }
  } catch { /* A lost reply does not tell us whether the build succeeded. */ }
  pending = null;
  reset(); busy();
  show(`${s.name} · ${why}`, true);
}

function editable(s) {
  const e = s.edit;
  return typeof designId === 'string' && designId && Number.isSafeInteger(version) && version > 0 &&
    e && typeof e.key === 'string' && e.key.trim() &&
    typeof s.unit === 'string' && [s.value, e.min, e.max, e.step, e.initial].every(Number.isFinite) &&
    e.min < e.max && e.step > 0 && e.initial >= e.min && e.initial <= e.max &&
    s.value >= e.min && s.value <= e.max &&
    design.sizes.filter(other => other.edit?.key === e.key).length === 1;
}

function control(s) {
  const { key, min, max, step } = s.edit;
  const title = `${label(s)} · ${min}–${max} ${s.unit} · step ${step}`;
  const input = type => {
    const el = Object.assign(document.createElement('input'), { type, min, max, step, title, value: s.value, required: true });
    el.dataset.key = key;
    el.setAttribute('aria-label', `${label(s)} ${s.unit}${type === 'range' ? ' slider' : ''}`);
    return el;
  };
  const number = input('number'), slider = input('range');
  if (!number.validity.valid || slider.valueAsNumber !== s.value) return false;
  const row = make('label', ''), value = make('b', '');
  value.append(number, ' ' + s.unit);
  row.append(make('span', s.name), value);
  box.append(row, slider);
  const model = design;
  const active = () => !pending && design === model && number.isConnected;
  let typed = false, pointer;
  const reset = () => { typed = false; number.value = slider.value = s.value; };
  const change = () => {
    if (!active()) return;
    typed = false;
    const n = number.valueAsNumber;
    if (!number.validity.valid || !Number.isFinite(n)) {
      reset();
      show(`${s.name} needs ${min}–${max} ${s.unit} in steps of ${step}. Restored ${s.value} ${s.unit}.`, true);
    } else if (n !== s.value) submit(s, n, reset);
    else reset();
  };
  slider.onpointerdown = e => { pointer = e.pointerId; };
  slider.oninput = () => {
    if (!active()) return;
    if (preview && preview.reset !== reset) cancelPreview();
    preview = { reset, pointer };
    typed = false;
    number.value = slider.value;
  };
  slider.onchange = () => {
    if (!active()) return;
    if (preview && preview.reset !== reset) cancelPreview();
    preview = null;
    number.value = slider.value;
    change();
  };
  slider.onblur = slider.onlostpointercapture = endPreview;
  number.onfocus = cancelPreview;
  number.onchange = change;
  number.onblur = () => { if (typed) change(); };
  number.oninput = () => { typed = true; slider.value = number.validity.valid ? number.value : s.value; };
  number.onkeydown = e => {
    if (e.key === 'Escape') { e.preventDefault(); reset(); show(hint); }
    else if (e.key === 'Enter') { e.preventDefault(); change(); }
  };
  return true;
}

function render() {
  preview = null;
  const top = box.scrollTop;
  const row = (name, value) => {
    const d = make('div', '');
    d.append(make('span', name), make('b', value)); box.append(d);
  };
  const heading = (text, more) => {
    const h = make('h2', text);
    if (more) h.append(make('small', ' ' + more));
    box.append(h);
  };
  box.replaceChildren(header);
  heading('Overall', 'put together');
  const axes = design.y_up ? [0, 2, 1] : [0, 1, 2];
  ['Width', 'Depth', 'Height'].forEach((name, k) => {
    const i = axes[k], exact = design.sharp[i];
    row(name, `${exact ? '' : '≈ '}${+design.whole[i].toFixed(exact ? 3 : 2)} mm`);
  });
  let last = '';
  for (const s of design.sizes) {
    if (s.group !== last) heading(last = s.group);
    if (!editable(s) || !control(s)) row(s.name, Number.isFinite(s.value) ? `${+s.value.toFixed(4)} ${s.unit}` : 'Unavailable');
  }
  box.scrollTop = top;
  busy();
}

function openPane(on) {
  box.hidden = !on;
  document.body.classList.toggle('paned', on);
  $('list').setAttribute('aria-pressed', on);
}
$('list').onclick = () => { openPane(box.hidden); fit(); draw(); };
addEventListener('model-loaded', ({ detail }) => {
  if (reconnect && pending?.accepted > version) {
    pending = null;
    show('The viewer restarted. Check the current dimensions before retrying.', true);
  }
  render();
  if (!pending && !status.classList.contains('bad')) show(box.querySelector('input') ? hint : '');
  if (detail.first && Number.isFinite(detail.sizes)) { openPane(true); box.scrollTop = detail.sizes; }
  confirm();
});
