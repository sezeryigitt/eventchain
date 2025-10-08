const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    index: true
  },
  venue: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true,
    index: true
  },
  category: {
    type: String,
    trim: true,
    index: true
  },
  subcategory: {
    type: String,
    trim: true,
    index: true
  },
  min_price: {
    type: Number,
    default: 0,
    min: 0
  },
  max_price: {
    type: Number,
    default: 0,
    min: 0
  },
  ticket_price: {
    type: Number,
    min: 0
  },
  ticket_image_url: {
    type: String,
    trim: true
  },
  is_featured: {
    type: Boolean,
    default: false,
    index: true
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false,
  collection: 'events',
  strict: false
});

// Compound indexes for common query patterns
eventSchema.index({ city: 1, category: 1, subcategory: 1, date: 1 });
eventSchema.index({ category: 1, subcategory: 1 });
eventSchema.index({ is_featured: -1, date: 1 });
eventSchema.index({ date: 1, created_at: -1 });

// Text index for search
eventSchema.index({ title: 'text', description: 'text', venue: 'text' });

// Update updated_at on save
eventSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

module.exports = mongoose.model('Event', eventSchema);
