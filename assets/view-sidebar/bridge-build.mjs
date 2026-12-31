import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

// The pinned host owns rendering, hit testing and accessibility. Add only
// the input and output hooks connecting its surface to the CAD viewport.
function patch(file, changes) {
  const path = join(process.argv[2], file);
  let source = readFileSync(path, 'utf8');
  for (const [from, to] of changes) {
    if (!source.includes(from)) throw Error(`Blood UI host changed: ${file}`);
    source = source.replace(from, to);
  }
  writeFileSync(path, source);
}
patch('window.js', [
  ['    get dead() { return dead },', `    get dead() { return dead },
    setAssembly(text) {
      const payload = encoder.encode(text)
      return guard(() => {
        ensurePlane(planes.input, Math.max(payload.length, 1))
        new Uint8Array(e.memory.buffer, planes.input.ptr, payload.length).set(payload)
        return !!e.set_assembly(handle, planes.input.ptr, payload.length)
      })
    },
    takeAction() { return guard(() => Number(e.take_action(handle))) },`],
]);
patch('host.js', [
  ["load('surface.wasm')", "load(new URL('surface.wasm', import.meta.url))"],
  ['      frame = ui.step(now, type, mods, a, b)', `      opts.beforeStep?.(ui)
      frame = ui.step(now, type, mods, a, b)
      opts.afterStep?.(ui)`],
  ['    teardown.announce = announcer.announce', `    teardown.refresh = () => send()
    teardown.announce = announcer.announce`],
  ["if (typeof document !== 'undefined' && document.getElementById('surface'))", 'if (false)'],
]);
