const mongoose = require('mongoose');

const billItemSchema = new mongoose.Schema({
  medicine:  { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  name:      { type: String, required: true },
  batch:     { type: String },
  quantity:  { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  gstPercent:{ type: Number, default: 5 },
  total:     { type: Number, required: true },
});

const billSchema = new mongoose.Schema(
  {
    billNumber:   { type: String, unique: true },
    patientName:  { type: String, required: true },
    patientPhone: { type: String },
    items:        [billItemSchema],
    subtotal:     { type: Number, required: true },
    gstTotal:     { type: Number, default: 0 },
    discount:     { type: Number, default: 0 },
    grandTotal:   { type: Number, required: true },
    paymentMode: {
      type: String,
      enum: ['cash', 'card', 'upi', 'credit'],
      default: 'cash',
    },
    status: {
      type: String,
      enum: ['paid', 'pending', 'cancelled'],
      default: 'paid',
    },
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Auto-generate bill number before saving
billSchema.pre('save', async function (next) {
  if (!this.billNumber) {
    const count = await mongoose.model('Bill').countDocuments();
    this.billNumber = `B-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Bill', billSchema);
