const express = require('express');
const Bin = require('../models/Bin');
const Reading = require('../models/Reading');
const CollectionRecord = require('../models/CollectionRecord');
const { calculatePriorityScore, getRecommendedAction } = require('../utils/priorityEngine');

const router = express.Router();

// GET /api/priority-queue - ranked collection worklist with explainable scores
router.get('/priority-queue', async (req, res) => {
  try {
    const bins = await Bin.find();
    const ranked = bins
      .map((bin) => ({
        ...bin.toObject(),
        ...calculatePriorityScore(bin),
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore);

    res.json(ranked);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/alerts - action-oriented alerts for Attention and Critical bins
router.get('/alerts', async (req, res) => {
  try {
    const alertBins = await Bin.find({ status: { $in: ['Attention', 'Critical'] } }).sort({
      fillPercentage: -1,
    });

    const alerts = alertBins.map((bin) => ({
      binId: bin.binId,
      name: bin.name,
      location: bin.location,
      zone: bin.zone,
      fillPercentage: bin.fillPercentage,
      status: bin.status,
      isSimulated: bin.isSimulated,
      recommendedAction: getRecommendedAction(bin.status),
      lastReadingAt: bin.lastReadingAt,
    }));

    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics - summary metrics and fill trends for dashboard
router.get('/analytics', async (req, res) => {
  try {
    const [bins, totalCollections, recentReadings] = await Promise.all([
      Bin.find(),
      CollectionRecord.countDocuments(),
      Reading.find().sort({ recordedAt: -1 }).limit(30),
    ]);

    const totalBins = bins.length;
    const criticalBins = bins.filter((b) => b.status === 'Critical').length;
    const attentionBins = bins.filter((b) => b.status === 'Attention').length;
    const normalBins = bins.filter((b) => b.status === 'Normal').length;
    const averageFillPercentage =
      totalBins > 0
        ? Math.round(bins.reduce((sum, b) => sum + b.fillPercentage, 0) / totalBins)
        : 0;

    res.json({
      summary: {
        totalBins,
        criticalBins,
        attentionBins,
        normalBins,
        averageFillPercentage,
        totalCollections,
      },
      fillTrends: recentReadings.reverse().map((r) => ({
        binId: r.binId,
        fillPercentage: r.fillPercentage,
        status: r.status,
        isSimulated: r.isSimulated,
        recordedAt: r.recordedAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
