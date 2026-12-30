// The shared renderer supplies a part's mesh bounds, in model coordinates.
// Each row of the exploded view runs opposite the recorded assembly direction.
function planReview(parts, gap) {
  const rows = new Map(), fixed = parts.filter(p => !p.way.some(Boolean));
  const end = (p, out) => out.reduce((total, x, k) => total + x * (x > 0 ? p.high[k] : p.low[k]), 0);
  const beside = (p, q, out) => out.some((x, k) => Math.abs(x) < .5 && (p.low[k] > q.high[k] || p.high[k] < q.low[k]));
  let previous;
  for (const p of parts) {
    p.travel = [0, 0, 0];
    if (!p.way.some(Boolean)) continue;
    const scale = Math.max(...p.way.map(Math.abs));
    const out = unit(p.way.map(x => -x / scale)), key = out.join(), near = -end(p, times(out, -1)), far = end(p, out);
    if (!rows.has(key)) {
      const start = fixed.reduce((max, q) => Math.max(max, end(q, out)), -Infinity);
      rows.set(key, { end: fixed.length ? start : far });
    }
    const row = rows.get(key);
    // Move adjacent, side-by-side parts such as a ring of fasteners as one group.
    if (row === previous && Math.abs(near - row.near) < gap && row.group.every(q => beside(p, q, out))) {
      p.travel = row.group[0].travel;
      row.group.push(p);
    } else {
      p.travel = times(out, Math.max(0, row.end + gap - near));
      row.near = near;
      row.group = [p];
    }
    row.end = Math.max(row.end, far + dot(p.travel, out));
    previous = row;
  }
}

// The review is a snapshot. It never requests files, commands or geometry from the host.
function showEvidence(design, title) {
  if (!window.BW_EVIDENCE) return;
  const info = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.BW_EVIDENCE), c => c.charCodeAt(0))));
  const panel = $('evidence');
  $('geometry').hidden = true;
  panel.hidden = false;
  panel.dataset.state = info.state;
  $('verdict').textContent = info.state === 'checked' ? info.checks + ' checks passed' :
    info.state === 'failed' ? info.failed + ' checks failed' : 'Preview only';
  document.title = title + ' · ' + $('verdict').textContent;
  $('revision').textContent = info.revision.slice(0, 12);
  $('revision').title = info.revision;
  $('scope').textContent = info.state === 'preview' ? 'Geometry only. Run the checks before using this design.' : info.scope;
  const add = (id, tag, value) => {
    const node = document.createElement(tag);
    node.textContent = value;
    $(id).append(node);
  };
  for (const item of info.issues) add('issues', 'li', item);
  for (const row of design.sizes) {
    add('dimensions', 'dt', row.name);
    add('dimensions', 'dd', Number(row.value.toFixed(5)) + ' ' + row.unit);
  }
  for (const item of info.limits) add('limits', 'li', item);
  document.addEventListener('pointerdown', e => { if (!panel.contains(e.target)) panel.open = false; });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && panel.open) { panel.open = false; panel.querySelector('summary').focus(); }
  });
  return info;
}

// The GPU identifies the part. On a tap only, interpolate the nearest triangle
// at that pixel in this orthographic view. Report the original assembly point,
// even when the person points at a component in an exploded or isolated view.
function reviewPoint(part, cam, canvas, event) {
  const box = canvas.getBoundingClientRect();
  const pixel = (v, span, n) => 2 * (Math.floor(v * n / span) + .5) / n - 1;
  const x = pixel(event.clientX - box.left, box.width, canvas.width);
  const y = -pixel(event.clientY - box.top, box.height, canvas.height);
  const v = part.cornersData, indices = part.trisData, screen = new Float64Array(v.length);
  for (let i = 0; i < v.length; i += 4) {
    for (let k = 0; k < 3; k++) {
      screen[i + k] = (v[i] + part.shift[0]) * cam[k] + (v[i + 1] + part.shift[1]) * cam[k + 4] +
        (v[i + 2] + part.shift[2]) * cam[k + 8] + cam[k + 12];
    }
  }
  let nearest = Infinity, chosen, first = 0;
  for (const face of part.faces) {
    const end = first + 3 * face.tris;
    for (let i = first; i < end; i += 3) {
      const a = 4 * indices[i], b = 4 * indices[i + 1], c = 4 * indices[i + 2];
      const bx = screen[b] - screen[a], by = screen[b + 1] - screen[a + 1];
      const cx = screen[c] - screen[a], cy = screen[c + 1] - screen[a + 1];
      const area = bx * cy - by * cx;
      if (Math.abs(area) < 1e-15) continue;
      const dx = x - screen[a], dy = y - screen[a + 1];
      const u = (dx * cy - dy * cx) / area, w = (bx * dy - by * dx) / area;
      if (u < 0 || w < 0 || u + w > 1) continue;
      const depth = (1 - u - w) * screen[a + 2] + u * screen[b + 2] + w * screen[c + 2];
      if (depth >= nearest) continue;
      nearest = depth;
      const point = [0, 1, 2].map(k => +((1 - u - w) * v[a + k] + u * v[b + k] + w * v[c + k]).toFixed(3));
      chosen = { face: face.name, approx_mm: point };
    }
    first = end;
  }
  return chosen;
}

window.reviewViewer = function (design, canvas, draw, under) {
  const parts = design.parts, hidden = new Set(), list = $('list'), search = $('search');
  let selected, solo = false;
  const title = design.title.replace(/\s*· geometry review only$/i, '') || 'Saved design';
  $('title').textContent = title;
  $('title').title = title;
  document.title = title + ' · Geometry review only';
  const evidence = showEvidence(design, title);
  if ($('still')) $('still').hidden = true;
  let point, reset;
  $('reference').hidden = !evidence;
  // Only the explicit button writes to the clipboard. Offline browsers can
  // deny it, so the same short reference is selectable as plain text.
  $('copy').onclick = async () => {
    const text = 'Bloodworks ' + JSON.stringify({
      revision: evidence.revision, state: evidence.state, part: selected?.name, ...(selected && point)
    });
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(text);
      $('copy').textContent = 'Copied';
      reset = setTimeout(() => { $('copy').textContent = 'Copy for agent'; }, 1600);
    } catch {
      $('snippet').value = text;
      $('snippet').hidden = false;
      $('snippet').select();
    }
  };
  document.querySelector('main').hidden = false;
  $('told').hidden = true;

  // Keep the depth range independent of display zoom, including when looking down a long exploded stack.
  const frame = { pan: [0, 0], zoom: 1, turn: .65, tilt: .42 };
  let fitted = true;
  function fit() {
    fitted = true;
    const low = [Infinity, Infinity, Infinity], high = low.map(x => -x);
    for (const p of parts) if (!p.hidden) for (let i = 0; i < 3; i++) {
      low[i] = Math.min(low[i], p.low[i] + p.shift[i]);
      high[i] = Math.max(high[i], p.high[i] + p.shift[i]);
    }
    frame.mid = low.map((x, i) => (x + high[i]) / 2);
    frame.size = Math.hypot(...sub(high, low)) / 2 || 1;
    frame.pan = [0, 0];
    frame.zoom = 1;
    const { cam } = camera(design, frame, canvas.clientWidth, canvas.clientHeight);
    const span = sub(high, low);
    const extent = j => span.reduce((s, x, k) => s + Math.abs(cam[4 * k + j]) * x / 2, 0);
    frame.zoom = .94 / Math.max(extent(0), extent(1), .01);
    draw();
  }
  fit();
  planReview(parts, frame.size * .12);
  const canSeparate = parts.length > 1 && parts.some(p => p.travel.some(Boolean));
  $('spread').hidden = !canSeparate;
  function separate(amount) {
    $('gap').value = amount;
    $('amount').textContent = amount + '%';
    $('explode').querySelector('span').textContent = amount ? 'Assemble' : 'Explode';
    for (const p of parts) p.shift = times(p.travel, amount / 100);
    fit();
  }
  $('gap').oninput = () => separate(+$('gap').value);
  $('explode').onclick = () => separate(+$('gap').value ? 0 : 100);

  function filter() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const p of parts) {
      p.row.hidden = !words.every(word => p.name.toLowerCase().includes(word));
      if (!p.row.hidden) matches++;
    }
    $('empty').hidden = matches > 0;
    $('count').textContent = (words.length ? matches + ' / ' : '') + parts.length;
  }
  function refresh(refit) {
    for (const p of parts) {
      p.hidden = solo ? p !== selected : hidden.has(p);
      p.glow = p === selected && !solo ? .72 : 0;
      p.row.classList.toggle('muted', p.hidden);
      p.row.classList.toggle('current', p === selected);
      p.pick.setAttribute('aria-pressed', p === selected);
      p.eye.disabled = solo || (!p.hidden && hidden.size === parts.length - 1);
      p.eye.title = solo ? 'Exit isolation to hide parts' : p.eye.disabled ? 'Last visible part' : p.hidden ? 'Show' : 'Hide';
      p.eye.setAttribute('aria-label', p.eye.title + ' ' + p.name);
    }
    $('selected').textContent = selected ? selected.name : 'Assembly';
    $('selected').title = $('selected').textContent;
    $('snippet').hidden = true;
    $('copy').textContent = 'Copy for agent';
    $('subject').textContent = !selected ? 'Entire design' : point ? point.face || 'Surface point' : 'Whole part';
    $('subject').title = selected && point ? point.face + ' · ≈ ' + point.approx_mm.join(', ') + ' mm' : '';
    const xyz = selected ? sub(selected.high, selected.low) : design.whole;
    const dims = xyz.map(x => Number(x.toFixed(2))).join(' × ');
    $('extent').textContent = '≈ ' + dims + ' mm · ' + (design.y_up ? 'Y' : 'Z') + ' up';
    $('all').disabled = !solo && !hidden.size;
    $('isolate').disabled = !selected || parts.length < 2;
    $('isolate').textContent = solo ? 'Exit isolation' : 'Isolate';
    $('spread').hidden = !canSeparate || solo;
    if (refit) fit(); else draw();
  }
  function select(p, event) {
    if (!p && solo) return;
    point = p && event && evidence ? reviewPoint(p, camera(design, frame, canvas.clientWidth, canvas.clientHeight).cam, canvas, event) : null;
    // Browsing isolated parts must leave the assembly's visibility untouched.
    const reveal = !solo && hidden.delete(p);
    selected = p;
    if (p && event) {
      if (p.row.hidden) { search.value = ''; filter(); }
      p.row.scrollIntoView({ block: 'nearest' });
    }
    refresh(solo || reveal);
  }
  for (const p of parts) {
    p.row = $('row').content.firstElementChild.cloneNode(true);
    p.pick = p.row.querySelector('.pick');
    p.eye = p.row.querySelector('.eye');
    p.pick.querySelector('span').textContent = p.name;
    p.pick.title = p.name;
    p.pick.querySelector('i').style.backgroundColor = 'rgb(' + p.colour.map(x => Math.round(255 * x ** .625)).join(',') + ')';
    p.pick.onclick = () => select(p === selected && !solo ? null : p);
    p.eye.onclick = () => {
      if (!hidden.delete(p)) hidden.add(p);
      if (p === selected) selected = null;
      refresh(true);
    };
    list.append(p.row);
  }
  search.oninput = filter;
  $('all').onclick = () => { solo = false; hidden.clear(); refresh(true); };
  $('isolate').onclick = () => {
    solo = !solo;
    if (!solo && hidden.has(selected)) selected = null;
    refresh(true);
  };
  filter();
  refresh(true);

  const views = [...$('angles').children];
  const mark = index => views.forEach((b, i) => b.setAttribute('aria-pressed', index === i));
  const angles = [[frame.turn, frame.tilt], [0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]];
  views.forEach((button, i) => button.onclick = () => {
    [frame.turn, frame.tilt] = angles[i];
    mark(i); fit();
  });
  mark(0);
  const rotate = (dx, dy) => {
    fitted = false;
    frame.turn -= dx * .008;
    frame.tilt = Math.min(Math.PI / 2, Math.max(-Math.PI / 2, frame.tilt + dy * .008));
    mark(-1); draw();
  };
  function zoom(factor, anchor = [0, 0]) {
    fitted = false;
    const before = frame.zoom;
    frame.zoom = Math.min(120, Math.max(.2, before * factor));
    frame.pan = frame.pan.map((v, i) => anchor[i] + (v - anchor[i]) * frame.zoom / before);
    draw();
  }
  $('fit').onclick = fit;
  $('in').onclick = () => zoom(1.25);
  $('out').onclick = () => zoom(.8);
  const position = e => {
    const box = canvas.getBoundingClientRect();
    return [2 * (e.clientX - box.left) / box.width - 1, 1 - 2 * (e.clientY - box.top) / box.height];
  };
  const pan = (dx, dy) => {
    fitted = false;
    frame.pan[0] += 2 * dx / canvas.clientWidth; frame.pan[1] -= 2 * dy / canvas.clientHeight;
    draw();
  };
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * (e.deltaMode ? .04 : .0015)), position(e));
  }, { passive: false });
  canvas.onkeydown = e => {
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (step) rotate(...step);
    else if (e.key === '+' || e.key === '=') zoom(1.25);
    else if (e.key === '-') zoom(.8);
    else return;
    e.preventDefault();
  };

  // A pinch can end one pointer at a time. Neither release should select a part.
  const held = new Map();
  let tapping = false, distance = 0;
  canvas.onpointerdown = e => {
    if (e.button !== 0) return;
    held.set(e.pointerId, e);
    canvas.setPointerCapture(e.pointerId);
    tapping = held.size === 1 && !e.shiftKey;
    distance = 0;
  };
  canvas.onpointermove = e => {
    const prev = held.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.clientX, dy = e.clientY - prev.clientY;
    distance += Math.hypot(dx, dy);
    if (distance >= 4) tapping = false;
    if (held.size === 2) {
      const other = [...held.values()].find(p => p !== prev);
      const span = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
      const old = position(prev), still = position(other);
      zoom(span(e) / Math.max(1, span(prev)), old.map((x, i) => (x + still[i]) / 2));
      pan(dx / 2, dy / 2);
    } else if (held.size === 1 && !tapping) {
      if (e.shiftKey) pan(dx, dy); else rotate(dx, dy);
    }
    held.set(e.pointerId, e);
  };
  canvas.onpointerup = e => {
    if (held.delete(e.pointerId) && tapping) select(under(e), e);
    tapping = false;
  };
  canvas.onlostpointercapture = canvas.onpointercancel = e => {
    if (held.delete(e.pointerId)) tapping = false;
  };
  new ResizeObserver(() => fitted ? fit() : draw()).observe(canvas);
  return frame;
};
