require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('../src/features/events/event.model');
const https = require('https');
const http = require('http');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');

// AWS S3 Configuration
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME || 'eventchain-images';
const AWS_REGION = process.env.AWS_REGION || 'us-east-1';
// Use region-specific endpoint for S3
const S3_BASE_URL = AWS_REGION === 'us-east-1' 
  ? `https://${BUCKET_NAME}.s3.amazonaws.com`
  : `https://${BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com`;

/**
 * Download image from URL
 */
function downloadImage(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    
    client.get(url, (res) => {
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to download: ${res.statusCode}`));
      }

      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

/**
 * Upload image to S3
 */
async function uploadToS3(buffer, filename, contentType) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: `events/${filename}`,
    Body: buffer,
    ContentType: contentType,
    CacheControl: 'max-age=31536000', // 1 year cache
  });

  await s3Client.send(command);
  return `${S3_BASE_URL}/events/${filename}`;
}

/**
 * Get content type from URL
 */
function getContentType(url) {
  const ext = url.split('.').pop().split('?')[0].toLowerCase();
  const types = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
  };
  return types[ext] || 'image/jpeg';
}

/**
 * Generate unique filename
 */
function generateFilename(url, eventId) {
  const ext = url.split('.').pop().split('?')[0].toLowerCase();
  const hash = crypto.createHash('md5').update(url).digest('hex').substring(0, 8);
  return `${eventId}-${hash}.${ext}`;
}

/**
 * Main migration function
 */
async function migrateImages() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // Get all events with images
    const events = await Event.find({ 
      ticket_image_url: { $exists: true, $ne: null, $ne: '' } 
    });

    console.log(`📊 Found ${events.length} events with images\n`);

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      const oldUrl = event.ticket_image_url;

      try {
        console.log(`[${i + 1}/${events.length}] Processing: ${event.title}`);
        console.log(`  Old URL: ${oldUrl}`);

        // Download image
        const imageBuffer = await downloadImage(oldUrl);
        console.log(`  ✅ Downloaded (${(imageBuffer.length / 1024).toFixed(2)} KB)`);

        // Upload to S3
        const filename = generateFilename(oldUrl, event._id);
        const contentType = getContentType(oldUrl);
        const newUrl = await uploadToS3(imageBuffer, filename, contentType);
        console.log(`  ✅ Uploaded to S3: ${newUrl}`);

        // Update MongoDB
        event.ticket_image_url = newUrl;
        await event.save();
        console.log(`  ✅ MongoDB updated\n`);

        successCount++;
      } catch (error) {
        console.error(`  ❌ Error: ${error.message}\n`);
        errorCount++;
        errors.push({ eventId: event._id, title: event.title, error: error.message });
      }

      // Rate limiting - small delay between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 Migration Summary');
    console.log('='.repeat(60));
    console.log(`✅ Success: ${successCount}`);
    console.log(`❌ Errors: ${errorCount}`);
    
    if (errors.length > 0) {
      console.log('\n❌ Failed Events:');
      errors.forEach(e => console.log(`  - ${e.title}: ${e.error}`));
    }

    await mongoose.connection.close();
    console.log('\n✅ Migration complete!');
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run migration
migrateImages();
