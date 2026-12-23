const express = require('express');
const Bin = require('../models/Bin');
const CollectionRecord = require('../models/CollectionRecord');

const router = express.Router();

// POST /api/collections - record a completed bin collection
router.post('/', async (req, res) => {
  try {
    const { binId, collectedBy = 'Collection Crew', notes = '' } = req.body;
    if (!binId) {
      return res.status(400).json({ error: 'binId is required' });
    }

    const bin = await Bin.findOne({ binId });
    if (!bin) {
      return res.status(404).json({ error: `Bin ${binId} not found` });
    }

    const record = await CollectionRecord.create({
      binId: bin.binId,
      binName: bin.name,
      location: bin.location,
      fillBeforeCollection: bin.fillPercentage,
      collectedBy,
      notes,
      collectedAt: new Date(),
    });

    // Reset bin after collection
    bin.fillPercentage = 0;
    bin.currentDistanceCm = bin.capacityCm;
    bin.status = 'Normal';
    bin.lastCollectedAt = record.collectedAt;
    await bin.save();

    res.status(201).json({ record, bin });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/collections - list collection history
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.binId) filter.binId = req.query.binId;
    const limit = Math.min(200, Number(req.query.limit) || 50);

    const records = await CollectionRecord.find(filter).sort({ collectedAt: -1 }).limit(limit);
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
