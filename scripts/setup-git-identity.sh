#!/usr/bin/env bash
# setup-git-identity.sh
# Sets the local (per-repo) Git identity for the current contributor.
# Run this once after cloning the repository:
#   bash scripts/setup-git-identity.sh

set -euo pipefail

# Ensure we are inside a Git repository
if ! git rev-parse --git-dir > /dev/null 2>&1; then
  echo "❌  Not inside a Git repository. Please run this script from the repo root."
  exit 1
fi

# Show current values (if any)
CURRENT_NAME=$(git config user.name 2>/dev/null || true)
CURRENT_EMAIL=$(git config user.email 2>/dev/null || true)

if [ -n "$CURRENT_NAME" ] || [ -n "$CURRENT_EMAIL" ]; then
  echo "ℹ️   Current Git identity: $CURRENT_NAME <$CURRENT_EMAIL>"
fi

# Prompt for new values
read -r -p "Enter your Git user.name  [${CURRENT_NAME:-}]: " INPUT_NAME
read -r -p "Enter your Git user.email [${CURRENT_EMAIL:-}]: " INPUT_EMAIL

NAME="${INPUT_NAME:-$CURRENT_NAME}"
EMAIL="${INPUT_EMAIL:-$CURRENT_EMAIL}"

if [ -z "$NAME" ] || [ -z "$EMAIL" ]; then
  echo "❌  Name and email are required."
  exit 1
fi

git config --local user.name  "$NAME"
git config --local user.email "$EMAIL"

echo ""
echo "✅  Local Git identity set:"
echo "    user.name  = $(git config --local user.name)"
echo "    user.email = $(git config --local user.email)"
echo ""
echo "ℹ️   This only affects THIS repository (stored in .git/config)."
echo "    Your global ~/.gitconfig is unchanged."
