import { nanoid } from 'nanoid';
import { getDb, addLog } from '../services/db.js';
import { encryptSecret, decryptSecret, maskSecret } from '../services/crypto.js';
import { PROVIDERS, getProvider } from '../config/providers.js';
import { testProviderConnection } from '../services/providerTest.js';

function toPublicKey(key) {
  const fields = {};
  for (const [k, v] of Object.entries(key.fields)) {
    fields[k] = v.secret ? maskSecret(decryptSecret(v.value)) : v.value;
  }
  return {
    id: key.id,
    providerId: key.providerId,
    customName: key.customName,
    customDescription: key.customDescription,
    fields,
    status: key.status,
    lastConnectedAt: key.lastConnectedAt,
    createdAt: key.createdAt,
    updatedAt: key.updatedAt,
  };
}

function decryptFields(key) {
  const out = {};
  for (const [k, v] of Object.entries(key.fields)) {
    out[k] = v.secret ? decryptSecret(v.value) : v.value;
  }
  return out;
}

export function listProviders(req, res) {
  res.json({ providers: PROVIDERS });
}

export function listKeys(req, res) {
  const db = getDb();
  const keys = db.data.apiKeys.filter((k) => k.userId === req.user.id).map(toPublicKey);
  res.json({ keys });
}

export async function createKey(req, res) {
  const { providerId, customName, customDescription, values } = req.body;
  const provider = providerId === 'custom' ? null : getProvider(providerId);
  if (providerId !== 'custom' && !provider) {
    return res.status(400).json({ error: `Unknown provider: ${providerId}` });
  }
  if (!values || typeof values !== 'object') {
    return res.status(400).json({ error: 'values object is required' });
  }

  const fieldDefs = provider ? provider.fields : [{ key: 'apiKey', label: customName || 'API Key', secret: true }];
  const fields = {};
  for (const def of fieldDefs) {
    const raw = values[def.key];
    if (!raw) return res.status(400).json({ error: `Missing value for field "${def.label}"` });
    fields[def.key] = { secret: def.secret, value: def.secret ? encryptSecret(raw) : raw };
  }

  const db = getDb();
  const key = {
    id: nanoid(),
    userId: req.user.id,
    providerId,
    customName: providerId === 'custom' ? customName || 'Custom API Key' : null,
    customDescription: providerId === 'custom' ? customDescription || '' : null,
    fields,
    status: 'untested',
    lastConnectedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.data.apiKeys.push(key);
  await db.write();
  await addLog({ userId: req.user.id, type: 'api_key', message: `Added API key for ${providerId}` });
  res.status(201).json({ key: toPublicKey(key) });
}

export async function updateKey(req, res) {
  const db = getDb();
  const key = db.data.apiKeys.find((k) => k.id === req.params.id && k.userId === req.user.id);
  if (!key) return res.status(404).json({ error: 'API key not found' });

  const { values, customName, customDescription } = req.body;
  if (values && typeof values === 'object') {
    for (const [k, raw] of Object.entries(values)) {
      if (!raw) continue;
      const existing = key.fields[k];
      const secret = existing ? existing.secret : true;
      key.fields[k] = { secret, value: secret ? encryptSecret(raw) : raw };
    }
    key.status = 'untested';
  }
  if (customName !== undefined) key.customName = customName;
  if (customDescription !== undefined) key.customDescription = customDescription;
  key.updatedAt = new Date().toISOString();
  await db.write();
  await addLog({ userId: req.user.id, type: 'api_key', message: `Updated API key ${key.id} (${key.providerId})` });
  res.json({ key: toPublicKey(key) });
}

export async function deleteKey(req, res) {
  const db = getDb();
  const idx = db.data.apiKeys.findIndex((k) => k.id === req.params.id && k.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'API key not found' });
  const [removed] = db.data.apiKeys.splice(idx, 1);
  await db.write();
  await addLog({ userId: req.user.id, type: 'api_key', message: `Deleted API key ${removed.providerId}` });
  res.json({ message: 'Deleted' });
}

export async function testKey(req, res) {
  const db = getDb();
  const key = db.data.apiKeys.find((k) => k.id === req.params.id && k.userId === req.user.id);
  if (!key) return res.status(404).json({ error: 'API key not found' });

  const fields = decryptFields(key);
  const result = await testProviderConnection(key.providerId, fields);
  key.status = result.ok ? 'connected' : 'failed';
  key.lastConnectedAt = result.ok ? new Date().toISOString() : key.lastConnectedAt;
  key.updatedAt = new Date().toISOString();
  await db.write();
  await addLog({
    userId: req.user.id,
    type: 'api_key',
    message: `Tested ${key.providerId}: ${result.ok ? 'success' : 'failed'} - ${result.message}`,
  });
  res.json({ key: toPublicKey(key), result });
}
