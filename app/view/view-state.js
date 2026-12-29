// A snapshot contains names and camera coordinates, never model buffers or HTML. Reuse it
// directly between builds, and keep a copy per design in this tab before a page reload.
const viewState = (() => {
  const key = () => 'bloodworks.view.1/' + designId;
  const point = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
  const names = a => Array.isArray(a) && a.every(x => typeof x === 'string') ? a : [];
  const groups = { assembly: true, fasteners: false };
  let restored = false;

  // At the ends the whole assembly matters. In between, follow the group moving now,
  // including the fraction of its movement, even if a screw joins it or another step moves.
  function position() {
    const gone = spread * (steps.length + TOGETHER - 1);
    const index = Math.max(0, steps.length - Math.ceil(gone));
    return { gone, index };
  }
  function step() {
    const { gone, index } = position();
    const members = steps[index]?.parts.map(p => p.name) ?? [];
    return { spread, members, progress: gone - (steps.length - 1 - index), open: !$('apart').hidden };
  }
  function distance(s) {
    if (!steps.length || !(s?.open === true && Number.isFinite(s.spread) && s.spread > 0 && s.spread <= 1)) return 0;
    if (s.spread === 1 || !Number.isFinite(s.progress) || s.progress <= 0) return s.spread;
    const members = names(s.members);
    for (const name of members) {
      const index = steps.findIndex(g => g.parts.some(p => p.name === name));
      if (index < 0) continue;
      const start = steps.length - 1 - index, duration = steps.length + TOGETHER - 1;
      const gone = start + Math.min(s.progress, index ? 1 : TOGETHER);
      if (s.spread * duration === gone) return s.spread;
      // If division rounded onto the other side of a step boundary, stay inside this step.
      const value = gone / duration;
      if (value * duration <= start) return value + Number.EPSILON;
      if (index && value * duration > start + 1) return value - Number.EPSILON;
      return value;
    }
    return s.spread;
  }

  // A face has a name. An edge has the two faces that meet there. On a changed part
  // require a unique match in BOTH revisions. A repeated name alone is not an identity.
  const faceKey = f => [f.name, f.kind];
  function identity(p, edge, item) {
    if (!edge) return JSON.stringify(faceKey(item));
    const sides = item.between.map(i => JSON.stringify(faceKey(p.faces[i]))).sort();
    return JSON.stringify([item.kind, sides]);
  }
  function selection(c) {
    const p = parts.find(p => p.name === c.part), edge = c.edge !== undefined;
    const items = edge ? p.seams : p.faces, index = edge ? c.edge : c.face;
    const id = identity(p, edge, items[index]);
    const named = edge ? items[index].between.every(i => p.faces[i].name) : items[index].name;
    const unique = !!named && !items.some((item, i) => i !== index && identity(p, edge, item) === id);
    return { part: p.name, mark: p.mark, edge, index, id, unique, at: c.at };
  }
  function resolve(c, p, axes) {
    const edge = c.edge === true, items = edge ? p.seams : p.faces;
    const matches = item => identity(p, edge, item) === c.id;
    let index = c.index;
    if (p.mark !== c.mark || !Number.isInteger(index) || !items[index] || !matches(items[index])) {
      if (c.unique !== true) return null;
      index = items.findIndex(matches);
      if (index < 0 || items.some((item, i) => i !== index && matches(item))) return null;
    }
    // Distances between two old mouse hits are meaningless after a shape changes.
    const at = p.mark === c.mark && point(c.at) ? axes(c.at) : null;
    return { part: p.name, mark: p.mark, [edge ? 'edge' : 'face']: index, at };
  }
  function pickOf(c) {
    if (!c) return null;
    const p = parts.find(p => p.name === c.part);
    return { part: c.part, face: p.faces[c.face]?.name ?? c.part, index: c.face };
  }

  function snapshot() {
    const sizes = $('sizes');
    return {
      design: designId, yUp: !!design.y_up, camera: { ...cam }, pivot: chosen,
      part: picked?.part, measured: measured.map(selection), hidden: [...hidden], isolation,
      step: step(), groups: { ...groups }, sizes: sizes && !sizes.hidden ? sizes.scrollTop : null,
    };
  }
  function save() {
    if (!design || !designId) return;
    try { sessionStorage.setItem(key(), JSON.stringify(snapshot())); } catch { /* Storage can be disabled. */ }
  }
  function read() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key()));
      if (designId && saved?.design === designId) return saved;
    } catch { /* A broken or unavailable record means a fresh view. */ }
    return null;
  }

  function restore(s) {
    going = null;
    spread = distance(s?.step);
    $('apart').hidden = !steps.length || s?.step?.open !== true;
    place();
    const byName = new Map();
    for (const p of parts) byName.set(p.name, byName.has(p.name) ? null : p);
    const present = list => names(list).filter(name => byName.has(name));
    const solo = s?.isolation;
    isolation = solo && byName.get(solo.part) ? { part: solo.part, before: present(solo.before) } : null;
    hidden = new Set(isolation ? [...byName.keys()].filter(name => name !== isolation.part) : present(solo?.before ?? s?.hidden));

    const axes = s?.yUp === !!design.y_up ? p => p : viewerAxes;
    chosen = byName.get(s?.pivot?.part) && point(s.pivot.at) ? { part: s.pivot.part, at: axes(s.pivot.at) } : null;
    measured = [];
    if (Array.isArray(s?.measured)) for (const c of s.measured.slice(0, 2)) {
      const p = byName.get(c?.part);
      if (!p || hidden.has(p.name)) continue;
      const found = resolve(c, p, axes);
      if (found) measured.push(found);
    }
    picked = pickOf(measured.at(-1));
    if (!picked && byName.get(s?.part) && !hidden.has(s.part)) picked = { part: s.part, face: s.part, whole: true };
    groups.assembly = s?.groups?.assembly !== false;
    groups.fasteners = s?.groups?.fasteners === true;
    const c = s?.camera;
    restored = point(c?.focus) && Number.isFinite(c.turn) && Number.isFinite(c.tilt) && Number.isFinite(c.far) && c.far > 0;
    if (restored) {
      Object.assign(cam, { focus: axes(c.focus), turn: c.turn, tilt: c.tilt, far: c.far, size: span(parts) });
    } else fit();
  }
  return { groups, snapshot, restore, save, read, position, pickOf, get restored() { return restored; } };
})();
