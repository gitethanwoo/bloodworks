#!/bin/sh
# The same installed files a recipient gets. Only this test uses a temporary
# cache so corruption, interrupted builds and moved handoffs stay isolated.
set -eu
umask 077
kit=$(CDPATH='' cd -P -- "${1-$(dirname -- "$0")/../target/agent/bloodworks}" && pwd -P)
bw="$kit/bin/bw"
parent=$(CDPATH='' cd -P -- "${TMPDIR:-/tmp}" && pwd -P)
job=$(mktemp -d "$parent/bw-native-test.XXXXXXXX")
trap 'rm -rf -- "$job"' EXIT
trap 'exit 1' HUP INT TERM
export XDG_CACHE_HOME="$job/cache"
unset BLOOD_DB
cd "$job"
fail() {
    printf '%s\n' "$1" >&2
    cat reply.json >&2
    exit 1
}
request() {
    want="$1"
    state="$2"
    shift 2
    code=0
    "$bw" project "$@" >reply.json || code=$?
    [ "$code" -eq "$want" ] && grep -Fq "\"state\":\"$state\"" reply.json ||
        fail "Expected $state (exit $want) from $*"
}
revision() {
    sed -n 's/.*"revision":"\([0-9a-f]\{64\}\)".*/\1/p' reply.json
}
request 0 ready doctor
request 0 checked new hinge --source "$kit/examples/hinge.blood"
test -s hinge/r1/assembly.step
grep -Fq '"swing"' hinge/r1/report.json || fail 'Missing hinge angle check'
# A suggested construction must build through the same native entry point.
for term in Workplane Sketch.spline RoundedRectangle; do
    "$bw" catalog "$term" > suggestion.txt
    {
        echo 'namespace design'
        echo 'pub fn build(mut d: bw.design.Design) needs { std.tasks.Tasks } fails { bw.solid.Error } {'
        awk '/^let body =/ {sample=1} sample && !NF {exit} sample {print}' suggestion.txt
        echo '    d.part("example", body)?'
        echo '}'
    } > example.blood
    request 0 checked new "$term" --source example.blood
    test -s "$term/r1/example.step"
done
# Compile the actual quick start to catch syntax drift in published examples.
awk '/^```blood$/ {sample=1; next} /^```$/ && sample {exit} sample {print}' "$kit/references/native.md" > foot.blood
request 0 checked new foot --source foot.blood --set width=36.5
cmp "$kit/AGENTS.md" foot/AGENTS.md
mkdir personal shared
echo 'Local instructions' > personal/AGENTS.md
echo 'Keep this workspace unchanged' > shared/notes.txt
for dir in personal shared; do
    cp foot.blood "$dir/design.blood"
    request 0 preview run "$dir" --preview
done
grep -Fxq 'Local instructions' personal/AGENTS.md
[ ! -e shared/AGENTS.md ]
request 2 refused edit foot --set width=36.1
grep -Fq 'steps of 0.5' reply.json || fail 'The documented step was ignored'
mkdir 'my part'
cp "$kit/examples/mount.blood" 'my part/design.blood'
request 0 preview run "my part" --preview
cmp "$kit/AGENTS.md" 'my part/AGENTS.md'
first=$(revision)
[ -n "$first" ] && [ ! -e 'my part/r1/plate.step' ]
cmp 'my part/design.blood' 'my part/r1/design.blood'
request 0 checked check 'my part' --expect "$first"
checked=$(revision)
request 2 refused edit 'my part' --set width=55 --expect "$first"
request 2 refused edit 'my part' --set unknown=2
request 2 refused edit 'my part' --set pitch=25 --set pitch=32
request 2 refused edit 'my part' --set pitch=25.55
request 0 checked status 'my part'
[ "$checked" = "$(revision)" ]
request 1 failed edit 'my part' --set width=40 --expect "$checked"
grep -Fq 'end margin' reply.json || fail 'Missing measurement'
grep -Fq '"exports":[]' reply.json || fail 'Failed build exported files'
test -e 'my part/r3/review.html' && test ! -e 'my part/r3/plate.step'
request 3 refused handoff 'my part' --out blocked.zip
[ ! -e blocked.zip ]
request 0 checked undo 'my part'
[ "$checked" = "$(revision)" ]
request 1 failed redo 'my part'
request 0 checked edit 'my part' --set width=54
previous=$(revision)
sed 's/"pitch", 32.0/"pitch", 30.0/;s/"width", 50.0/"width", 48.0/' "$kit/examples/mount.blood" > 'my part/design.blood'
request 0 checked run 'my part' --expect "$previous"
last=$(revision)
grep -Fq 'pitch=30.0' reply.json && grep -Fq 'width=54.0' reply.json || fail 'Wrong defaults or missing override'
cmp 'my part/design.blood' 'my part/r5/design.blood'
cp 'my part/project.json' before
printf 'namespace design\npub fn build( \n' >'my part/design.blood'
request 2 refused run 'my part'
grep -Fq 'design.blood' reply.json || fail 'Missing compiler diagnostic'
cmp 'my part/project.json' before
cat > 'my part/design.blood' <<'END'
namespace design
pub fn build(mut d: bw.design.Design) needs { std.sys.Fs } fails { bw.solid.Error } {
    let _ = try std.sys.Fs.read("test")
    d.title = "File access"
}
END
request 2 refused run 'my part'
grep -Fq 'std.sys.Fs' reply.json || fail 'Unexpected host capability'
cmp 'my part/project.json' before
# The broken working file above must never enter a checked handoff.
echo private >'my part/r5/private.txt'
(export BLOOD=/missing; request 0 checked handoff 'my part' --expect "$last" --out part.zip)
unzip -tq part.zip
mkdir 'new home'
unzip -q part.zip -d 'new home'
cd 'new home'
[ ! -e bloodworks/r2 ] && [ ! -e bloodworks/r1/private.txt ]
cmp bloodworks/r1/design.blood '../my part/r5/design.blood'
cmp "$kit/AGENTS.md" bloodworks/AGENTS.md
(export BLOOD=/missing; request 0 checked status bloodworks)
[ "$last" = "$(revision)" ]
(export BLOOD=/missing; request 2 refused check bloodworks)
# A damaged local program must be rebuilt before the next model runs.
printf 'damaged' >"$XDG_CACHE_HOME/bloodworks-native/worker-0/last"
request 0 checked run bloodworks --set width=58
grep -Fq 'width=58.0' reply.json || fail 'Moved edit was lost'
request 0 checked undo bloodworks
[ "$last" = "$(revision)" ]
request 0 checked check bloodworks
cmp bloodworks/r1/plate.step bloodworks/r3/plate.step
cmp bloodworks/r1/plate.stl bloodworks/r3/plate.stl
cmp bloodworks/r1/plate.3mf bloodworks/r3/plate.3mf
echo altered >>bloodworks/r3/design.blood
request 2 refused status bloodworks
request 2 refused check bloodworks
request 0 checked new another --source "$kit/examples/mount.blood" --set width=54
request 0 checked edit another --source bloodworks/r1/design.blood
grep -Fq 'pitch=30.0' reply.json && grep -Fq 'width=54.0' reply.json || fail 'Source change lost settings'
echo 'Native design passed. Checked preview, blocked failures, source edits, undo, cache repair, ZIP and replay.'
