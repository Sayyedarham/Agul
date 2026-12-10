#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

# Ensure user-local Go is reachable if installed there
if ! command -v go >/dev/null 2>&1 && [[ -x "$HOME/.local/go/bin/go" ]]; then
  export PATH="$HOME/.local/go/bin:$PATH"
fi

# Load .env if present
if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

PORT="${PORT:-3000}"

ensure_deps() {
  if [[ ! -d "$ROOT_DIR/node_modules" ]]; then
    echo "Installing npm dependencies..."
    npm install
  fi
}

usage() {
  cat <<EOF
Usage: ./run.sh <command>

Commands:
  dev       Start full stack (Express backend + Vite frontend on http://localhost:${PORT})
  web       Start frontend only (Vite dev server; useful for Supabase Cloud mode)
  prod      Build frontend and start Express server in production mode
  go        Start standalone Go Observatory API (port 8080)
  docker    Start Postgres, Go API, and Node dashboard via Docker Compose
  build     Run production frontend build (vite build)
  test      Run TypeScript lint, Node tests (family, api, aiAgent), and Go tests
  all       Start Express+Vite full stack AND Go Observatory API together
  help      Show this help message

Environment variables:
  PORT              Server port (default: 3000)
  GEMINI_API_KEY    Optional Gemini API key for AI Fleet/Repair summaries
  VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY  Enable Supabase Cloud mode
EOF
}

cmd_dev() {
  ensure_deps
  echo "Starting FamilyGuard / SentinelOps full stack on http://localhost:${PORT} ..."
  PORT="$PORT" npm run dev
}

cmd_web() {
  ensure_deps
  echo "Starting frontend-only Vite dev server..."
  npm run dev:web
}

cmd_prod() {
  ensure_deps
  echo "Building frontend..."
  npm run build
  echo "Starting production server on http://localhost:${PORT} ..."
  NODE_ENV=production PORT="$PORT" ./node_modules/.bin/tsx server.ts
}

cmd_go() {
  if ! command -v go >/dev/null 2>&1; then
    echo "Error: 'go' binary not found in PATH." >&2
    exit 1
  fi
  echo "Starting Go Observatory API on http://localhost:8080 ..."
  (cd "$ROOT_DIR/backend" && go run .)
}

cmd_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    echo "Error: 'docker' binary not found in PATH." >&2
    exit 1
  fi
  echo "Starting Docker Compose stack..."
  docker compose up --build
}

cmd_build() {
  ensure_deps
  npm run build
}

cmd_test() {
  ensure_deps
  echo "==> TypeScript check"
  npm run lint
  echo "==> Family & API tests"
  npm test
  echo "==> AI Agent & Vector Store tests"
  ./node_modules/.bin/tsx --test src/tests/aiAgent.test.ts
  if command -v go >/dev/null 2>&1; then
    echo "==> Go backend tests"
    (cd "$ROOT_DIR/backend" && go test ./...)
  fi
}

cmd_all() {
  ensure_deps
  if ! command -v go >/dev/null 2>&1; then
    echo "Error: 'go' binary not found in PATH." >&2
    exit 1
  fi

  cleanup() {
    echo ""
    echo "Stopping services..."
    kill "${GO_PID:-}" 2>/dev/null || true
    kill "${NODE_PID:-}" 2>/dev/null || true
  }
  trap cleanup EXIT INT TERM

  echo "Starting Go Observatory API on :8080 ..."
  (cd "$ROOT_DIR/backend" && go run .) &
  GO_PID=$!

  echo "Starting Express + Vite full stack on :${PORT} ..."
  PORT="$PORT" npm run dev &
  NODE_PID=$!

  wait -n "$GO_PID" "$NODE_PID"
}

main() {
  local action="${1:-}"

  if [[ -z "$action" ]]; then
    if [[ -t 0 ]]; then
      echo "Select what to run:"
      echo "  1) dev     - Full stack (Express backend + Vite frontend on :${PORT})"
      echo "  2) web     - Frontend only (Vite)"
      echo "  3) prod    - Production build + Express server"
      echo "  4) go      - Go Observatory API (:8080)"
      echo "  5) all     - Express+Vite (:3000) + Go API (:8080)"
      echo "  6) docker  - Docker Compose stack"
      echo "  7) test    - Lint + all tests"
      read -rp "Choice [1-7, default 1]: " choice
      case "${choice:-1}" in
        1) action="dev" ;;
        2) action="web" ;;
        3) action="prod" ;;
        4) action="go" ;;
        5) action="all" ;;
        6) action="docker" ;;
        7) action="test" ;;
        *) echo "Invalid choice." >&2; exit 1 ;;
      esac
    else
      usage
      exit 0
    fi
  fi

  case "$action" in
    dev|backend|start) cmd_dev ;;
    web|frontend)      cmd_web ;;
    prod)              cmd_prod ;;
    go)                cmd_go ;;
    docker)            cmd_docker ;;
    build)             cmd_build ;;
    test)              cmd_test ;;
    all)               cmd_all ;;
    help|-h|--help)    usage ;;
    *)
      echo "Unknown command: $action" >&2
      usage
      exit 1
      ;;
  esac
}

main "$@"
