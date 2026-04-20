import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { addAuditLog } from '../utils/audit.js';
import Activity from '../models/Activity.js';
import ReportingPeriod from '../models/ReportingPeriod.js';
import EmissionFactor from '../models/EmissionFactor.js';

const router = Router();

// GET /api/activities — ดึงรายการกิจกรรมทั้งหมด
router.get('/', requireAuth, async (_req, res, next) => {
  try {
    const rows = await Activity.find().sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      data: rows.map((r) => ({
        id:           r._id,
        periodId:     r.periodId,
        year:         r.year,
        month:        r.month,
        activityType: r.activityType,
        scope:        r.scope,
        unit:         r.unit,
        quantity:     Number(r.quantity),
        factorId:     r.factorId,
        factorValue:  Number(r.factorValue),
        co2eKg:       Number(r.co2eKg),
        notes:        r.notes,
        createdBy:    r.createdBy,
        createdAt:    r.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/activities — บันทึกกิจกรรมใหม่
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { periodId, factorId, quantity, notes = '' } = req.body || {};

    const period = await ReportingPeriod.findById(periodId);
    const factor = await EmissionFactor.findById(factorId);

    if (!period || !factor) {
      return res.status(400).json({ success: false, error: 'ข้อมูล period หรือ emission factor ไม่ถูกต้อง' });
    }

    const numericQty  = Number(quantity || 0);
    const factorValue = Number(factor.factor);
    const co2eKg      = Number((numericQty * factorValue).toFixed(2));

    const activity = await Activity.create({
      periodId:     period._id,
      year:         period.year,
      month:        period.month,
      activityType: factor.activityType,
      scope:        factor.scope,
      unit:         factor.unit,
      quantity:     numericQty,
      factorId:     factor._id,
      factorValue,
      co2eKg,
      notes,
      createdBy: req.user.username,
    });

    await addAuditLog('CREATE_ACTIVITY', `เพิ่มกิจกรรม ${factor.activityType} (${co2eKg} kgCO2e)`, req.user.username);

    res.status(201).json({ success: true, data: { ...activity.toObject(), id: activity._id } });
  } catch (error) {
    next(error);
  }
});

export default router;
