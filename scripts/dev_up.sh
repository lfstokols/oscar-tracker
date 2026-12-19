#!/usr/bin/env bash
# Start the backend and Vite dev servers in the background, ready to look at.
#
#   scripts/dev_up.sh          # set up if needed, start both servers, wait until they answer
#   scripts/dev_up.sh --stop   # stop the servers this script started (in this checkout)
#
# Works in the main checkout and in a worktree (.claude/worktrees/*). In a worktree it
# gives the checkout its own .env (copied from the main checkout's, on free ports), links
# the main checkout's node_modules if there isn't one, and seeds its own database, so it
# never touches the main checkout's servers or data. In the main checkout it uses .env as
# it is.
#
# Prints the frontend URL when ready. Logs: var/logs/dev_up-{backend,frontend}.log.
# Screenshots: node scripts/screenshot.mjs (see its header).
set -euo pipefail

ROOT=$(git rev-parse --show-toplevel)
cd "$ROOT"
MAIN_ROOT=$(cd "$(git rev-parse --git-common-dir)/.." && pwd)
PID_FILE="$ROOT/var/dev_up.pids"
LOG_DIR="$ROOT/var/logs"

env_value() { grep -E "^$1=" .env | tail -n 1 | cut -d= -f2- | tr -d "\"'" || true; }

stop_servers() {
  [ -f "$PID_FILE" ] || { echo "No servers recorded in $PID_FILE."; return 0; }
  while read -r pid; do
    # Each server runs in its own process group (setsid), so this also stops
    # uvicorn's and Vite's child processes.
    kill -- "-$pid" 2>/dev/null || true
  done <"$PID_FILE"
  rm -f "$PID_FILE"
  echo "Stopped."
}

port_free() {
  python3 -c 'import socket,sys; s=socket.socket(); s.bind(("127.0.0.1", int(sys.argv[1])))' "$1" 2>/dev/null
}

free_port_from() {
  local p=$1
  while ! port_free "$p"; do p=$((p + 1)); done
  echo "$p"
}

wait_for() {
  local url=$1 name=$2 log=$3
  for _ in $(seq 1 90); do
    if curl -s -o /dev/null "$url"; then return 0; fi
    sleep 1
  done
  echo "$name didn't come up at $url. Last lines of $log:" >&2
  tail -n 20 "$log" >&2
  exit 1
}

if [ "${1:-}" = "--stop" ]; then
  stop_servers
  exit 0
fi

if [ -f "$PID_FILE" ]; then
  echo "Servers from an earlier run are recorded in $PID_FILE; stopping them first."
  stop_servers
fi

# --- .env -------------------------------------------------------------------
if [ "$ROOT" != "$MAIN_ROOT" ]; then
  # A worktree: own .env on ports nobody else is using.
  src="$MAIN_ROOT/.env"
  [ -f "$src" ] || src="$ROOT/.env.example"
  backend_port=$(free_port_from 3180)
  vite_port=$(free_port_from 8100)
  sed -e "s|^DEVSERVER_PORT=.*|DEVSERVER_PORT=$backend_port|" \
    -e "s|^VITE_PORT=.*|VITE_PORT=$vite_port|" \
    -e "s|^APP_BASE_URL=.*|APP_BASE_URL=http://localhost:$vite_port|" \
    "$src" >.env
  grep -q '^VITE_PORT=' .env || echo "VITE_PORT=$vite_port" >>.env
  grep -q '^DEVSERVER_PORT=' .env || echo "DEVSERVER_PORT=$backend_port" >>.env
else
  [ -f .env ] || { echo "No .env: cp .env.example .env and fill it in first." >&2; exit 1; }
  backend_port=$(env_value DEVSERVER_PORT)
  vite_port=$(env_value VITE_PORT)
  vite_port=${vite_port:-8000}
  for p in "$backend_port" "$vite_port"; do
    port_free "$p" || { echo "Port $p (from .env) is already in use." >&2; exit 1; }
  done
fi

# --- dependencies -------------------------------------------------------------
if [ ! -e node_modules ]; then
  if [ "$ROOT" != "$MAIN_ROOT" ] && [ -d "$MAIN_ROOT/node_modules" ] &&
    cmp -s package-lock.json "$MAIN_ROOT/package-lock.json"; then
    ln -s "$MAIN_ROOT/node_modules" node_modules
  else
    npm ci --silent
  fi
fi
poetry install --quiet

# --- database -----------------------------------------------------------------
poetry run python scripts/seed_dev_db.py
if ! out=$(ROOT_DIR="$ROOT" poetry run alembic upgrade head 2>&1); then
  echo "$out" >&2
  exit 1
fi

# --- servers ------------------------------------------------------------------
mkdir -p "$LOG_DIR"
setsid poetry run python backend/devserver.py >"$LOG_DIR/dev_up-backend.log" 2>&1 &
echo $! >"$PID_FILE"
setsid npx vite --strictPort >"$LOG_DIR/dev_up-frontend.log" 2>&1 &
echo $! >>"$PID_FILE"

wait_for "http://127.0.0.1:$backend_port/api/auth/me" backend "$LOG_DIR/dev_up-backend.log"
wait_for "http://localhost:$vite_port/" frontend "$LOG_DIR/dev_up-frontend.log"

echo "Ready: http://localhost:$vite_port/  (stop with scripts/dev_up.sh --stop)"
