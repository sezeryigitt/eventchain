#!/bin/sh
set -e

echo "⏳ Waiting for database connection..."
sleep 3

echo "🚀 Starting backend server..."
exec npm run dev
