#!/bin/sh
set -e
# Wait a bit for MongoDB to be ready
sleep 3
# Run seed (MongoDB doesn't need migrations)
node scripts/seed-mongodb.js || true
exec npm run dev
