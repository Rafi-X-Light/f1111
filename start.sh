#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "================================================"
echo "  F1 Tele - Formula 1 Live Timing Dashboard"
echo "================================================"
echo ""

# Check Docker
if ! command -v docker &>/dev/null; then
    echo "Error: Docker is required but not installed."
    exit 1
fi

# Start backend services (realtime + api)
echo "[1/2] Starting backend services..."
docker compose up -d 2>&1
echo "  ✓ Backend running (realtime:4000, api:4001)"

# Start frontend
echo "[2/2] Starting F1 Tele dashboard..."
echo ""
cd dashboard
SKIP_ENV_VALIDATION=1 yarn dev
