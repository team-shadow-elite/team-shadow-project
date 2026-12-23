const express = require('express');
const Bin = require('../models/Bin');
const Reading = require('../models/Reading');
const CollectionRecord = require('../models/CollectionRecord');
const {
  calculateFillPercentage,
  getBinStatus,
  calculatePriorityScore,
} = require('../utils/priorityEngine');

const router = express.Router();

// GET /api/bins - list all bins (optional ?status=Critical&zone=North)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.zone) filter.zone = req.query.zone;

    const bins = await Bin.find(filter).sort({ fillPercentage: -1 });
    const enriched = bins.map((bin) => ({
      ...bin.toObject(),
      priority: calculatePriorityScore(bin),
    }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/bins - register a new bin
router.post('/', async (req, res) => {
  try {
    const { binId, name, location, zone, capacityCm = 100, currentDistanceCm, isSimulated = true } = req.body;
    if (!binId || !name || !location) {
      return res.status(400).json({ error: 'binId, name, and location are required' });
    }

    const dist = currentDistanceCm !== undefined ? Number(currentDistanceCm) : Number(capacityCm);
    const fillPercentage = calculateFillPercentage(dist, Number(capacityCm));
    const status = getBinStatus(fillPercentage);

    const bin = await Bin.create({
      binId,
      name,
      location,
      zone,
      capacityCm: Number(capacityCm),
      currentDistanceCm: dist,
      fillPercentage,
      status,
      isSimulated,
      lastReadingAt: currentDistanceCm !== undefined ? new Date() : null,
    });

    res.status(201).json(bin);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Bin with this binId already exists' });
    }
    res.status(400).json({ error: err.message });
  }
});

// GET /api/bins/:binId - get single bin
router.get('/:binId', async (req, res) => {
  try {
    const bin = await Bin.findOne({ binId: req.params.binId });
    if (!bin) return res.status(404).json({ error: 'Bin not found' });
    res.json({
      ...bin.toObject(),
      priority: calculatePriorityScore(bin),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/bins/:binId/history - get readings and collection history for a bin
router.get('/:binId/history', async (req, res) => {
  try {
    const bin = await Bin.findOne({ binId: req.params.binId });
    if (!bin) return res.status(404).json({ error: 'Bin not found' });

    const [readings, collections] = await Promise.all([
      Reading.find({ binId: req.params.binId }).sort({ recordedAt: -1 }).limit(50),
      CollectionRecord.find({ binId: req.params.binId }).sort({ collectedAt: -1 }).limit(20),
    ]);

    res.json({ bin, readings, collections });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/bins/:binId - remove a bin
router.delete('/:binId', async (req, res) => {
  try {
    const bin = await Bin.findOneAndDelete({ binId: req.params.binId });
    if (!bin) return res.status(404).json({ error: 'Bin not found' });
    res.json({ message: 'Bin deleted', binId: req.params.binId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
