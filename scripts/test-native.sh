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
for term in Workplane Sketch.spline RoundedRectangle 'plate with holes'; do
    "$bw" catalog "$term" > suggestion.txt
    {
        echo 'namespace design'
        echo 'pub fn build(mut d: bw.design.Design) needs { std.tasks.Tasks } fails { bw.solid.Error } {'
        awk '/^let body =/ {sample=1} sample && !NF {exit} sample {print}' suggestion.txt
        if [ "$term" = 'plate with holes' ]; then
            "$bw" catalog 'hole positions' | awk '/^let xs:/ {sample=1} sample && !NF {exit} sample {print}'
            echo '    d.check("inward cylinders", xs.len().to_f64(), 1.0, 1.0, "bores")'
            echo '    d.check("bore x", xs[0], 11.999, 12.001)'
        fi
        echo '    d.part("example", body)?'
        echo '}'
    } > example.blood
    request 0 checked new "$term" --source example.blood
    test -s "$term/r1/example.step"
done
# Moving both drills symmetrically keeps stock, centroid and volume unchanged.
# Only a measurement on the actual shape can catch the incorrect spacing.
sed 's/\[-0.5 \* pitch, 0.5 \* pitch\]/[-0.5 * pitch - 1.0, 0.5 * pitch + 1.0]/' "$kit/examples/mount.blood" > shifted.blood
request 1 failed new shifted --source shifted.blood
grep -Fq 'measured pitch' reply.json && grep -Fq '34.0 mm' reply.json || fail 'Missed the shifted bores'
test ! -e shifted/r1/plate.step
# Compile the actual quick start to catch syntax drift in published examples.
awk '/^```blood$/ {sample=1; next} /^```$/ && sample {exit} sample {print}' "$kit/references/native.md" > foot.blood
request 0 checked new foot --source foot.blood --set width=36.5
cmp "$kit/AGENTS.md" foot/AGENTS.md
# The native worker can be present but unwritable in an agent sandbox.
# Retain normal warm edits under a private TMPDIR, even without a home.
(
    export TMPDIR="$job/private temp" XDG_CACHE_HOME="$job/blocked"
    mkdir "$TMPDIR" "$XDG_CACHE_HOME"
    pool="$XDG_CACHE_HOME/bloodworks-native"
    mkdir "$pool" "$pool/worker-0"
    : > "$pool/worker-0/lock"
    chmod 400 "$pool/worker-0/lock"
    if [ ! -w "$pool/worker-0/lock" ]; then
        request 0 checked new restricted --source foot.blood --set width=36.5
        cmp restricted/r1/foot.step foot/r1/foot.step
        [ ! -e "$pool/worker-0/last" ]
    fi
    # Reject unsafe caches even when the fallback could have worked.
    export XDG_CACHE_HOME="$job/insecure"
    mkdir "$XDG_CACHE_HOME"
    ln -s "$pool" "$XDG_CACHE_HOME/bloodworks-native"
    request 2 refused new unsafe --source foot.blood
    grep -Fq 'private cache' reply.json || fail 'Trusted a cache symlink'
    if [ -z "${BLOOD:-}" ] && [ ! -x "$kit/compiler/blood" ]; then
        export BLOOD="${HOME:-}/.blood/bin/blood"
        if [ ! -x "$BLOOD" ]; then BLOOD=$(command -v blood); fi
    fi
    unset HOME XDG_CACHE_HOME
    request 0 checked new homeless --source foot.blood
    last="$TMPDIR/bloodworks-native/worker-0/last"
    saved=$(ls -i "$last")
    request 0 checked edit homeless --set width=36.5
    [ "$saved" = "$(ls -i "$last")" ] || fail 'Recompiled an unchanged program'
    cmp homeless/r2/foot.step foot/r1/foot.step
    # A shared parent can contain an unrelated, pre-existing cache.
    export TMPDIR="$job/shared-temp"
    mkdir -m 755 "$TMPDIR"
    echo untouched > "$TMPDIR/bloodworks-native"
    request 0 checked check homeless
    cmp homeless/r3/foot.step foot/r1/foot.step
    echo 'namespace design' > broken.blood
    request 2 refused new broken --source broken.blood
    grep -Fq 'Blood build failed' reply.json || fail 'Lost the original build error'
    [ "$(ls -A "$TMPDIR")" = bloodworks-native ] && grep -Fxq untouched "$TMPDIR/bloodworks-native" ||
        fail 'Touched or leaked files in a shared temporary directory'
    export TMPDIR="$job/missing"
    request 2 refused new nowhere --source foot.blood
    grep -Fq 'XDG_CACHE_HOME' reply.json || fail 'Missing cache recovery advice'
)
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
