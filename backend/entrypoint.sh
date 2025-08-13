#!/bin/sh
set -e
# Wait for DB, run migrations and seed; do not fail container if seed re-runs
node scripts/waitForDb.js || true
npm run migrate || true
npm run seed || true
exec npm run dev
