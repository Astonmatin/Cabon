import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import EmissionFactor from '../models/EmissionFactor.js';
import MasterData from '../models/MasterData.js';
import AuditLog from '../models/AuditLog.js';

const router = Router();

// GET /api/emission-factors
router.get('/emission-factors', requireAuth, async (_req, res, next) => {
  try {
    const rows = await EmissionFactor.find().sort({ _id: 1 }).lean();
    res.json({
      success: true,
      data: rows.map((r) => ({
        id:           r._id,
        activityType: r.activityType,
        scope:        r.scope,
        unit:         r.unit,
        factor:       Number(r.factor),
        source:       r.source,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/master-data
router.get('/master-data', requireAuth, async (_req, res, next) => {
  try {
    const rows = await MasterData.find().sort({ _id: 1 }).lean();
    const data = { activityTypes: [], scopes: [], units: [] };
    for (const row of rows) {
      if (row.dataKey === 'activityTypes') data.activityTypes.push(row.dataValue);
      if (row.dataKey === 'scopes')         data.scopes.push(row.dataValue);
      if (row.dataKey === 'units')          data.units.push(row.dataValue);
    }
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// GET /api/audit-logs
router.get('/audit-logs', requireAuth, async (_req, res, next) => {
  try {
    const rows = await AuditLog.find().sort({ timestamp: -1 }).limit(100).lean();
    res.json({
      success: true,
      data: rows.map((r) => ({
        id:        r._id,
        action:    r.action,
        detail:    r.detail,
        username:  r.username,
        timestamp: r.timestamp,
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
