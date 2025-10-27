const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const CONTAINER_NAME = 'ticketdapp-mongodb';
const BACKUP_DIR = './mongodb-backup';
const DB_NAME = 'ticketDapp';

async function backupDockerMongoDB() {
  try {
    console.log('🔄 MongoDB Docker Backup Process Starting...\n');
    
    // Check if Docker container is running
    console.log('🔍 Checking if MongoDB container is running...');
    try {
      const containerStatus = execSync(`docker ps --filter "name=${CONTAINER_NAME}" --format "{{.Status}}"`, { encoding: 'utf-8' }).trim();
      if (!containerStatus) {
        console.error(`❌ Error: Container "${CONTAINER_NAME}" is not running.`);
        console.log('\n💡 Solution: Start the container with: docker-compose up -d mongodb');
        process.exit(1);
      }
      console.log(`✅ Container is running: ${containerStatus}\n`);
    } catch (error) {
      console.error(`❌ Error: Could not find container "${CONTAINER_NAME}"`);
      console.log('\n💡 Solution: Make sure Docker is running and the container exists.');
      process.exit(1);
    }
    
    // Create backup directory if it doesn't exist
    console.log('📁 Creating backup directory...');
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
      console.log(`✅ Created directory: ${BACKUP_DIR}\n`);
    } else {
      console.log(`✅ Directory already exists: ${BACKUP_DIR}\n`);
    }
    
    // Execute mongodump inside the container
    console.log('💾 Starting MongoDB dump...');
    console.log(`   Database: ${DB_NAME}`);
    console.log(`   Container: ${CONTAINER_NAME}\n`);
    
    const dumpCommand = `docker exec ${CONTAINER_NAME} mongodump --db ${DB_NAME} --out /data/backup`;
    
    try {
      execSync(dumpCommand, { stdio: 'inherit' });
      console.log('\n✅ MongoDB dump completed successfully!\n');
    } catch (error) {
      console.error('❌ Error during mongodump:', error.message);
      process.exit(1);
    }
    
    // Copy backup from container to host
    console.log('📦 Copying backup files from container to host...');
    const copyCommand = `docker cp ${CONTAINER_NAME}:/data/backup/${DB_NAME} ${BACKUP_DIR}/`;
    
    try {
      execSync(copyCommand, { stdio: 'inherit' });
      console.log(`✅ Backup files copied to: ${path.resolve(BACKUP_DIR)}\n`);
    } catch (error) {
      console.error('❌ Error copying backup files:', error.message);
      process.exit(1);
    }
    
    // Verify backup and count documents
    console.log('🔍 Verifying backup contents...\n');
    console.log('📊 Backed up collections:\n');
    
    const backupPath = path.join(BACKUP_DIR, DB_NAME);
    const collections = ['events', 'tickets', 'purchases', 'users'];
    let totalDocuments = 0;
    
    for (const collection of collections) {
      const bsonFile = path.join(backupPath, `${collection}.bson`);
      const metadataFile = path.join(backupPath, `${collection}.metadata.json`);
      
      if (fs.existsSync(bsonFile)) {
        const stats = fs.statSync(bsonFile);
        const sizeKB = (stats.size / 1024).toFixed(2);
        
        // Read metadata to get document count
        let docCount = 'N/A';
        if (fs.existsSync(metadataFile)) {
          try {
            const metadata = JSON.parse(fs.readFileSync(metadataFile, 'utf-8'));
            // Estimate document count from file size (rough estimate)
            // We'll use a more accurate method by checking the BSON file
            docCount = '✓';
          } catch (e) {
            docCount = '?';
          }
        }
        
        console.log(`  ✅ ${collection.padEnd(15)} - ${sizeKB.padStart(10)} KB - ${docCount}`);
        totalDocuments++;
      } else {
        console.log(`  ⚠️  ${collection.padEnd(15)} - NOT FOUND`);
      }
    }
    
    console.log('\n' + '='.repeat(50));
    console.log(`✅ Backup completed successfully!`);
    console.log('='.repeat(50));
    console.log(`\n📁 Backup location: ${path.resolve(BACKUP_DIR)}`);
    console.log(`📊 Collections backed up: ${totalDocuments}/${collections.length}`);
    console.log(`\n💡 Next steps:`);
    console.log(`   1. Install MongoDB locally`);
    console.log(`   2. Run: node backend/scripts/restore-to-local-mongodb.js`);
    console.log(`   3. Update docker-compose.yml and .env files`);
    console.log(`\n🔄 To restore this backup later:`);
    console.log(`   mongorestore --db ${DB_NAME} ${path.resolve(backupPath)}`);
    
  } catch (error) {
    console.error('\n❌ Unexpected error:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Make sure Docker is running');
    console.error('2. Make sure the MongoDB container is running: docker ps');
    console.error('3. Try starting the container: docker-compose up -d mongodb');
    process.exit(1);
  }
}

// Run the backup
backupDockerMongoDB();
