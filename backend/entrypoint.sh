#!/bin/sh
set -e

echo "⏳ Waiting for database connection..."
sleep 3

if [ "$NODE_ENV" = "production" ]; then
  echo "🚀 Starting backend server in PRODUCTION mode..."
  exec npm start
else
  echo "🚀 Starting backend server in DEVELOPMENT mode..."
  exec npm run dev
fi
