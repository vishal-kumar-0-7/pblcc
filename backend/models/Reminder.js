const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    patientName:  { type: String, required: true },
    phone:        { type: String, required: true },
    medicine:     { type: String, required: true },
    dosage:       { type: String },
    frequency:    { type: String, enum: ['once','twice','thrice','every8h'], default: 'once' },
    timings:      [{ type: String }],
    condition:    { type: String },
    isElderly:    { type: Boolean, default: false },
    isActive:     { type: Boolean, default: true },
    createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reminder', reminderSchema);
