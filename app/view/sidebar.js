import {start} from '/sidebar/host.js';

const panel = document.getElementById('sidebar');
const toggle = document.getElementById('sidebar-toggle');
const narrow = matchMedia('(max-width: 720px)');
let open = !narrow.matches;
let assembly = null;
let entries = [];
let surface;

function showPanel() {
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => { open = !open; showPanel(); };
narrow.addEventListener('change', () => { open = !narrow.matches; showPanel(); });

function useAction(action) {
  if (action >= 1 && action <= 5) {
    if (parts.length) document.querySelectorAll('[data-view]')[action - 1]?.click();
  } else if (action === 6) {
    document.getElementById('all').click();
  } else if (action === 7) {
    document.getElementById('shoot').click();
  } else if (action >= 8) {
    const name = entries[action - 8]?.name;
    if (!name) return;
    if (hidden.has(name)) hidden.delete(name);
    else {
      hidden.add(name);
      if (picked?.part === name) picked = null;
    }
    tell();
    draw();
  }
}

panel.hidden = false;
try {
  surface = await start({
    captureScroll: true,
    beforeStep(ui) {
      entries = parts;
      const labels = entries.map(p => (hidden.has(p.name) ? '○  ' : '●  ') + p.name).join('\n');
      if (labels !== assembly && ui.setAssembly(labels)) assembly = labels;
    },
    afterStep(ui) {
      const action = ui.takeAction();
      if (action) queueMicrotask(() => useAction(action));
    },
  });
  document.body.classList.add('sidebar-ready');
  showPanel();
  window.addEventListener('assembly-change', () => surface.refresh());
} catch (error) {
  panel.hidden = true;
  console.warn('Blood UI sidebar unavailable', error);
}
