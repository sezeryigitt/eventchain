const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });
const { connectDB, mongoose } = require('../src/db-mongo');
const Event = require('../src/models/Event');
const Ticket = require('../src/models/Ticket');
const Purchase = require('../src/models/Purchase');
const User = require('../src/models/User');

async function verifyData() {
  try {
    console.log('🔍 MongoDB Bağlantısı ve Veri Doğrulama\n');
    console.log('📍 MongoDB URI:', process.env.MONGODB_URI || 'mongodb://localhost:27017/ticketDapp');
    console.log('🔌 Bağlanıyor...\n');
    
    await connectDB();
    
    // Veritabanı istatistikleri
    const eventCount = await Event.countDocuments();
    const ticketCount = await Ticket.countDocuments();
    const purchaseCount = await Purchase.countDocuments();
    const userCount = await User.countDocuments();
    
    console.log('📊 Veritabanı İstatistikleri:');
    console.log(`  📅 Etkinlikler: ${eventCount}`);
    console.log(`  🎫 Biletler: ${ticketCount}`);
    console.log(`  🛒 Satın Alımlar: ${purchaseCount}`);
    console.log(`  👤 Kullanıcılar: ${userCount}\n`);
    
    // Şehir ve kategori bilgileri
    const cities = await Event.distinct('city');
    const categories = await Event.distinct('category');
    
    console.log('🏙️  Şehirler:', cities.sort().join(', '));
    console.log('🎭 Kategoriler:', categories.sort().join(', '), '\n');
    
    // Örnek etkinlikler
    console.log('📋 Örnek Etkinlikler (İlk 5):');
    const sampleEvents = await Event.find()
      .sort({ created_at: -1 })
      .limit(5)
      .lean();
    
    for (const event of sampleEvents) {
      console.log(`  • ${event.title}`);
      console.log(`    📍 ${event.venue}, ${event.city}`);
      console.log(`    📅 ${new Date(event.date).toLocaleDateString('tr-TR')}`);
      console.log(`    💰 ${event.ticket_price} ETH`);
      
      // Bu etkinliğin biletlerini say
      const eventTickets = await Ticket.countDocuments({ event_id: event._id });
      console.log(`    🎫 ${eventTickets} bilet türü\n`);
    }
    
    // Admin kullanıcı kontrolü
    const adminWallet = (process.env.ADMIN_WALLET || '').trim().toLowerCase();
    if (adminWallet) {
      const admin = await User.findOne({ wallet_address: adminWallet });
      if (admin) {
        console.log('✅ Admin kullanıcı bulundu:', adminWallet);
      } else {
        console.log('⚠️  Admin kullanıcı bulunamadı:', adminWallet);
      }
    }
    
    console.log('\n✅ Doğrulama tamamlandı!');
    console.log('🚀 Backend server\'ı başlatmak için: npm start');
    console.log('🌐 API endpoint: http://localhost:4000');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Hata:', error.message);
    console.error('\n🔧 Çözüm önerileri:');
    console.error('1. MongoDB\'nin çalıştığından emin olun');
    console.error('2. .env dosyasında MONGODB_URI değişkenini kontrol edin');
    console.error('3. Seed scriptini çalıştırın: node backend/scripts/seed-mongodb.js');
    process.exit(1);
  }
}

verifyData();
