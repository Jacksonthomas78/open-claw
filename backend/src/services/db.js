import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');

const defaultData = {
  users: [],
  apiKeys: [],
  chats: [],
  messages: [],
  agentConfigs: [],
  memories: [],
  logs: [],
};

function makeDb(file) {
  const adapter = new JSONFile(path.join(dataDir, file));
  return new Low(adapter, defaultData);
}

const db = makeDb('db.json');

let initialized = false;
export async function initDb() {
  if (initialized) return db;
  await db.read();
  db.data ||= structuredClone(defaultData);
  for (const key of Object.keys(defaultData)) {
    if (!db.data[key]) db.data[key] = [];
  }
  await db.write();
  initialized = true;
  return db;
}

export function getDb() {
  if (!initialized) throw new Error('DB not initialized. Call initDb() first.');
  return db;
}

export async function addLog(entry) {
  const database = getDb();
  database.data.logs.unshift({
    id: nanoid(),
    timestamp: new Date().toISOString(),
    ...entry,
  });
  database.data.logs = database.data.logs.slice(0, 500);
  await database.write();
}
