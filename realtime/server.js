// realtime: receives strokes over Socket.IO, saves them in Redis,
// and broadcasts them to every connected browser.
const http = require('http');
const { Server } = require('socket.io');
const { createClient } = require('redis');
const { createAdapter } = require('@socket.io/redis-adapter');

const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const PORT = process.env.PORT || 3001;

async function main() {
  const pub = createClient({ url: REDIS_URL });
  const sub = pub.duplicate();
  await Promise.all([pub.connect(), sub.connect()]);

  const server = http.createServer((req, res) => {
    if (req.url === '/healthz') { res.end('ok'); return; }   // for Kubernetes probes
    res.writeHead(404); res.end();
  });

  // The Redis adapter lets 3+ realtime pods share broadcasts: a stroke
  // sent to pod A also reaches browsers connected to pods B and C.
  const io = new Server(server, { adapter: createAdapter(pub, sub) });

  // canvas-api publishes "clear" on this channel; relay it to browsers
  const events = pub.duplicate();
  await events.connect();
  await events.subscribe('canvas-events', msg => {
    if (msg === 'clear') io.local.emit('clear');
  });

  io.on('connection', socket => {
    socket.on('stroke', async s => {
      await pub.rPush('strokes', JSON.stringify(s));  // persist
      socket.broadcast.emit('stroke', s);             // send to everyone else
    });
  });

  server.listen(PORT, () => console.log(`realtime on :${PORT} (${process.env.HOSTNAME})`));
}

main().catch(err => { console.error(err); process.exit(1); });
