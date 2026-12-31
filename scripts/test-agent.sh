#!/bin/sh
# Exercise only the installed skill. No compiler, source checkout or agent session is required.
set -eu
umask 077
skill=$(CDPATH='' cd -P -- "${1-$(dirname -- "$0")/../target/agent/bloodworks}" && pwd -P)
test -x "$skill/bin/bw"
command -v unzip >/dev/null || { echo 'This cross-check needs unzip.' >&2; exit 2; }
parent=$(CDPATH='' cd -P -- "${TMPDIR:-/tmp}" && pwd -P)
folder=$(mktemp -d "$parent/bw-agent-test.XXXXXXXX")
trap 'rm -rf -- "$folder"' EXIT
trap 'exit 1' HUP INT TERM
mkdir "$folder/home" "$folder/a job" "$folder/recipient"
cd "$folder/a job"
export HOME="$folder/home" PATH="$skill/bin:/usr/bin:/bin"
unset BLOOD_DB BLOOD
fail() {
    echo "$1" >&2
    cat reply.json >&2
    exit 1
}
request() {
    want="$1"
    state="$2"
    shift 2
    code=0
    bw project "$@" >reply.json || code=$?
    [ "$code" -eq "$want" ] && grep -Fq "\"state\":\"$state\"" reply.json ||
        fail "Expected $state (exit $want) from $*"
}
revision() {
    sed -n 's/.*"revision":"\([0-9a-f]\{64\}\)".*/\1/p' reply.json
}
no_exports() {
    grep -Fq '"exports":[]' reply.json || fail 'Unexpected export'
}
request 0 ready doctor
grep -Fq '"agents":' reply.json || fail 'Missing path to the bundled agent guide'
grep -Fq 'Write original CAD models in Blood' "$skill/AGENTS.md"
grep -Fq 'no Python module' "$skill/AGENTS.md"
grep -Fq 'no Python module' "$skill/SKILL.md"
bw project describe enclosure > inputs.json
grep -Fq '"key":"pitch_y"' inputs.json
request 0 checked new "board case" --design enclosure
cmp "$skill/AGENTS.md" 'board case/AGENTS.md'
echo 'private workspace preferences' > 'board case/AGENTS.md'
original=$(revision)
[ -n "$original" ]
request 2 refused edit "board case" --expect "$original" --set board_width=40
no_exports
grep -q 'pitch_y' reply.json || fail 'A refusal must identify the conflicting measurement'
request 0 checked status "board case"
[ "$(revision)" = "$original" ]
request 0 preview edit "board case" --expect "$original" --set board_length=85 --set board_width=52 --preview
preview=$(revision)
no_exports
request 3 refused handoff "board case" --out unchecked.zip
[ ! -e unchecked.zip ]
request 2 refused check "board case" --expect "$original"
request 0 checked check "board case" --expect "$preview"
edited=$(revision)
[ -n "$edited" ]
[ "$edited" != "$preview" ]
grep -Fq '"pitch_y=43.0"' reply.json || fail 'The measured hole pitch changed'
for f in overview.png review.html report.json base.step base.3mf base.stl lid.step lid.3mf lid.stl enclosure.step; do
    test -s "board case/r3/$f" || fail "Missing $f"
done
bw inspect "board case/r3/enclosure.step" --json >assembly.json
grep -Fq '"part_count":24' assembly.json || fail 'Unexpected number of components in STEP'
grep -Fq '"name":"board","size_mm":[85.0,52.0,1.6]' assembly.json || fail 'Board resize missing in STEP'
request 0 preview undo "board case" --expect "$edited"
[ "$(revision)" = "$preview" ]
request 0 checked redo "board case" --expect "$preview"
[ "$(revision)" = "$edited" ]
echo private > "board case/r3/private.txt"
request 0 checked handoff "board case" --expect "$edited" --out case.zip
grep -Fxq 'private workspace preferences' 'board case/AGENTS.md'
unzip -tq case.zip
unzip -q case.zip -d ../recipient
cd ../recipient
[ ! -e bloodworks/r1/private.txt ]
cmp "$skill/AGENTS.md" bloodworks/AGENTS.md
[ ! -e bloodworks/r2 ]
request 0 checked status bloodworks
[ "$(revision)" = "$edited" ]
grep -Fq '"can_undo":false' reply.json
cmp "bloodworks/r1/enclosure.step" "../a job/board case/r3/enclosure.step"
request 0 preview edit bloodworks --expect "$edited" --set height=40 --preview
request 0 checked undo bloodworks
[ "$(revision)" = "$edited" ]
echo "Enclosure passed. Edited dimensions, rejected stale and conflicting inputs, reopened and edited just the shipped revision."

guide="$skill/examples/guide.json"
request 0 checked new guide --recipe "$guide" --set pin_diameter=12
sed 's/"-z"/"+z"/' "$guide" > blocked.json
request 1 failed edit guide --recipe blocked.json
no_exports
grep -q 'insertion' reply.json || fail 'Reversing the headed pin should block insertion'
request 3 refused handoff guide --out blocked.zip
[ ! -e blocked.zip ]
[ ! -e guide/r2/assembly.step ]
request 1 failed edit guide --recipe "$guide" --set radial_gap=0.1
no_exports
grep -q 'plate to pin' reply.json || fail 'Expected a clearance failure'
request 0 checked edit guide --set radial_gap=0.3
grep -Fq '"pin_diameter=12.0"' reply.json || fail 'Replacing a feature reset the pin diameter'
request 0 checked handoff guide --out guide.zip
unzip -tq guide.zip
request 0 checked new shim --design shim
echo "Assembly and shim passed. Caught blocked insertion and failed clearance, then delivered the corrected design."
