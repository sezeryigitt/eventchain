const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  name: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  quantity_total: {
    type: Number,
    required: true,
    min: 0
  },
  quantity_sold: {
    type: Number,
    default: 0,
    min: 0
  },
  price_eth: {
    type: Number,
    required: true,
    min: 0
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
  collection: 'tickets'
});

// Index for event lookups
ticketSchema.index({ event_id: 1 });

// Update updated_at on save
ticketSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// Virtual for available quantity
ticketSchema.virtual('quantity_available').get(function() {
  return this.quantity_total - this.quantity_sold;
});

module.exports = mongoose.model('Ticket', ticketSchema);
