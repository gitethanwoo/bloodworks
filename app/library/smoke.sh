#!/bin/bash
# Run the catalog against the installed SQLite and throwaway STEP files.
set -euo pipefail
library=${1:-./target/library}
folder=$(mktemp -d)
trap 'rm -r -- "$folder"' EXIT
source="$folder/it's a part.step"
db="$folder/catalog.sqlite3"
output="$folder/extracted.step"
label=$'Mått\'s assembly\n\'); DROP TABLE bloodworks_assets; --'
printf 'ISO-10303-21;\r\nHEADER;\nENDSEC;\nDATA;\nENDSEC;\nEND-ISO-10303-21;\n' > "$source"
test "$("$library" --db "$db" list)" = '[]'
test ! -e "$db"
"$library" --db "$db" save "$label" "$source"
test "$("$library" --db "$db" list)" = "$(printf '[{"name":"Mått\x27s assembly\\n\x27); DROP TABLE bloodworks_assets; --","bytes":63}]')"
if "$library" --db "$db" save "$label" "$source"; then exit 1; fi
if "$library" --db "$db" extract missing "$output"; then exit 1; fi
test ! -e "$output"
"$library" --db "$db" extract "$label" "$output"
cmp "$source" "$output"
printf 'keep this' > "$output"
if "$library" --db "$db" extract "$label" "$output"; then exit 1; fi
test "$(cat "$output")" = 'keep this'
printf 'This file contains plain text.\n' > "$source"
if "$library" --db "$db" save 'wrong format' "$source"; then exit 1; fi
