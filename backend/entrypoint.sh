#!/bin/sh
set -e

# Wait for MongoDB to be ready
echo "⏳ Waiting for MongoDB to be ready..."
sleep 5

# Auto-seed database if data files exist
if [ -f "data/ticketDapp.events.json" ]; then
  echo "🌱 Found seed data files, checking if database needs seeding..."
  npm run seed || echo "⚠️  Seeding skipped or failed (database may already have data)"
else
  echo "ℹ️  No seed data files found, skipping database seeding"
fi

echo "🚀 Starting backend server..."
exec npm run dev
