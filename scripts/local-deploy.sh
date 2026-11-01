#!/usr/bin/env bash
# Local deployment of the app at http://localhost:3100 (this computer only, local test database).
# Runs as the systemd user service "swissprop-local": it keeps running after the terminal closes
# and restarts if it crashes (until the computer restarts).
#   scripts/local-deploy.sh             build the current code, then (re)start
#   scripts/local-deploy.sh --no-build  (re)start the existing build
# Logs: journalctl --user -u swissprop-local -f      Stop: systemctl --user stop swissprop-local
set -euo pipefail
cd "$(dirname "$0")/.."
APP_DIR=$PWD
PORT=3100
UNIT=swissprop-local
NODE_BIN=$(command -v node)

[[ -f .env.local ]] || { echo ".env.local is missing" >&2; exit 1; }
if ! grep -qE '^DATABASE_URL="?postgresql://[^@]+@(localhost|127\.0\.0\.1):' .env.local; then
  echo "Refusing to run: DATABASE_URL in .env.local must point at a local database." >&2
  exit 1
fi

echo "→ Database"
docker start swissprop-pg >/dev/null
for _ in $(seq 1 30); do docker exec swissprop-pg pg_isready -q && break; sleep 1; done
docker exec swissprop-pg pg_isready -q || { echo "The database did not start" >&2; exit 1; }

echo "→ Stopping the running copy"
systemctl --user stop "$UNIT" 2>/dev/null || true
systemctl --user reset-failed "$UNIT" 2>/dev/null || true
if ss -ltnH "sport = :$PORT" | grep -q .; then
  echo "Port $PORT is used by another program; stop it first:" >&2
  ss -ltnpH "sport = :$PORT" >&2
  exit 1
fi

if [[ "${1:-}" != "--no-build" ]]; then
  echo "→ Building $(git describe --always --dirty)"
  npm run build
  git describe --always --dirty > .next/standalone/BUILD_INFO
fi
[[ -f .next/standalone/server.js ]] || { echo "No build found; run without --no-build" >&2; exit 1; }

# Sync on every start, not only after a build: --no-build used to serve whatever
# static files happened to be in the standalone folder, and `cp -rn` never
# replaced changed files such as sw.js.
echo "→ Syncing static assets"
rm -rf .next/standalone/.next/static .next/standalone/public
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public

# Uploaded documents are saved under <working dir>/private/uploads. Keep them in the project's
# private/ folder rather than inside the build, which every rebuild replaces.
mkdir -p private/uploads
if [[ ! -L .next/standalone/private ]]; then
  [[ -d .next/standalone/private ]] && cp -rn .next/standalone/private/. private/
  rm -rf .next/standalone/private
  ln -s "$APP_DIR/private" .next/standalone/private
fi

echo "→ Starting"
# NEXTAUTH_URL must match this address, or sign-in/sign-out redirects go to another port.
systemd-run --user --quiet --unit="$UNIT" --description="Swiss Property (local, port $PORT)" \
  --property=WorkingDirectory="$APP_DIR/.next/standalone" \
  --property=Restart=on-failure --property=RestartSec=3 \
  /bin/bash -c "set -a; . '$APP_DIR/.env.local'; set +a; export PORT=$PORT HOSTNAME=0.0.0.0 NEXTAUTH_URL=http://localhost:$PORT; exec '$NODE_BIN' server.js"

for _ in $(seq 1 60); do
  curl -sf -o /dev/null "http://localhost:$PORT/login" && break
  sleep 1
done
if ! curl -sf -o /dev/null "http://localhost:$PORT/login"; then
  echo "The app did not come up; last log lines:" >&2
  journalctl --user -u "$UNIT" -n 40 --no-pager >&2
  exit 1
fi
echo "✓ Running $(cat .next/standalone/BUILD_INFO 2>/dev/null || echo "build of unknown version") at http://localhost:$PORT"
echo "  Logs: journalctl --user -u $UNIT -f    Stop: systemctl --user stop $UNIT"
