const express = require('express');
const Bin = require('../models/Bin');
const Reading = require('../models/Reading');
const { calculateFillPercentage, getBinStatus } = require('../utils/priorityEngine');

const router = express.Router();

// POST /api/readings - ingest ultrasonic sensor reading (real or simulated)
router.post('/', async (req, res) => {
  try {
    const { binId, distanceCm, isSimulated = true, recordedAt } = req.body;
    if (!binId || distanceCm === undefined) {
      return res.status(400).json({ error: 'binId and distanceCm are required' });
    }

    const bin = await Bin.findOne({ binId });
    if (!bin) {
      return res.status(404).json({ error: `Bin ${binId} not found` });
    }

    const dist = Number(distanceCm);
    const fillPercentage = calculateFillPercentage(dist, bin.capacityCm);
    const status = getBinStatus(fillPercentage);
    const timestamp = recordedAt ? new Date(recordedAt) : new Date();

    const reading = await Reading.create({
      binId,
      distanceCm: dist,
      fillPercentage,
      status,
      isSimulated: Boolean(isSimulated),
      recordedAt: timestamp,
    });

    bin.currentDistanceCm = dist;
    bin.fillPercentage = fillPercentage;
    bin.status = status;
    bin.isSimulated = Boolean(isSimulated);
    bin.lastReadingAt = timestamp;
    await bin.save();

    res.status(201).json({ reading, bin });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/readings - recent readings (optional ?binId=BIN-001&limit=50)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.binId) filter.binId = req.query.binId;
    const limit = Math.min(200, Number(req.query.limit) || 50);

    const readings = await Reading.find(filter).sort({ recordedAt: -1 }).limit(limit);
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
