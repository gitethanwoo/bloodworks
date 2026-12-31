#!/bin/sh
# Run from any working directory. The result is a movable skill with its own binary and offline viewer.
set -eu
umask 077
unset BLOOD_DB
version=0.0.25
fetch=false
case "${1-}" in
    --fetch-blood) fetch=true; shift ;;
    --help|-h) echo 'usage: scripts/setup-agent.sh [--fetch-blood] [NEW_SKILL_DIR]'; exit 0 ;;
esac
stop() {
    printf '{"state":"refused","error":"%s","next":"%s"}\n' "$1" "$2"
    exit 2
}
[ "$#" -le 1 ] || stop 'Unexpected argument' 'Run scripts/setup-agent.sh --help'
source_dir=$(CDPATH='' cd -P -- "$(dirname -- "$0")/.." && pwd -P)
dest=${1-"$source_dir/target/agent/bloodworks"}
case "$dest" in ''|-*|*/.|*/..|/) stop 'Invalid destination' 'Choose a fresh local directory' ;; esac
case "$dest" in /*) ;; *) dest="$PWD/$dest" ;; esac
parent=$(dirname -- "$dest")
mkdir -p -- "$parent" || stop 'Cannot create parent' 'Choose a writable directory'
dest="$(CDPATH='' cd -P -- "$parent" && pwd -P)/$(basename -- "$dest")"
case "$dest" in
    "$source_dir/pkg/"*|"$source_dir/app/"*|"$source_dir/skills/"*) stop 'Destination overlaps sources' 'Use target/agent/bloodworks or a separate skill directory' ;;
esac
if [ -L "$dest" ] || { [ -e "$dest" ] && [ ! -f "$dest/SKILL.md" ]; }; then
    stop 'Destination is not a portable Bloodworks skill' 'Choose a fresh local directory'
fi
stage=$(mktemp -d "$parent/.bloodworks-setup.XXXXXXXX")
locked=false
cleanup() {
    if [ "$locked" = true ]; then rmdir -- "$dest.install-lock"; fi
    rm -rf -- "$stage"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
bundle="$stage/skill"
mkdir -p "$bundle/bin" "$bundle/agents" "$bundle/app/view/review" "$bundle/app/pages" "$bundle/references" "$bundle/examples"

# Source https://github.com/anomalyco/blood/releases/download/v0.0.25/SHA256SUMS.txt
# A compiler downloaded for this build never replaces an existing installation.
fetch_compiler() {
    case "$(uname -s) $(uname -m)" in
        'Darwin arm64') host=macos-arm64; sha=d480f13c805a11a829297fd5dcc9cb0cef71fbcbbacae87725dd3edaabdbe566 ;;
        'Linux x86_64') host=linux-x86_64; sha=0c5e90877eda2a174500dbe02f37b35b0c5e771a7e60919b3eb42cb517fd7e84 ;;
        'Linux aarch64') host=linux-arm64; sha=68a0dd09f4386ee8a39c4120857e015fc94afa1830ca98341bb7a0fb294b2249 ;;
        *) stop 'No pinned compiler for this host' 'Supply BLOOD pointing to Blood 0.0.25' ;;
    esac
    file="$stage/blood.tar.gz"
    url="https://github.com/anomalyco/blood/releases/download/v$version/blood-$version-$host.tar.gz"
    curl --proto '=https' --proto-redir '=https' -fsSL --retry 2 --max-time 180 -o "$file" "$url" ||
        stop 'Blood download failed' 'Check the connection or supply BLOOD'
    if command -v sha256sum >/dev/null; then actual=$(sha256sum <"$file")
    else actual=$(shasum -a 256 <"$file"); fi
    [ "${actual%% *}" = "$sha" ] || stop 'Compiler checksum mismatch' 'Check the pinned release before retrying'
    mkdir "$bundle/compiler"
    tar -xzf "$file" -C "$bundle/compiler"
    compiler="$bundle/compiler/blood"
}

compiler=${BLOOD:-"${HOME:-}/.blood/bin/blood"}
if [ ! -x "$compiler" ] && [ -z "${BLOOD:-}" ]; then compiler=$(command -v blood || true); fi
pinned() {
    [ -x "$compiler" ] || return 1
    case "$("$compiler" --version 2>/dev/null)" in "blood $version "*|"blood $version") return 0 ;; *) return 1 ;; esac
}
if ! pinned; then
    if [ "$fetch" = true ]; then fetch_compiler
    else stop 'Blood 0.0.25 is required for the build' 'Set BLOOD to the pinned compiler or rerun with --fetch-blood for a package-local copy'; fi
    pinned || stop 'Wrong compiler version' 'Check the release'
fi
case "$compiler" in /*) ;; *) compiler="$PWD/$compiler" ;; esac

cd "$source_dir"
# The full contributor workspace also resolves SQLite for the live library.
# Build only local packages needed by the agent, in a disposable workspace.
# Even a completely empty HOME can build this with the compiler alone.
work="$stage/source"
mkdir -p "$work/app" "$work/pkg"
{
    printf 'Workspace {\n    members: [\n'
    for module in pkg/* app/bw app/project app/pages app/enclosure app/parametric app/shim; do
        [ -f "$module/package.blood" ] || continue
        cp -R "$module" "$work/$module"
        printf '        "%s"\n' "$module"
    done
    printf '    ]\n}\n'
} > "$work/workspace.blood"
(cd "$work" && "$compiler" build bw.main --release -o "$bundle/bin/bw") >&2 ||
    stop 'Build failed' 'See stderr for compiler diagnostics'
cp skills/bloodworks/SKILL.md "$bundle/"
cp skills/bloodworks/agents/openai.yaml "$bundle/agents/"
cp skills/bloodworks/examples/guide.json skills/bloodworks/examples/mount.blood skills/bloodworks/examples/hinge.blood "$bundle/examples/"
cp skills/bloodworks/references/assembly.md skills/bloodworks/references/native.md "$bundle/references/"
# The native builder needs the pure package sources. Include no tests,
# checkout caches, symlinks, binaries or user projects from the workspace.
(cd "$work" && find pkg -type f -name '*.blood' ! -name '*_tests.blood' -print >"$stage/sources" &&
    tar -cf "$stage/sdk.tar" -T "$stage/sources") &&
    tar -xf "$stage/sdk.tar" -C "$bundle" ||
    stop 'Cannot package the native SDK' 'Check the checkout and available disk space'
cp app/view/review/layout.html app/view/review/review.css app/view/review/review.js "$bundle/app/view/review/"
cp app/pages/page.js "$bundle/app/pages/"
# Smoke-test the staged runtime without relying on checkout-relative assets.
(cd "$stage" && export BLOOD="$compiler" XDG_CACHE_HOME="$stage/cache" &&
    "$bundle/bin/bw" project new sample --source "$bundle/examples/mount.blood" >"$stage/smoke.log" &&
    cp sample/AGENTS.md "$bundle/AGENTS.md" &&
    "$bundle/bin/bw" project doctor >>"$stage/smoke.log" &&
    "$bundle/bin/bw" project new test --recipe "$bundle/examples/guide.json" >>"$stage/smoke.log" &&
    "$bundle/bin/bw" project status test >>"$stage/smoke.log" &&
    "$bundle/bin/bw" project handoff test --out test.zip >>"$stage/smoke.log") ||
    { cat "$stage/smoke.log" >&2; stop 'The built package failed its self-test' 'Keep the previous installation and check the build'; }
mkdir -- "$dest.install-lock" 2>/dev/null || stop 'Cannot reserve the destination' 'Check for another installation or use a fresh path'
locked=true
if [ -e "$dest" ] || [ -L "$dest" ]; then
    [ -d "$dest" ] && [ ! -L "$dest" ] && [ -z "$(find "$dest" ! -type f ! -type d -print)" ] &&
        diff -qr "$bundle" "$dest" >/dev/null ||
        stop 'Destination exists and differs' 'Choose a new skill directory. Existing files were left untouched'
else
    mv "$bundle" "$dest"
fi
case "$compiler" in "$bundle/compiler/blood") compiler="$dest/compiler/blood" ;; esac
BLOOD="$compiler" "$dest/bin/bw" project doctor
