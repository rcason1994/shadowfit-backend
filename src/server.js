require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { heroRouter } = require('./routes/hero');
const { authMiddleware } = require('./middleware/auth');
const { generalLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: '*', methods: ['GET', 'POST'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(generalLimiter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'ShadowFit Hero API', version: '1.0.0', timestamp: new Date().toISOString(), replicate: process.env.REPLICATE_API_TOKEN ? 'configured' : 'MISSING' });
});

app.use('/api', authMiddleware, heroRouter);

app.use((req, res) => { res.status(404).json({ error: 'Not found', path: req.path }); });

app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log('ShadowFit Hero API running on port ' + PORT);
  if (!process.env.REPLICATE_API_TOKEN) console.warn('WARNING: REPLICATE_API_TOKEN not set!');
  if (!process.env.APP_API_KEY) console.warn('WARNING: APP_API_KEY not set!');
});

module.exports = app;
