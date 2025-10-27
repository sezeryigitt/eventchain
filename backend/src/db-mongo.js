const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://localhost:27017/ticketDapp';
const ENV_URI = (process.env.MONGODB_URI || '').trim();
const CANDIDATE_URIS = Array.from(new Set([
  ENV_URI || DEFAULT_URI,
  DEFAULT_URI,
  'mongodb://127.0.0.1:27017/ticketDapp'
]));

let isConnected = false;

async function connectDB() {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  let lastError;
  for (const uri of CANDIDATE_URIS) {
    try {
      console.log(`🔌 MongoDB bağlanıyor: ${uri}`);
      await mongoose.connect(uri, {
        maxPoolSize: 10,
        minPoolSize: 2,
        socketTimeoutMS: 45000,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        family: 4
      });
      isConnected = true;
      console.log('✅ MongoDB connected successfully');
      console.log(`📦 Database: ${mongoose.connection.name}`);
      return;
    } catch (err) {
      lastError = err;
      console.warn(`⚠️  Bağlantı denemesi başarısız: ${uri} -> ${err.message || err}`);
    }
  }
  
  // All connection attempts failed - provide helpful error message
  console.error('\n' + '='.repeat(60));
  console.error('❌ MongoDB Bağlantı Hatası - Tüm denemeler başarısız');
  console.error('='.repeat(60));
  console.error('\n📋 Denenen bağlantılar:');
  CANDIDATE_URIS.forEach((uri, index) => {
    console.error(`   ${index + 1}. ${uri}`);
  });
  console.error('\n💡 Çözüm önerileri:');
  console.error('   1. MongoDB servisinin çalıştığından emin olun:');
  console.error('      - Windows: net start MongoDB');
  console.error('      - macOS: brew services start mongodb-community');
  console.error('      - Linux: sudo systemctl start mongod');
  console.error('   2. MongoDB bağlantısını test edin:');
  console.error('      mongosh --eval "db.version()"');
  console.error('   3. .env dosyasındaki MONGODB_URI değerini kontrol edin');
  console.error('   4. Veritabanını geri yükleyin:');
  console.error('      node backend/scripts/restore-to-local-mongodb.js');
  console.error('\n📖 Detaylı kurulum talimatları için: MONGODB_SETUP.md');
  console.error('\n🔍 Hata detayı:', lastError.message);
  console.error('='.repeat(60) + '\n');
  
  throw lastError;
}

// Connection event handlers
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
  console.log('MongoDB reconnected');
  isConnected = true;
});

module.exports = { connectDB, mongoose };
