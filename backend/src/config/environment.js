require('dotenv').config();

const clean = (v) => (v || "").trim();

const config = {
  PORT: process.env.PORT || 4001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // Blockchain
  BLOCKCHAIN_RPC_URL: clean(process.env.BLOCKCHAIN_RPC_URL),
  CONTRACT_ADDRESS: clean(process.env.CONTRACT_ADDRESS || process.env.VITE_CONTRACT_ADDRESS),
  PLATFORM_WALLET_ADDRESS: clean(process.env.PLATFORM_WALLET_ADDRESS),
  PRIVATE_KEY: clean(process.env.PRIVATE_KEY),
  
  // CORS
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
    : ['http://localhost:3000', 'http://localhost:5173'],
  
  // Database
  MONGODB_URI: process.env.MONGODB_URI,
};

module.exports = config;
