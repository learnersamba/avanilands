#!/usr/bin/env bash
# Publishes the website on Firebase App Hosting by hand (automatic rollouts
# are off: console → App Hosting → avanilands-web → Settings → Deployment).
# App Hosting builds from GitHub, so this deploys what is committed on main:
# checks you're on main with nothing uncommitted in web/, runs the website
# tests, pushes main, then starts a rollout. Old version stays live if the
# build fails (console → App Hosting → avanilands-web → Rollouts).
# First time on a computer: npx firebase-tools login
# Usage: tool/deploy_web.sh [firebase-project] [backend]
#   e.g. tool/deploy_web.sh        (project: avanilands, backend: avanilands-web)
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
project="${1:-avanilands}"
backend="${2:-avanilands-web}"
cd "$root"

branch="$(git rev-parse --abbrev-ref HEAD)"
if [ "$branch" != "main" ]; then
  echo "You're on '$branch'. Switch to main first: git checkout main" >&2
  exit 1
fi
if [ -n "$(git status --porcelain -- web)" ]; then
  echo "web/ has changes that aren't committed (they would NOT be deployed):" >&2
  git status --short -- web >&2
  echo "Commit them (or stash them) and run this again." >&2
  exit 1
fi

echo "→ Website tests"
(cd web && npm test)

echo "→ Pushing main to GitHub"
git push origin main

echo "→ Starting rollout of $(git rev-parse --short HEAD) on $backend (takes ~5–8 minutes)"
npx -y firebase-tools@latest apphosting:rollouts:create "$backend" \
  --git-branch main --project "$project"
echo "Done. Live at https://avanilands.in — check a test enquiry."
