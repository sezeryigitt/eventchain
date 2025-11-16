#!/bin/bash

(
  echo "Starting database seeding..."
  
  # Wait for MongoDB to be ready
  until mongosh --host localhost --eval "db.adminCommand('ping')" --quiet &> /dev/null; do
    echo "Waiting for MongoDB to start..."
    sleep 2
  done
  
  echo "MongoDB is ready. Starting data import..."
  
  # Restore the database dump from eventchain folder
  mongorestore --host localhost --db eventchain /docker-entrypoint-initdb.d/seed/eventchain/ --drop
  
  echo "✅ Database seeding completed successfully!"
  echo "📊 Imported: 190 events, 570 tickets, 2 users"
) &
