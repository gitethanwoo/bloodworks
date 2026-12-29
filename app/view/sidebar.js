// The parts tree down the left side. It is drawn with Blood UI (assets/view-sidebar); what it shows is written here, and what is clicked comes
// back as a number. Without the built files in target/view-sidebar the page works on with no tree.
const $ = id => document.getElementById(id), panel = $('sidebar'), toggle = $('sidebar-toggle');
const narrow = matchMedia('(max-width: 720px)');
const FASTENER = /\b(screw|grub|bolt|nut|washer|rivet|pin)s?\b/i;
const groups = viewState.groups;
let open = !narrow.matches, shownPick = null, sent = null, rows = [], surface;
addEventListener('model-loaded', () => { shownPick = picked?.part ?? null; });

function dock(initial = false) {
  panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('docked', open && !narrow.matches);
  if (parts.length) { if (!initial || !viewState.restored) fit(); draw(); }
}
toggle.onclick = () => { open = !open; dock(); };
narrow.addEventListener('change', () => { open = !narrow.matches; dock(); });

const written = name => name[0].toUpperCase() + name.slice(1);
/** The rows as they are now: { depth, kind, parts, name }. */
function tree() {
  if (!design) return [];
  const main = [], small = [];
  for (const p of parts) (FASTENER.test(p.name) ? small : main).push(p);
  // What was picked in the model is brought into sight in the tree.
  if (picked && picked.part !== shownPick) { groups.assembly = true; if (small.some(p => p.name === picked.part)) groups.fasteners = true; }
  shownPick = picked?.part ?? null;
  const { assembly: root, fasteners } = groups;
  const row = depth => p => ({ depth, kind: 'part', parts: [p], name: written(p.name) }), all = [{ depth: 0, kind: root ? 'open' : 'shut', parts, name: design.title }];
  if (!root) return all;
  all.push(...main.map(row(1)));
  if (small.length) all.push({ depth: 1, kind: fasteners ? 'open' : 'shut', parts: small, name: `Fasteners (${small.length})` });
  return fasteners ? [...all, ...small.map(row(2))] : all;
}
const tint = p => p.colour.reduce((n, c) => n * 256 + Math.round(Math.min(1, c) * 255), 0);
const line = r => [r.depth, r.kind, +r.parts.every(p => hidden.has(p.name)), +(r.kind === 'part' && picked?.part === r.parts[0].name), tint(r.parts[0]), r.name.replace(/[\t\n]/g, ' ')].join('\t');

function clicked(action) {
  const r = rows[(action - 1) >> 1]; if (!r) return;
  if (action % 2 === 0) {
    isolation = null;
    const show = r.parts.every(p => hidden.has(p.name));
    for (const p of r.parts) if (show) hidden.delete(p.name); else hidden.add(p.name);
    if (picked && hidden.has(picked.part)) choosePart(null);
  } else if (r.kind === 'part') return choosePart(picked?.whole && picked.part === r.parts[0].name ? null : r.parts[0].name);
  else if (r.depth) groups.fasteners = !groups.fasteners;
  else groups.assembly = !groups.assembly;
  tell(); draw();
}

panel.hidden = false;
try {
  surface = await (await import('/sidebar/host.js')).start({
    captureScroll: true,
    beforeStep(ui) {
      rows = tree();
      const text = rows.map(line).join('\n');
      if (text !== sent && ui.setAssembly(text)) sent = text;
    },
    afterStep(ui) { const action = ui.takeAction(); if (action) queueMicrotask(() => clicked(action)); },
  });
  document.body.classList.add('sidebar-ready'); dock(true);
  addEventListener('assembly-change', () => surface.refresh());
} catch (error) { panel.hidden = true; console.warn('The parts tree is not there. scripts/build-view-sidebar.sh builds it.', error); }
