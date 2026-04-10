const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  batchNumber: { type: String, required: true },
  quantity:    { type: Number, required: true, min: 0 },
  expiryDate:  { type: Date, required: true },
  purchasePrice: { type: Number, required: true },
  supplier:    { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  receivedDate: { type: Date, default: Date.now },
});

const medicineSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    genericName:  { type: String, trim: true },
    category: {
      type: String,
      enum: ['Analgesic','Antibiotic','Antihistamine','Antidiabetic','Cardiac',
             'Antacid','Vitamin','Antifungal','Other'],
      required: true,
    },
    sellingPrice: { type: Number, required: true },
    mrp:          { type: Number, required: true },
    gstPercent:   { type: Number, default: 5 },
    shelfLocation:{ type: String },
    minStockLevel:{ type: Number, default: 50 },
    barcode:      { type: String },
    batches:      [batchSchema],
    isArchived:   { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: total stock across all batches
medicineSchema.virtual('totalStock').get(function () {
  return this.batches.reduce((sum, b) => sum + b.quantity, 0);
});

// Virtual: stock status
medicineSchema.virtual('stockStatus').get(function () {
  const total = this.totalStock;
  if (total <= 0) return 'Out of Stock';
  if (total <= this.minStockLevel) return 'Low Stock';
  return 'In Stock';
});

// Virtual: nearest expiry date
medicineSchema.virtual('nearestExpiry').get(function () {
  if (!this.batches.length) return null;
  return this.batches
    .map((b) => b.expiryDate)
    .sort((a, b) => a - b)[0];
});

module.exports = mongoose.model('Medicine', medicineSchema);
