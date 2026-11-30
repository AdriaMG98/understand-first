#!/usr/bin/env bash
# Installs the understand-first skill: copies SKILL.md into your agent's skills folder.
# It does NOT edit any settings or instructions file.
#
# Usage: bash install.sh [--lang en|es] [--skills-dir DIR] [--force]
#   --lang        language of the skill        (default: en)
#   --skills-dir  where the skill folder goes  (default: ~/.claude/skills)
#   --force       overwrite an existing, different SKILL.md
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
LANG_SKILL=en
SKILLS="$HOME/.claude/skills"
FORCE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --lang) [ $# -ge 2 ] || { echo "--lang needs a value" >&2; exit 2; }; LANG_SKILL=$2; shift 2 ;;
    --skills-dir) [ $# -ge 2 ] || { echo "--skills-dir needs a value" >&2; exit 2; }; SKILLS=$2; shift 2 ;;
    --force) FORCE=1; shift ;;
    -h|--help) sed -n '2,9p' "$0"; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done
case "$LANG_SKILL" in en|es) ;; *) echo "--lang must be en or es" >&2; exit 2 ;; esac

SRC="$HERE/skills/$LANG_SKILL/understand-first/SKILL.md"
DEST_DIR="$SKILLS/understand-first"
DEST="$DEST_DIR/SKILL.md"

if [ -f "$DEST" ] && ! cmp -s "$SRC" "$DEST" && [ "$FORCE" -ne 1 ]; then
  echo "$DEST already exists and is different. Re-run with --force to overwrite it." >&2
  exit 1
fi

mkdir -p "$DEST_DIR"
install -m 644 "$SRC" "$DEST"
echo "skill -> $DEST ($LANG_SKILL)"
