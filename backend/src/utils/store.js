import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storePath = path.resolve(__dirname, '../../data/store.json');

export function readStore() {
  return JSON.parse(fs.readFileSync(storePath, 'utf-8'));
}

export function writeStore(data) {
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2));
}

export function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  };
}

export function addAuditLog(store, action, detail, username = 'system') {
  store.auditLogs.unshift({
    id: `log-${Date.now()}`,
    action,
    detail,
    username,
    timestamp: new Date().toISOString(),
  });

  store.auditLogs = store.auditLogs.slice(0, 100);
}
