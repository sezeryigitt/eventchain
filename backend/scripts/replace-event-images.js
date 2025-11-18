require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const axios = require('axios');
const sharp = require('sharp');

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME;

// ✏️ BURAYA DEĞİŞTİRMEK İSTEDİĞİNİZ EVENT'LERİ EKLEYIN
const imagesToReplace = [
  {
    eventId: '68f66869fffc09ec4bbb9309',  // MongoDB Event ID
    newImageUrl: 'https://example.com/new-image.jpg'  // Yeni resim URL'i
  },
  // Daha fazla event ekleyebilirsiniz:
  // {
  //   eventId: '68f66869fffc09ec4bbb9310',
  //   newImageUrl: 'https://example.com/another-image.jpg'
  // },
];

// Resim optimizasyon ayarları
const IMAGE_MAX_WIDTH = 1200;  // Maksimum genişlik
const IMAGE_QUALITY = 80;      // JPEG kalitesi (1-100)

async function downloadAndOptimizeImage(url) {
  console.log(`📥 Downloading: ${url}`);
  const response = await axios({
    method: 'GET',
    url: url,
    responseType: 'arraybuffer',
    timeout: 30000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });

  // Sharp ile optimize et
  const buffer = await sharp(response.data)
    .resize(IMAGE_MAX_WIDTH, null, { 
      fit: 'inside',
      withoutEnlargement: true 
    })
    .jpeg({ quality: IMAGE_QUALITY })
    .toBuffer();

  const originalSize = (response.data.byteLength / 1024).toFixed(2);
  const optimizedSize = (buffer.length / 1024).toFixed(2);
  console.log(`  📊 Original: ${originalSize}KB → Optimized: ${optimizedSize}KB`);

  return buffer;
}

async function uploadToS3(buffer, key) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: 'image/jpeg',
  });

  await s3Client.send(command);
  const s3Url = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  console.log(`  ✅ Uploaded to S3: ${s3Url}`);
  return s3Url;
}

async function deleteOldImage(oldUrl) {
  // S3 URL'den key'i çıkar
  const match = oldUrl.match(/amazonaws\.com\/(.+)$/);
  if (match) {
    const key = match[1];
    try {
      const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });
      await s3Client.send(command);
      console.log(`  🗑️  Deleted old image: ${key}`);
    } catch (error) {
      console.log(`  ⚠️  Could not delete old image: ${error.message}`);
    }
  }
}

async function replaceImages() {
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB\n');

    const db = client.db('eventchain');
    const eventsCollection = db.collection('events');

    let successCount = 0;
    let failCount = 0;

    for (const { eventId, newImageUrl } of imagesToReplace) {
      try {
        console.log(`\n🔄 Processing Event ID: ${eventId}`);

        // Event'i bul
        const event = await eventsCollection.findOne({ _id: new ObjectId(eventId) });
        if (!event) {
          console.log(`  ❌ Event not found: ${eventId}`);
          failCount++;
          continue;
        }

        console.log(`  📌 Event: ${event.event_name}`);
        const oldImageUrl = event.ticket_image_url;
        console.log(`  🖼️  Old image: ${oldImageUrl}`);

        // Yeni resmi indir ve optimize et
        const imageBuffer = await downloadAndOptimizeImage(newImageUrl);

        // S3'e yükle (aynı key ile)
        const match = oldImageUrl.match(/events\/(.+)$/);
        const s3Key = match ? `events/${match[1]}` : `events/${eventId}-${Date.now()}.jpg`;
        const newS3Url = await uploadToS3(imageBuffer, s3Key);

        // MongoDB'yi güncelle
        await eventsCollection.updateOne(
          { _id: new ObjectId(eventId) },
          { $set: { ticket_image_url: newS3Url } }
        );

        console.log(`  ✅ MongoDB updated`);
        successCount++;

      } catch (error) {
        console.error(`  ❌ Failed for event ${eventId}:`, error.message);
        failCount++;
      }
    }

    console.log(`\n✅ Completed! Success: ${successCount}, Failed: ${failCount}`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
  }
}

replaceImages();
