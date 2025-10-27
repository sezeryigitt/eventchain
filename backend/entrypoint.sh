#!/bin/sh
set -e
# Wait a bit for MongoDB to be ready
sleep 3
# Seed script removed - run manually if needed: node scripts/seed-mongodb.js
exec npm run dev
