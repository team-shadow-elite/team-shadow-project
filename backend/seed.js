require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Bin = require('./models/Bin');
const Reading = require('./models/Reading');
const CollectionRecord = require('./models/CollectionRecord');

const sampleBins = [
  {
    binId: 'BIN-001',
    name: 'Main Gate Bin',
    location: 'Campus North Gate',
    zone: 'North',
    capacityCm: 100,
    currentDistanceCm: 8,
    fillPercentage: 92,
    status: 'Critical',
    isSimulated: true,
    lastReadingAt: new Date(),
    lastCollectedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    binId: 'BIN-002',
    name: 'Cafeteria Bin',
    location: 'Student Cafeteria',
    zone: 'Central',
    capacityCm: 100,
    currentDistanceCm: 28,
    fillPercentage: 72,
    status: 'Attention',
    isSimulated: true,
    lastReadingAt: new Date(),
    lastCollectedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
  {
    binId: 'BIN-003',
    name: 'Library Block Bin',
    location: 'Central Library',
    zone: 'East',
    capacityCm: 100,
    currentDistanceCm: 65,
    fillPercentage: 35,
    status: 'Normal',
    isSimulated: true,
    lastReadingAt: new Date(),
    lastCollectedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
];

async function seed() {
  await connectDB();
  await Promise.all([
    Bin.deleteMany({}),
    Reading.deleteMany({}),
    CollectionRecord.deleteMany({}),
  ]);

  await Bin.insertMany(sampleBins);
  await Reading.insertMany(
    sampleBins.map((b) => ({
      binId: b.binId,
      distanceCm: b.currentDistanceCm,
      fillPercentage: b.fillPercentage,
      status: b.status,
      isSimulated: true,
      recordedAt: b.lastReadingAt,
    }))
  );

  console.log('Sample WasteWise data seeded successfully!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
