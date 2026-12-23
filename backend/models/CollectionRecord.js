const mongoose = require('mongoose');

const collectionRecordSchema = new mongoose.Schema(
  {
    binId: { type: String, required: true, index: true, trim: true },
    binName: { type: String, default: '' },
    location: { type: String, default: '' },
    fillBeforeCollection: { type: Number, required: true, min: 0, max: 100 },
    collectedBy: { type: String, default: 'Collection Crew', trim: true },
    notes: { type: String, default: '', trim: true },
    collectedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CollectionRecord', collectionRecordSchema);
