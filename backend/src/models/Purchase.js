const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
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
    trim: true,
    index: true
  },
  transaction_hash: {
    type: String,
    required: true,
    trim: true
  },
  purchase_date: {
    type: Date,
    default: Date.now,
    index: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  qr_code_data: {
    type: String
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: false,
  collection: 'purchases'
});

// Compound index for buyer queries
purchaseSchema.index({ buyer_address: 1, purchase_date: -1 });
purchaseSchema.index({ ticket_id: 1, buyer_address: 1 });

module.exports = mongoose.model('Purchase', purchaseSchema);
