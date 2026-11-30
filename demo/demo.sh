#!/usr/bin/env bash
# Reproduces the README demo: installs the skill into a throwaway HOME, in English and in
# Spanish, and shows what the agent gets. Touches nothing outside a temporary folder.
set -eu
REPO=$(cd "$(dirname "$0")/.." && pwd)
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
export HOME="$T/home"
mkdir -p "$HOME"
cd "$REPO"
# Prints the command and its output with the temporary paths shortened: the throwaway HOME is
# shown as «~» and the temporary folder as «<tmp>» (the README says so too).
tidy() { sed -e "s#$HOME#~#g" -e "s#$T#<tmp>#g"; }
show() { printf '\n$ %s\n' "$*" | tidy; "$@" 2>&1 | tidy; }
# Same, but prints the command as written (with its quotes) instead of rebuilding it.
showq() { printf '\n$ %s\n' "$1" | tidy; shift; "$@" 2>&1 | tidy; }
skill="$HOME/.claude/skills/understand-first/SKILL.md"

echo "## 1. Install (English, default folder)"
show bash install.sh
showq "sed -n 's/^name: //p' $skill" sed -n 's/^name: //p' "$skill"
showq "grep -E '^### Phase' $skill" grep -E '^### Phase' "$skill"

echo
echo "## 2. The phase that sets it apart"
showq "sed -n '/^### Phase 3/,/^1\\. /p' $skill" sed -n '/^### Phase 3/,/^1\. /p' "$skill"

echo
echo "## 3. Your own edits are safe"
# The edit is shown, not done behind your back: one line of your own at the end of the skill.
rule='- My rule: plans go in docs/plans/.'
printf '\n$ %s\n' "echo '$rule' >> $skill" | tidy
echo "$rule" >> "$skill"
showq "tail -n 1 $skill" tail -n 1 "$skill"
printf '\n$ bash install.sh --lang es\n'
bash install.sh --lang es 2>&1 | tidy; echo "(exit code: ${PIPESTATUS[0]})"
show bash install.sh --lang es --force
showq "grep -E '^### Fase' $skill" grep -E '^### Fase' "$skill"

echo
echo "## 4. Another agent's skills folder"
show bash install.sh --skills-dir "$T/agents/skills"

echo
echo "## 5. Uninstall (the README block)"
show rm -r "$HOME/.claude/skills/understand-first"
showq "ls -A ~/.claude/skills; echo \"(exit code: \$?)\"" sh -c 'ls -A "$1"; echo "(exit code: $?)"' sh "$HOME/.claude/skills"
