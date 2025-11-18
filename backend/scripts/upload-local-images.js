require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME;

// ✏️ BURAYA YÜKLEMEK İSTEDİĞİNİZ RESİMLERİ EKLEYIN
const localImagesToUpload = [
  {
    eventId: '68f66869fffc09ec4bbb9380',  // MongoDB Event ID
    localImagePath: '"C:\Users\sezer\OneDrive\Masaüstü\sil\aws\my-event-image.jpg"'  // Lokal dosya yolu
  },
 
];

// Resim optimizasyon ayarları
const IMAGE_MAX_WIDTH = 1200;  // Maksimum genişlik
const IMAGE_QUALITY = 80;      // JPEG kalitesi (1-100)

async function optimizeImage(filePath) {
  console.log(`📂 Reading local file: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const originalSize = (fs.statSync(filePath).size / 1024).toFixed(2);
  
  // Sharp ile optimize et
  const buffer = await sharp(filePath)
    .resize(IMAGE_MAX_WIDTH, null, { 
      fit: 'inside',
      withoutEnlargement: true 
    })
    .jpeg({ quality: IMAGE_QUALITY })
    .toBuffer();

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

async function uploadLocalImages() {
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB\n');

    const db = client.db('eventchain');
    const eventsCollection = db.collection('events');

    let successCount = 0;
    let failCount = 0;

    for (const { eventId, localImagePath } of localImagesToUpload) {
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
        console.log(`  🖼️  Old image: ${event.ticket_image_url}`);

        // Resmi optimize et
        const imageBuffer = await optimizeImage(localImagePath);

        // S3'e yükle
        const fileExt = path.extname(localImagePath);
        const s3Key = `events/${eventId}-${Date.now()}${fileExt}`;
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

uploadLocalImages();
