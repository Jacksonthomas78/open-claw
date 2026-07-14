import { nanoid } from 'nanoid';
import { getDb } from '../services/db.js';

export async function listMemories(req, res) {
  const db = getDb();
  const { q, type } = req.query;
  let memories = db.data.memories.filter((m) => m.userId === req.user.id);
  if (type) memories = memories.filter((m) => m.type === type);
  if (q) memories = memories.filter((m) => m.content.toLowerCase().includes(String(q).toLowerCase()));
  memories.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ memories });
}

export async function createMemory(req, res) {
  const { content, type, pinned } = req.body;
  if (!content) return res.status(400).json({ error: 'content is required' });
  const db = getDb();
  const memory = {
    id: nanoid(),
    userId: req.user.id,
    type: type || 'custom', // short_term | long_term | conversation | pinned | custom
    content,
    pinned: !!pinned,
    createdAt: new Date().toISOString(),
  };
  db.data.memories.push(memory);
  await db.write();
  res.status(201).json({ memory });
}

export async function updateMemory(req, res) {
  const db = getDb();
  const memory = db.data.memories.find((m) => m.id === req.params.id && m.userId === req.user.id);
  if (!memory) return res.status(404).json({ error: 'Memory not found' });
  if (req.body.content !== undefined) memory.content = req.body.content;
  if (req.body.pinned !== undefined) memory.pinned = req.body.pinned;
  await db.write();
  res.json({ memory });
}

export async function deleteMemory(req, res) {
  const db = getDb();
  const idx = db.data.memories.findIndex((m) => m.id === req.params.id && m.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Memory not found' });
  db.data.memories.splice(idx, 1);
  await db.write();
  res.json({ message: 'Deleted' });
}
