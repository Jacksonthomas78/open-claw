import { getDb } from '../services/db.js';
import { MODEL_CATALOG } from '../services/agent/providers/index.js';
import { BUILTIN_TOOLS } from '../services/agent/tools/index.js';

const DEFAULT_CONFIG = {
  provider: 'openai',
  model: 'gpt-4o-mini',
  customEndpoint: null,
  temperature: 0.7,
  topP: 1,
  topK: 40,
  maxTokens: 1024,
  frequencyPenalty: 0,
  presencePenalty: 0,
  systemPrompt: 'You are OpenClaw, a helpful, concise personal AI assistant.',
  enabledTools: ['calculator', 'web_search', 'weather'],
};

function getOrCreateConfig(db, userId) {
  let config = db.data.agentConfigs.find((c) => c.userId === userId);
  if (!config) {
    config = { userId, ...DEFAULT_CONFIG };
    db.data.agentConfigs.push(config);
  }
  return config;
}

export async function getConfig(req, res) {
  const db = getDb();
  const config = getOrCreateConfig(db, req.user.id);
  await db.write();
  res.json({ config });
}

export async function updateConfig(req, res) {
  const db = getDb();
  const config = getOrCreateConfig(db, req.user.id);
  const allowedKeys = Object.keys(DEFAULT_CONFIG);
  for (const key of allowedKeys) {
    if (req.body[key] !== undefined) config[key] = req.body[key];
  }
  await db.write();
  res.json({ config });
}

export function listModels(req, res) {
  res.json({ catalog: MODEL_CATALOG });
}

export function listTools(req, res) {
  res.json({ tools: BUILTIN_TOOLS.map((t) => ({ id: t.id, name: t.name, description: t.description })) });
}
