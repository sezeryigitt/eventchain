require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('../src/features/events/event.model');
const fs = require('fs');

async function extractImageUrls() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Get all unique image URLs
    const events = await Event.find({ 
      ticket_image_url: { $exists: true, $ne: null, $ne: '' } 
    }).select('ticket_image_url title').lean();

    console.log(`📊 Found ${events.length} events with images`);

    // Extract unique URLs
    const imageUrls = events.map(e => ({
      url: e.ticket_image_url,
      eventTitle: e.title
    }));

    // Save to file
    fs.writeFileSync(
      './image-urls.json',
      JSON.stringify(imageUrls, null, 2)
    );

    console.log('✅ Image URLs saved to image-urls.json');
    console.log(`\nSample URLs:`);
    console.log(imageUrls.slice(0, 5).map(i => i.url).join('\n'));

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

extractImageUrls();
