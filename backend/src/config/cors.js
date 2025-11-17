const config = require('./environment');

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    
    // In development (no NODE_ENV or NODE_ENV=development), allow all origins
    const isDev = config.NODE_ENV === 'development';
    
    if (isDev) {
      return callback(null, true);
    }
    
    // Check exact match in allowed origins
    if (config.ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    
    // Check Vercel preview URLs (wildcard support)
    if (origin.match(/^https:\/\/eventchain.*\.vercel\.app$/)) {
      return callback(null, true);
    }
    
    console.warn(`CORS blocked origin: ${origin}`);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = corsOptions;
