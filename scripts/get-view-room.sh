#!/usr/bin/env bash
# Fetches the furniture of the photograph's room (177 MB, CC0, from Poly Haven) into target/view-room. Without it the room is plain.
set -euo pipefail
cd "$(dirname "$0")/.."
get() {
    file="target/view-room/$2"
    sum() { if command -v md5sum >/dev/null; then md5sum "$1" | cut -d' ' -f1; else md5 -q "$1"; fi; }
    [ -f "$file" ] && [ "$(sum "$file")" = "$1" ] && exit 0
    mkdir -p "$(dirname "$file")"
    curl -fsSL --retry 3 -A "bloodworks-view/1.0" -o "$file.part" "$3"
    [ "$(sum "$file.part")" = "$1" ] || { echo "$2 is not the file that was asked for" >&2; rm "$file.part"; exit 1; }
    mv "$file.part" "$file"
}
export -f get
xargs -P 8 -L 1 bash -euo pipefail -c 'get "$@"' get < assets/view-room/files.txt
echo "ok: $(wc -l < assets/view-room/files.txt | tr -d ' ') files in target/view-room"
