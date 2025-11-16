const app = require('./src/app');
const { connectDB } = require('./src/config/database');
const config = require('./src/config/environment');

async function startServer() {
  try {
    // Connect to database
    await connectDB();
    console.log('✅ MongoDB connected successfully');

    // Start server
    app.listen(config.PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${config.PORT}`);
      console.log(`📦 Environment: ${config.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
