const mongoose = require('mongoose');

const binSchema = new mongoose.Schema(
  {
    binId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    zone: { type: String, default: 'General', trim: true },
    capacityCm: { type: Number, default: 100, min: 1 },
    currentDistanceCm: { type: Number, default: 100, min: 0 },
    fillPercentage: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['Normal', 'Attention', 'Critical'],
      default: 'Normal',
    },
    isSimulated: { type: Boolean, default: true },
    lastReadingAt: { type: Date, default: null },
    lastCollectedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bin', binSchema);
