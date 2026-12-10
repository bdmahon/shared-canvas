# Shared Canvas

A minimal collaborative drawing board: everyone who opens the page draws on the same canvas in real time.

| Service    | Tech                    | Port | Job |
|------------|-------------------------|------|-----|
| frontend   | nginx + static HTML/JS  | 80   | Serves the page; reverse-proxies /api and /socket.io |
| realtime   | Node.js + Socket.IO     | 3001 | Live stroke broadcast over WebSockets |
| canvas-api | Node.js + Express       | 3000 | REST: load / clear the saved drawing |
| redis      | Redis 7 (official image)| 6379 | Stores strokes; pub/sub between pods |

Flow: browser -> frontend (nginx) -> /api -> canvas-api -> redis
                                  -> /socket.io -> realtime -> redis

Sources: app code generated with Claude (Anthropic) for this course; uses Socket.IO,
@socket.io/redis-adapter, Express, node-redis, nginx and Redis (all open source).
