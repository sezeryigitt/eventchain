const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const BACKUP_DIR = './mongodb-backup';
const DB_NAME = 'ticketDapp';
const MONGODB_URI = 'mongodb://localhost:27017';

async function restoreToLocalMongoDB() {
  try {
    console.log('🔄 MongoDB Local Restore Process Starting...\n');
    
    // Check if backup directory exists
    console.log('🔍 Checking backup directory...');
    const backupPath = path.join(BACKUP_DIR, DB_NAME);
    
    if (!fs.existsSync(backupPath)) {
      console.error(`❌ Error: Backup directory not found: ${path.resolve(backupPath)}`);
      console.log('\n💡 Solution:');
      console.log('   1. Make sure you have run the backup script first:');
      console.log('      node backend/scripts/backup-docker-mongodb.js');
      console.log('   2. Check if the backup directory exists: ./mongodb-backup/ticketDapp');
      process.exit(1);
    }
    
    console.log(`✅ Backup directory found: ${path.resolve(backupPath)}\n`);
    
    // Check if MongoDB is running locally
    console.log('🔍 Checking if local MongoDB is running...');
    try {
      execSync(`mongosh ${MONGODB_URI} --eval "db.version()" --quiet`, { encoding: 'utf-8', stdio: 'pipe' });
      console.log('✅ Local MongoDB is running\n');
    } catch (error) {
      console.error('❌ Error: Cannot connect to local MongoDB');
      console.log('\n💡 Solution:');
      console.log('   1. Make sure MongoDB is installed on your system');
      console.log('   2. Start MongoDB service:');
      console.log('      - Windows: net start MongoDB');
      console.log('      - macOS: brew services start mongodb-community');
      console.log('      - Linux: sudo systemctl start mongod');
      console.log('   3. Check MongoDB status and logs');
      console.log('\n📖 For installation instructions, see: MONGODB_SETUP.md');
      process.exit(1);
    }
    
    // List backup files
    console.log('📋 Backup contents:');
    const files = fs.readdirSync(backupPath);
    const bsonFiles = files.filter(f => f.endsWith('.bson'));
    
    if (bsonFiles.length === 0) {
      console.error('❌ Error: No BSON files found in backup directory');
      process.exit(1);
    }
    
    bsonFiles.forEach(file => {
      const stats = fs.statSync(path.join(backupPath, file));
      const sizeKB = (stats.size / 1024).toFixed(2);
      console.log(`   📄 ${file.padEnd(25)} - ${sizeKB.padStart(10)} KB`);
    });
    console.log('');
    
    // Execute mongorestore
    console.log('💾 Starting MongoDB restore...');
    console.log(`   Database: ${DB_NAME}`);
    console.log(`   Target: ${MONGODB_URI}\n`);
    
    const restoreCommand = `mongorestore --uri="${MONGODB_URI}" --db ${DB_NAME} --drop "${backupPath}"`;
    
    try {
      const output = execSync(restoreCommand, { encoding: 'utf-8', stdio: 'pipe' });
      console.log(output);
      console.log('✅ MongoDB restore completed successfully!\n');
    } catch (error) {
      console.error('❌ Error during mongorestore:');
      console.error(error.message);
      if (error.stderr) {
        console.error(error.stderr);
      }
      console.log('\n💡 Troubleshooting:');
      console.log('   1. Make sure mongorestore is installed and in PATH');
      console.log('   2. Check if MongoDB is running: mongosh --eval "db.version()"');
      console.log('   3. Verify backup files are not corrupted');
      process.exit(1);
    }
    
    // Verify restored data
    console.log('🔍 Verifying restored data...\n');
    console.log('📊 Restored collections:\n');
    
    const collections = ['events', 'tickets', 'purchases', 'users'];
    let totalCollections = 0;
    
    for (const collection of collections) {
      try {
        const countCommand = `mongosh ${MONGODB_URI}/${DB_NAME} --eval "db.${collection}.countDocuments()" --quiet`;
        const count = execSync(countCommand, { encoding: 'utf-8' }).trim();
        console.log(`  ✅ ${collection.padEnd(15)} - ${count.padStart(6)} documents`);
        totalCollections++;
      } catch (error) {
        console.log(`  ⚠️  ${collection.padEnd(15)} - Error counting documents`);
      }
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ Restore completed successfully!');
    console.log('='.repeat(50));
    console.log(`\n📁 Database: ${DB_NAME}`);
    console.log(`📊 Collections restored: ${totalCollections}/${collections.length}`);
    console.log(`🔗 Connection URI: ${MONGODB_URI}/${DB_NAME}`);
    
    console.log(`\n💡 Next steps:`);
    console.log(`   1. Test MongoDB connection:`);
    console.log(`      node backend/scripts/verify-mongodb.js`);
    console.log(`   2. Connect with MongoDB Compass:`);
    console.log(`      ${MONGODB_URI}`);
    console.log(`   3. Start the backend:`);
    console.log(`      cd backend && npm start`);
    console.log(`   4. Test health endpoint:`);
    console.log(`      curl http://localhost:4001/health`);
    
  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Make sure MongoDB is installed and running locally');
    console.error('2. Make sure mongorestore is installed and in PATH');
    console.error('3. Check if backup files exist in ./mongodb-backup/ticketDapp');
    console.error('4. Verify MongoDB connection: mongosh --eval "db.version()"');
    process.exit(1);
  }
}

// Run the restore
restoreToLocalMongoDB();
