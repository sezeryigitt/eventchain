#!/usr/bin/env node

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const { connectDB, mongoose } = require('../src/db-mongo');
const Event = require('../src/models/Event');

async function removeEvents() {
  await connectDB();

  const filter = {
    $or: [
      { category: { $exists: false } },
      { category: null },
      { category: '' }
    ]
  };

  const events = await Event.find(filter, { title: 1, venue: 1, city: 1 }).lean();
  if (!events.length) {
    console.log('Silinecek kategorisiz etkinlik bulunamadı.');
    return;
  }

  console.log(`Silinecek etkinlik sayısı: ${events.length}`);
  events.slice(0, 10).forEach((event, index) => {
    console.log(`${index + 1}. ${event.title || '(Başlık yok)'} - ${event.city || '(Şehir yok)'} - ${event.venue || '(Mekan yok)'}`);
  });
  if (events.length > 10) {
    console.log(`... ve ${events.length - 10} tane daha.`);
  }

  const result = await Event.deleteMany(filter);
  console.log(`Toplam ${result.deletedCount} kategorisiz etkinlik silindi.`);
}

removeEvents()
  .catch((error) => {
    console.error('Silme işlemi başarısız:', error);
    process.exitCode = 1;
  })
  .finally(() => {
    mongoose.connection.close().catch(() => {});
  });
