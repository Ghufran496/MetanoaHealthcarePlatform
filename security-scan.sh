#!/usr/bin/env bash

# Security Scan Script for metanoa-react-frontend monorepo
# - Runs dependency vulnerability audits (npm audit) for frontend and backend
# - Runs Semgrep SAST scans if available
# - Runs Gitleaks secret scan if available
# - Saves all outputs into a timestamped reports directory under security-reports/
#
# Usage:
#   ./security-scan.sh
#
# Notes:
# - This script assumes node_modules are already installed in both projects.
# - It will gracefully skip optional tools if they are not installed and print how to install them.

set -euo pipefail

# Resolve repo root as the directory containing this script
REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_DIR="$REPO_ROOT/metanoa-frontend"
BACKEND_DIR="$REPO_ROOT/metanoa-backend"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
REPORTS_DIR="$REPO_ROOT/security-reports/$TIMESTAMP"

# Create reports directory
mkdir -p "$REPORTS_DIR"

echo "========================================"
echo " Security scan started: $TIMESTAMP"
echo " Reports dir: $REPORTS_DIR"
echo "========================================"

echo "\n[1/4] Dependency audit: Frontend (npm audit)"
if [ -d "$FRONTEND_DIR" ]; then
  (
    cd "$FRONTEND_DIR"
    # Run full audit (includes dev dependencies). For production-only, add --omit=dev
    npm audit --audit-level=low \
      > "$REPORTS_DIR/frontend-npm-audit.txt" 2>&1 || true
    echo "- Frontend audit output: $REPORTS_DIR/frontend-npm-audit.txt"
  )
else
  echo "- Skipped: Frontend directory not found at $FRONTEND_DIR"
fi

echo "\n[2/4] Dependency audit: Backend (npm audit)"
if [ -d "$BACKEND_DIR" ]; then
  (
    cd "$BACKEND_DIR"
    npm audit --audit-level=low \
      > "$REPORTS_DIR/backend-npm-audit.txt" 2>&1 || true
    echo "- Backend audit output: $REPORTS_DIR/backend-npm-audit.txt"
  )
else
  echo "- Skipped: Backend directory not found at $BACKEND_DIR"
fi

echo "\n[3/4] Static Code Analysis (Semgrep)"
if command -v semgrep >/dev/null 2>&1; then
  # Use semgrep registry rules for React and JavaScript. The .semgrepignore will prune noisy paths.
  semgrep \
    --config=p/react --config=p/javascript \
    --error \
    --json \
    --timeout=120 \
    --metrics=off \
    --exclude='node_modules' \
    --exclude='**/dist' \
    --exclude='**/build' \
    --exclude='**/.next' \
    --exclude='**/coverage' \
    --exclude='**/.turbo' \
    --exclude='**/.cache' \
    --exclude='**/*.min.*' \
    --exclude='**/*.lock' \
    --exclude='**/*.map' \
    --exclude='.git' \
    --exclude='**/public' \
    --json \
    > "$REPORTS_DIR/semgrep.json" 2> "$REPORTS_DIR/semgrep.log" || true
  echo "- Semgrep report: $REPORTS_DIR/semgrep.json (log: semgrep.log)"
else
  echo "- Semgrep not found. Install on macOS: 'brew install semgrep' or via pip: 'pipx install semgrep'"
  echo "  Skipping Semgrep scan."
fi

echo "\n[4/4] Secret Scan (Gitleaks)"
if command -v gitleaks >/dev/null 2>&1; then
  # Run against the working directory (no git history). Remove --no-git to scan history.
  gitleaks detect \
    --no-git \
    --report-format=sarif \
    --report-path "$REPORTS_DIR/gitleaks.sarif" \
    --redact \
    > "$REPORTS_DIR/gitleaks.out" 2>&1 || true
  echo "- Gitleaks report: $REPORTS_DIR/gitleaks.sarif (log: gitleaks.out)"
else
  echo "- Gitleaks not found. Install on macOS: 'brew install gitleaks'"
  echo "  Skipping secret scan."
fi

echo "\n========================================"
echo " Security scan completed"
echo " Reports written to: $REPORTS_DIR"
echo "========================================" 