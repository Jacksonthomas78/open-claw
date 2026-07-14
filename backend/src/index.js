import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';

import { initDb } from './services/db.js';
import { attachWsServer } from './services/wsServer.js';

import authRoutes from './routes/auth.routes.js';
import keysRoutes from './routes/keys.routes.js';
import agentRoutes from './routes/agent.routes.js';
import chatRoutes from './routes/chat.routes.js';
import memoryRoutes from './routes/memory.routes.js';
import logsRoutes from './routes/logs.routes.js';

await initDb();

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', name: 'OpenClaw Backend' }));

app.use('/api/auth', authRoutes);
app.use('/api/keys', keysRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/memory', memoryRoutes);
app.use('/api/logs', logsRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const server = http.createServer(app);
attachWsServer(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`OpenClaw backend listening on http://localhost:${PORT}`);
  console.log(`WebSocket chat endpoint at ws://localhost:${PORT}/ws/chat`);
});
