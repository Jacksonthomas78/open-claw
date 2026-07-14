import { nanoid } from 'nanoid';
import { getDb, addLog } from '../services/db.js';

export async function listChats(req, res) {
  const db = getDb();
  const chats = db.data.chats
    .filter((c) => c.userId === req.user.id)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json({ chats });
}

export async function createChat(req, res) {
  const db = getDb();
  const chat = {
    id: nanoid(),
    userId: req.user.id,
    title: req.body?.title || 'New Chat',
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.data.chats.push(chat);
  await db.write();
  res.status(201).json({ chat });
}

export async function updateChat(req, res) {
  const db = getDb();
  const chat = db.data.chats.find((c) => c.id === req.params.id && c.userId === req.user.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  if (req.body.title !== undefined) chat.title = req.body.title;
  if (req.body.pinned !== undefined) chat.pinned = req.body.pinned;
  chat.updatedAt = new Date().toISOString();
  await db.write();
  res.json({ chat });
}

export async function deleteChat(req, res) {
  const db = getDb();
  const idx = db.data.chats.findIndex((c) => c.id === req.params.id && c.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Chat not found' });
  db.data.chats.splice(idx, 1);
  db.data.messages = db.data.messages.filter((m) => m.chatId !== req.params.id);
  await db.write();
  res.json({ message: 'Deleted' });
}

export async function listMessages(req, res) {
  const db = getDb();
  const chat = db.data.chats.find((c) => c.id === req.params.id && c.userId === req.user.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  const messages = db.data.messages
    .filter((m) => m.chatId === req.params.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  res.json({ messages });
}

export async function updateMessage(req, res) {
  const db = getDb();
  const chat = db.data.chats.find((c) => c.id === req.params.id && c.userId === req.user.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  const message = db.data.messages.find((m) => m.id === req.params.messageId && m.chatId === req.params.id);
  if (!message) return res.status(404).json({ error: 'Message not found' });
  message.content = req.body.content;
  message.editedAt = new Date().toISOString();
  await db.write();
  res.json({ message });
}

export async function deleteMessage(req, res) {
  const db = getDb();
  const chat = db.data.chats.find((c) => c.id === req.params.id && c.userId === req.user.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  const idx = db.data.messages.findIndex((m) => m.id === req.params.messageId && m.chatId === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Message not found' });
  db.data.messages.splice(idx, 1);
  await db.write();
  res.json({ message: 'Deleted' });
}

export async function exportChat(req, res) {
  const db = getDb();
  const chat = db.data.chats.find((c) => c.id === req.params.id && c.userId === req.user.id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  const messages = db.data.messages
    .filter((m) => m.chatId === req.params.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  await addLog({ userId: req.user.id, type: 'chat', message: `Exported chat "${chat.title}"` });
  res.json({ chat, messages });
}
