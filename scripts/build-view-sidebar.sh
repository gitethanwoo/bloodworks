#!/bin/bash
# Build the browser sidebar against the official Blood v0.0.25 source.
set -euo pipefail
cd "$(dirname "$0")/.."
release=427981f4d5a53da52eaa1f70b75170bd23c2de46
if [[ $# -ne 1 ]]; then
    echo "Usage: $0 PATH_TO_OFFICIAL_BLOOD_V0.0.25_CHECKOUT" >&2
    exit 2
fi
source_dir="$(cd "$1" && pwd)"
if [[ "$(git -C "$source_dir" rev-parse HEAD)" != "$release" ]]; then
    echo "Use the official Blood v0.0.25 release checkout." >&2
    exit 2
fi
output="$PWD/target/view-sidebar"
mkdir -p "$output"
staged_output="$(mktemp -d "$PWD/target/view-sidebar-build.XXXXXX")"
trap 'rm -r -- "$staged_output"' EXIT
# Give the preview wrapper the two explicit bridge exports required by this app.
stage="$PWD/target/view-sidebar-source"
mkdir -p "$stage/tools/ui-preview"
for path in std pkg; do
    ln -sfn "$source_dir/$path" "$stage/$path"
done
cp "$source_dir/tools/ui-preview/"{build.sh,frame.blood,package.blood,index.html,switches.blood} "$stage/tools/ui-preview/"
sed -i '' 's/"read_surface_\*"/"read_surface_*", "set_assembly", "take_action"/' "$stage/tools/ui-preview/package.blood"
BLOOD="${BLOOD:-$HOME/.blood/bin/blood}" BLOOD_WASM_LD="${BLOOD_WASM_LD:-$(brew --prefix lld)/bin/wasm-ld}" \
    bash "$stage/tools/ui-preview/build.sh" "$PWD/assets/view-sidebar/sidebar.blood" "$staged_output"
node assets/view-sidebar/bridge-build.mjs "$staged_output"
for file in abi.js editor.js host.js render.js trap.js window.js ui.wgsl surface.wasm; do
    mv "$staged_output/$file" "$output/$file"
done
