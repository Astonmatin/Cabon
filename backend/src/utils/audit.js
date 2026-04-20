import AuditLog from '../models/AuditLog.js';

export async function addAuditLog(action, detail, username = 'system') {
  await AuditLog.create({ action, detail, username });
}
