// canvas-api: plain REST API over the saved drawing in Redis.
const express = require('express');
const { createClient } = require('redis');

const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const PORT = process.env.PORT || 3000;

async function main() {
  const redis = createClient({ url: REDIS_URL });
  await redis.connect();
  const app = express();

  app.get('/healthz', (req, res) => res.send('ok'));

  // Whole drawing, so a new visitor sees what's already there
  app.get('/api/strokes', async (req, res) => {
    const items = await redis.lRange('strokes', 0, -1);
    res.json(items.map(JSON.parse));
  });

  // Clear the canvas and tell the realtime pods to clear every browser
  app.delete('/api/strokes', async (req, res) => {
    await redis.del('strokes');
    await redis.publish('canvas-events', 'clear');
    res.sendStatus(204);
  });

  // Shows which pod answered: handy for demoing the 3 replicas
  app.get('/api/whoami', (req, res) => res.json({ pod: process.env.HOSTNAME }));

  app.listen(PORT, () => console.log(`canvas-api on :${PORT}`));
}

main().catch(err => { console.error(err); process.exit(1); });
