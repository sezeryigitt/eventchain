const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  wallet_address: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  is_admin: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  last_seen: {
    type: Date,
    default: Date.now
  },
  calendar_preference: {
    type: String,
    enum: ['google', 'outlook', 'apple', null],
    default: null
  }
}, {
  timestamps: false,
  collection: 'users'
});

// Update last_seen on save
userSchema.pre('save', function(next) {
  this.last_seen = new Date();
  next();
});

module.exports = mongoose.model('User', userSchema);
