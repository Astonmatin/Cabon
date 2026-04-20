import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  action:    { type: String, required: true },
  detail:    { type: String, required: true },
  username:  { type: String, required: true, default: 'system' },
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.model('AuditLog', auditLogSchema);
