#!/bin/bash
# ─────────────────────────────────────────────────────────────────────
# StoryForge — Local Development Setup
# ─────────────────────────────────────────────────────────────────────
# This script sets up and runs StoryForge on your Mac.
#
# Prerequisites:
#   - Node.js 18+ (check with: node --version)
#   - npm or pnpm installed
#
# Usage:
#   chmod +x setup.sh
#   ./setup.sh
# ─────────────────────────────────────────────────────────────────────

set -e

echo ""
echo "  🎬  StoryForge — Local Setup"
echo "  ─────────────────────────────"
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "  ❌  Node.js is not installed."
    echo "     Install it from https://nodejs.org/ (v18+ recommended)"
    echo "     Or via Homebrew:  brew install node"
    exit 1
fi

NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
echo "  ✅  Node.js $(node -v) detected"

if [ "$NODE_VERSION" -lt 18 ]; then
    echo "  ⚠️   Node.js 18+ recommended. You have v${NODE_VERSION}."
    echo "     Things might break. Consider upgrading."
fi

# Detect package manager
if command -v pnpm &> /dev/null; then
    PKG_MGR="pnpm"
elif command -v npm &> /dev/null; then
    PKG_MGR="npm"
else
    echo "  ❌  No package manager found. Install npm or pnpm."
    exit 1
fi

echo "  📦  Using ${PKG_MGR}"
echo ""

# Install dependencies
echo "  ⏳  Installing dependencies..."
$PKG_MGR install

echo ""
echo "  ✅  Dependencies installed!"
echo ""
echo "  ─────────────────────────────"
echo "  🚀  Starting dev server..."
echo "  ─────────────────────────────"
echo ""
echo "  The app will open at http://localhost:5173"
echo "  Press Ctrl+C to stop the server."
echo ""

# Run the dev server
$PKG_MGR run dev
