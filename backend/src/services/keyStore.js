import { getDb } from './db.js';
import { decryptSecret } from './crypto.js';

// Shared by the agent/tool layer to fetch a user's decrypted credentials
// for a given provider without going through the HTTP controller.
export function getDecryptedFields(userId, providerId) {
  const db = getDb();
  const key = db.data.apiKeys.find((k) => k.userId === userId && k.providerId === providerId);
  if (!key) return null;
  const fields = {};
  for (const [k, v] of Object.entries(key.fields)) {
    fields[k] = v.secret ? decryptSecret(v.value) : v.value;
  }
  return fields;
}

export function hasKey(userId, providerId) {
  const db = getDb();
  return db.data.apiKeys.some((k) => k.userId === userId && k.providerId === providerId);
}
