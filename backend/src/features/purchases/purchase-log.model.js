const mongoose = require('mongoose');

/**
 * Purchase Log Schema
 * Tracks all purchase attempts (success, failure, errors)
 */
const purchaseLogSchema = new mongoose.Schema({
  // Purchase details
  ticket_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true,
    index: true
  },
  buyer_address: {
    type: String,
    required: true,
    lowercase: true,
    index: true
  },
  transaction_hash: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  quantity: {
    type: Number,
    default: 1,
    min: 1,
    max: 5
  },
  
  // Ticket information (denormalized for reporting)
  ticket_name: String,
  ticket_type: String,
  ticket_price_eth: Number,
  
  // Event information (denormalized for reporting)
  event_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  },
  event_title: String,
  event_date: Date,
  event_venue: String,
  
  // Platform wallet (recipient address)
  platform_wallet: {
    type: String,
    lowercase: true
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'success', 'failed', 'verified'],
    default: 'pending',
    index: true
  },
  
  // Transaction details
  amount_eth: {
    type: Number,
    required: true
  },
  gas_used: String,
  block_number: Number,
  
  // Error tracking
  error_message: String,
  error_code: String,
  
  // Metadata
  ip_address: String,
  user_agent: String,
  
  // Timestamps
  attempt_date: {
    type: Date,
    default: Date.now,
    index: true
  },
  completed_date: Date,
  
}, {
  timestamps: true,
  collection: 'purchase_logs'
});

// Index for efficient queries
purchaseLogSchema.index({ buyer_address: 1, attempt_date: -1 });
purchaseLogSchema.index({ status: 1, attempt_date: -1 });
purchaseLogSchema.index({ transaction_hash: 1 }, { unique: true });

module.exports = mongoose.model('PurchaseLog', purchaseLogSchema);
