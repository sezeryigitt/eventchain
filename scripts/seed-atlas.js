#!/usr/bin/env node

/**
 * MongoDB Atlas Seed Script
 * 
 * Usage:
 *   node scripts/seed-atlas.js
 * 
 * Requirements:
 *   - Set MONGODB_URI environment variable to your Atlas connection string
 *   - Example: MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/eventchain"
 */

const { execSync } = require('child_process');
const path = require('path');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;
const SEED_PATH = path.join(__dirname, '..', 'mongo-seed', 'eventchain');

if (!MONGODB_URI) {
  console.error('❌ Error: MONGODB_URI environment variable is not set');
  console.log('\n💡 Set it in your .env file or run:');
  console.log('   MONGODB_URI="your-atlas-connection-string" node scripts/seed-atlas.js\n');
  process.exit(1);
}

console.log('🌱 Starting MongoDB Atlas seeding...\n');
console.log('📁 Seed data path:', SEED_PATH);
console.log('🔗 MongoDB URI:', MONGODB_URI.replace(/:[^:@]+@/, ':****@'), '\n');

try {
  // Check if mongorestore is installed
  try {
    execSync('mongorestore --version', { stdio: 'ignore' });
  } catch (error) {
    console.error('❌ mongorestore not found. Please install MongoDB Database Tools:');
    console.log('   https://www.mongodb.com/try/download/database-tools\n');
    process.exit(1);
  }

  // Run mongorestore
  console.log('⏳ Uploading data to MongoDB Atlas...\n');
  
  const command = `mongorestore --uri="${MONGODB_URI}" --dir="${SEED_PATH}" --drop`;
  
  execSync(command, { 
    stdio: 'inherit',
    encoding: 'utf-8'
  });

  console.log('\n✅ Database seeding completed successfully!');
  console.log('\n📊 Imported data:');
  console.log('   - Events: 190');
  console.log('   - Tickets: 570');
  console.log('   - Users: 2');
  console.log('   - Purchases: 0 (clean start)\n');

} catch (error) {
  console.error('\n❌ Seeding failed:', error.message);
  console.log('\n💡 Troubleshooting:');
  console.log('   1. Check your MongoDB Atlas connection string');
  console.log('   2. Ensure your IP address is whitelisted in Atlas');
  console.log('   3. Verify database user has read/write permissions\n');
  process.exit(1);
}
