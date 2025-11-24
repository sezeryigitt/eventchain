const mongoose = require('mongoose');

const isProduction = process.env.NODE_ENV === 'production';
const ENV_URI = (process.env.MONGODB_URI || '').trim();

// Production: Only use MONGODB_URI (Atlas)
// Development: Try Docker, then localhost
const CANDIDATE_URIS = isProduction
  ? [ENV_URI]
  : Array.from(new Set([
      ENV_URI || 'mongodb://mongodb:27017/eventchain',
      'mongodb://mongodb:27017/eventchain',
      'mongodb://localhost:27017/eventchain',
      'mongodb://127.0.0.1:27017/eventchain'
    ]));

let isConnected = false;

async function connectDB() {
  if (isConnected) {
    return;
  }

  // Production requires MONGODB_URI
  if (isProduction && !ENV_URI) {
    throw new Error(
      '❌ MONGODB_URI environment variable is required in production. ' +
      'Please set it in your Render dashboard to your MongoDB Atlas connection string.'
    );
  }

  let lastError;
  for (const uri of CANDIDATE_URIS) {
    if (!uri) continue; // Skip empty URIs
    
    try {
      const maskedUri = uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:****@');
      console.log(`🔌 Attempting MongoDB connection to: ${maskedUri}`);
      
      await mongoose.connect(uri, {
        maxPoolSize: 10,
        minPoolSize: 2,
        socketTimeoutMS: 45000,
        serverSelectionTimeoutMS: isProduction ? 30000 : 5000,
        connectTimeoutMS: isProduction ? 30000 : 5000,
      });
      
      isConnected = true;
      console.log(`✅ MongoDB connected successfully to: ${maskedUri}`);
      return;
    } catch (err) {
      lastError = err;
      console.warn(`⚠️  Connection failed: ${err.message}`);
    }
  }
  
  console.error('\n' + '='.repeat(60));
  console.error('❌ MongoDB Connection Failed');
  console.error('='.repeat(60));
  
  if (isProduction) {
    console.error('\n🔴 Production Environment');
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Check MONGODB_URI in Render dashboard Environment tab');
    console.error('   2. Verify MongoDB Atlas connection string format:');
    console.error('      mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>');
    console.error('   3. Ensure IP whitelist includes 0.0.0.0/0 in Atlas Network Access');
    console.error('   4. Verify database user has read/write permissions');
    console.error('   5. Test connection with: mongosh "<your-atlas-uri>"');
  } else {
    console.error('\n🔵 Development Environment');
    console.error('\n📋 Attempted connections:');
    CANDIDATE_URIS.forEach((uri, index) => {
      const masked = uri ? uri.replace(/:\/\/([^:]+):([^@]+)@/, '://$1:****@') : 'empty';
      console.error(`   ${index + 1}. ${masked}`);
    });
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Check Docker: docker ps | grep mongodb');
    console.error('   2. Check logs: docker logs eventchain-mongodb');
    console.error('   3. Restart: docker restart eventchain-mongodb');
    console.error('   4. Check .env file has MONGODB_URI');
  }
  
  console.error('\n🔍 Error details:', lastError.message);
  console.error('='.repeat(60) + '\n');
  
  throw lastError;
}

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
  isConnected = false;
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected. Attempting to reconnect...');
  isConnected = false;
  setTimeout(connectDB, 5000);
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
});

module.exports = { connectDB, mongoose };
