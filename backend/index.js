const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const binsRouter = require('./routes/bins');
const readingsRouter = require('./routes/readings');
const collectionsRouter = require('./routes/collections');
const analyticsRouter = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send(`
    <html>
      <head><title>WasteWise Backend</title></head>
      <body style="font-family: system-ui, sans-serif; padding: 2rem; background: #0f172a; color: #f8fafc;">
        <h1>WasteWise Backend is Live</h1>
        <p>Available API endpoints:</p>
        <ul>
          <li><a href="/api/health" style="color: #38bdf8;">/api/health</a></li>
          <li><a href="/api/bins" style="color: #38bdf8;">/api/bins</a></li>
          <li><a href="/api/priority-queue" style="color: #38bdf8;">/api/priority-queue</a></li>
          <li><a href="/api/alerts" style="color: #38bdf8;">/api/alerts</a></li>
          <li><a href="/api/analytics" style="color: #38bdf8;">/api/analytics</a></li>
          <li><a href="/api/readings" style="color: #38bdf8;">/api/readings</a></li>
          <li><a href="/api/collections" style="color: #38bdf8;">/api/collections</a></li>
        </ul>
      </body>
    </html>
  `);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'WasteWise Backend', message: 'Backend is running!' });
});

app.use('/api/bins', binsRouter);
app.use('/api/readings', readingsRouter);
app.use('/api/collections', collectionsRouter);
app.use('/api', analyticsRouter);

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`WasteWise server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
