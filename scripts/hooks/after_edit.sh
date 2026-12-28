#!/bin/bash
# After an agent changes a file: says at once what breaks a limit. Exit 2 hands the text to the agent.
top=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
[ -x "$top/scripts/guard.sh" ] || exit 0
"$top/scripts/guard.sh" >&2 || exit 2
