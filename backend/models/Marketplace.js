const mongoose = require('mongoose');

const marketplaceSchema = new mongoose.Schema(
  {
    medicine:     { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
    medicineName: { type: String, required: true },
    batchNumber:  { type: String },
    expiryDate:   { type: Date, required: true },
    quantity:     { type: Number, required: true },
    askingPrice:  { type: Number, required: true },
    notes:        { type: String },
    listedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    pharmacyName: { type: String },
    status: {
      type: String,
      enum: ['active', 'sold', 'expired', 'withdrawn'],
      default: 'active',
    },
    requests: [
      {
        buyerPharmacy: String,
        buyerUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
        requestedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Marketplace', marketplaceSchema);
