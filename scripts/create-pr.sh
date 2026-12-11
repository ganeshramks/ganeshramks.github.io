#!/usr/bin/env bash
set -euo pipefail

TITLE="${1:?Usage: $0 \"PR Title\" \"PR Summary\" <video1.webm> [video2.webm ...]}"
SUMMARY="${2:?Usage: $0 \"PR Title\" \"PR Summary\" <video1.webm> [video2.webm ...]}"
shift 2

if [ "$#" -eq 0 ]; then
  echo "Error: At least one video file is required." >&2
  echo "Usage: $0 \"PR Title\" \"PR Summary\" <video1.webm> [video2.webm ...]" >&2
  exit 1
fi

# Verify all video files exist before making git changes
ATTACH_ARGS=()
for VIDEO in "$@"; do
  if [[ ! -f "$VIDEO" ]]; then
    echo "Error: Video file not found: $VIDEO" >&2
    exit 1
  fi
  ATTACH_ARGS+=(--attach "$VIDEO")
done

BRANCH=$(git branch --show-current)

# If currently on main/master, auto-create a feat/ branch from the PR title
if [[ "$BRANCH" == "main" || "$BRANCH" == "master" ]]; then
  SLUG=$(echo "$TITLE" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-|-$//g' | cut -c1-40)
  BRANCH="feat/${SLUG}"
  git checkout -b "$BRANCH"
fi

# Stage and commit any uncommitted changes
if [[ -n "$(git status --porcelain)" ]]; then
  git add -A
  git commit -m "$TITLE"
fi

git push -u origin "$BRANCH"

gh pr create \
  --title "$TITLE" \
  --body "$(cat <<EOF
## Summary
${SUMMARY}

## UI Verification Videos
EOF
)" \
  "${ATTACH_ARGS[@]}"
