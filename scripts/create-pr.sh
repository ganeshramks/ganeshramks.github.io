#!/usr/bin/env bash
set -euo pipefail

TITLE="${1:?Usage: $0 \"PR Title\" \"PR Summary\" [video1.webm ...]}"
SUMMARY="${2:?Usage: $0 \"PR Title\" \"PR Summary\" [video1.webm ...]}"
shift 2

git fetch origin main --quiet 2>/dev/null || true
BASE_REF="origin/main"
git rev-parse --verify "$BASE_REF" >/dev/null 2>&1 || BASE_REF="main"

UI_PATHSPECS=(
  ':(glob)**/*.html'
  ':(glob)**/*.css'
  ':(glob)**/*.js'
  ':(glob)**/*.jsx'
  ':(glob)**/*.tsx'
  ':(glob)!**/tests/**'
  ':(glob)!**/playwright.config.*'
)

UI_CHANGED=$(
  {
    git diff --name-only "${BASE_REF}...HEAD" -- "${UI_PATHSPECS[@]}" 2>/dev/null || true
    git diff --name-only HEAD -- "${UI_PATHSPECS[@]}" 2>/dev/null || true
    git ls-files --others --exclude-standard -- "${UI_PATHSPECS[@]}" 2>/dev/null || true
  } | sort -u
)

if [[ -n "$UI_CHANGED" && "$#" -eq 0 ]]; then
  echo "Error: UI files changed ($UI_CHANGED), so at least one .webm video is required." >&2
  exit 1
fi

# Verify any passed video files exist before making git changes
ATTACH_ARGS=()
for VIDEO in "$@"; do
  if [[ ! -f "$VIDEO" ]]; then
    echo "Error: Video file not found: $VIDEO" >&2
    exit 1
  fi
  ATTACH_ARGS+=(--attach "$VIDEO")
done

BRANCH=$(git branch --show-current)

# If currently on main/master, auto-create a branch from the PR title
if [[ "$BRANCH" == "main" || "$BRANCH" == "master" ]]; then
  PREFIX="chore"
  [[ -n "$UI_CHANGED" ]] && PREFIX="feat"
  SLUG=$(echo "$TITLE" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-|-$//g' | cut -c1-40)
  BRANCH="${PREFIX}/${SLUG}"
  git checkout -b "$BRANCH"
fi

# Stage and commit any uncommitted changes
if [[ -n "$(git status --porcelain)" ]]; then
  git add -A
  git commit -m "$TITLE"
fi

git push -u origin "$BRANCH"

# Check specifically for an OPEN PR on this branch
OPEN_PR=$(gh pr list --head "$BRANCH" --state open --json number --jq '.[0].number // empty')

if [[ -n "$OPEN_PR" ]]; then
  COMMENT_BODY="## Updated Changes"$'\n'"${SUMMARY}"
  if [ "${#ATTACH_ARGS[@]}" -gt 0 ]; then
    COMMENT_BODY+=$'\n\n'"## Updated UI Verification Videos"
  fi
  gh pr comment "$OPEN_PR" \
    --body "$COMMENT_BODY" \
    ${ATTACH_ARGS[@]+"${ATTACH_ARGS[@]}"}
else
  BODY="## Summary"$'\n'"${SUMMARY}"
  if [ "${#ATTACH_ARGS[@]}" -gt 0 ]; then
    BODY+=$'\n\n'"## UI Verification Videos"
  fi
  gh pr create \
    --title "$TITLE" \
    --body "$BODY" \
    ${ATTACH_ARGS[@]+"${ATTACH_ARGS[@]}"}
fi

