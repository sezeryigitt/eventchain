#!/bin/bash

(
  echo "Starting database seeding..."
  
  # Wait for MongoDB to be ready
  until mongosh --host localhost --eval "db.adminCommand('ping')" --quiet &> /dev/null; do
    echo "Waiting for MongoDB to start..."
    sleep 2
  done
  
  echo "MongoDB is ready. Starting data import..."
  
  # Restore the database dump
  mongorestore --host localhost --db eventchain /docker-entrypoint-initdb.d/seed/ &> /dev/null
  
  echo "Database seeding completed successfully!"
) &
