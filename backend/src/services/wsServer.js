import { WebSocketServer } from 'ws';
import { nanoid } from 'nanoid';
import { verifyTokenForWs } from '../middleware/auth.js';
import { getDb, addLog } from './db.js';
import { openClawAgent } from './agent/OpenClawAgent.js';

function send(ws, payload) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(payload));
}

const DEFAULT_CONFIG = {
  provider: 'openai',
  model: 'gpt-4o-mini',
  temperature: 0.7,
  topP: 1,
  topK: 40,
  maxTokens: 1024,
  frequencyPenalty: 0,
  presencePenalty: 0,
  systemPrompt: 'You are OpenClaw, a helpful, concise personal AI assistant.',
  enabledTools: ['calculator', 'web_search', 'weather'],
};

async function runAndPersistReply({ ws, user, chat, requestId }) {
  const db = getDb();
  const config = db.data.agentConfigs.find((c) => c.userId === user.id) || { userId: user.id, ...DEFAULT_CONFIG };
  const history = db.data.messages
    .filter((m) => m.chatId === chat.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((m) => ({ role: m.role, content: m.content }));

  try {
    const { content: assistantContent, toolTrace } = await openClawAgent.runChat({
      userId: user.id,
      history,
      config,
      onEvent: (event) => send(ws, { ...event, requestId, chatId: chat.id }),
    });

    const assistantMessage = {
      id: nanoid(),
      chatId: chat.id,
      role: 'assistant',
      content: assistantContent,
      toolTrace,
      createdAt: new Date().toISOString(),
    };
    db.data.messages.push(assistantMessage);
    chat.updatedAt = new Date().toISOString();
    await db.write();
    await addLog({ userId: user.id, type: 'chat', message: `Agent replied in chat "${chat.title}"` });
    send(ws, { type: 'assistant_message_saved', requestId, chatId: chat.id, message: assistantMessage });
  } catch (err) {
    await addLog({ userId: user.id, type: 'error', message: `Agent error: ${err.message}` });
    send(ws, { type: 'error', requestId, chatId: chat.id, message: err.message || 'Agent failed to respond' });
  }
}

export function attachWsServer(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/chat' });

  wss.on('connection', (ws, req) => {
    let user;
    try {
      const url = new URL(req.url, 'http://localhost');
      const token = url.searchParams.get('token');
      user = verifyTokenForWs(token);
    } catch {
      send(ws, { type: 'error', message: 'Unauthorized' });
      ws.close();
      return;
    }

    ws.on('message', async (raw) => {
      let payload;
      try {
        payload = JSON.parse(raw.toString());
      } catch {
        return send(ws, { type: 'error', message: 'Invalid message format' });
      }

      const { type, chatId, content, requestId } = payload;
      if (!chatId) return send(ws, { type: 'error', requestId, message: 'chatId is required' });

      const db = getDb();
      const chat = db.data.chats.find((c) => c.id === chatId && c.userId === user.id);
      if (!chat) return send(ws, { type: 'error', requestId, message: 'Chat not found' });

      if (type === 'regenerate') {
        const chatMessages = db.data.messages
          .filter((m) => m.chatId === chatId)
          .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        const lastAssistantIdx = [...chatMessages].reverse().findIndex((m) => m.role === 'assistant');
        if (lastAssistantIdx !== -1) {
          const idxToRemove = chatMessages.length - 1 - lastAssistantIdx;
          const [removed] = chatMessages.splice(idxToRemove, 1);
          db.data.messages = db.data.messages.filter((m) => m.id !== removed.id);
          await db.write();
        }
        return runAndPersistReply({ ws, user, chat, requestId });
      }

      if (!content) return send(ws, { type: 'error', requestId, message: 'content is required' });

      const userMessage = {
        id: nanoid(),
        chatId,
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      };
      db.data.messages.push(userMessage);
      chat.updatedAt = new Date().toISOString();
      if (chat.title === 'New Chat') chat.title = content.slice(0, 60);
      await db.write();
      send(ws, { type: 'user_message_saved', requestId, message: userMessage });

      await runAndPersistReply({ ws, user, chat, requestId });
    });
  });

  return wss;
}
