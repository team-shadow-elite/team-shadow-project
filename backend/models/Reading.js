const mongoose = require('mongoose');

const readingSchema = new mongoose.Schema(
  {
    binId: { type: String, required: true, index: true, trim: true },
    distanceCm: { type: Number, required: true, min: 0 },
    fillPercentage: { type: Number, required: true, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['Normal', 'Attention', 'Critical'],
      required: true,
    },
    isSimulated: { type: Boolean, default: true },
    recordedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reading', readingSchema);
