#!/usr/bin/env bash
set -euo pipefail

TITLE="${1:?Usage: $0 \"PR Title\" <video1.webm> [video2.webm ...]}"
shift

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

REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
TS=$(date +%s)

git push -u origin "$BRANCH"

gh release view pr-videos >/dev/null 2>&1 || gh release create pr-videos --title "PR Verification Videos" --notes "Automated Playwright recordings" --prerelease

VIDEO_LINKS=""
IDX=1
for VIDEO in "$@"; do
  DEST="/tmp/${BRANCH//\//-}-${TS}-${IDX}.webm"
  cp "$VIDEO" "$DEST"
  gh release upload pr-videos "$DEST" --clobber
  URL="https://github.com/${REPO}/releases/download/pr-videos/$(basename "$DEST")"
  VIDEO_LINKS+=$'\n'"### Demo ${IDX}"$'\n'"${URL}"$'\n'
  rm -f "$DEST"
  IDX=$((IDX + 1))
done

gh pr create --title "$TITLE" --body "$(cat <<EOF
## Summary
${TITLE}

## UI Verification Videos
${VIDEO_LINKS}
EOF
)"
