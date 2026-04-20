import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { addAuditLog } from '../utils/audit.js';
import ReportingPeriod from '../models/ReportingPeriod.js';

const router = Router();

// GET /api/reporting-periods
router.get('/', requireAuth, async (_req, res, next) => {
  try {
    const rows = await ReportingPeriod.find().sort({ year: -1, month: -1 }).lean();
    res.json({
      success: true,
      data: rows.map((r) => ({
        id:        r._id,
        year:      r.year,
        month:     r.month,
        status:    r.status,
        createdAt: r.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/reporting-periods — สร้างงวดใหม่
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { year, month } = req.body || {};

    const existed = await ReportingPeriod.findOne({ year: Number(year), month: Number(month) });
    if (existed) {
      return res.status(409).json({ success: false, error: 'งวดรายงานนี้มีอยู่แล้ว' });
    }

    const period = await ReportingPeriod.create({ year: Number(year), month: Number(month), status: 'OPEN' });
    await addAuditLog('CREATE_PERIOD', `สร้างงวดรายงาน ${month}/${year}`, req.user.username);

    res.status(201).json({
      success: true,
      data: { id: period._id, year: period.year, month: period.month, status: period.status, createdAt: period.createdAt },
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/reporting-periods/:id/status — เปลี่ยนสถานะ
router.patch('/:id/status', requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const record = await ReportingPeriod.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ success: false, error: 'ไม่พบงวดรายงาน' });
    }

    // ถ้าเปิดงวดใหม่ ให้ lock งวดเก่าที่ OPEN ไว้ก่อน
    if (status === 'OPEN') {
      await ReportingPeriod.updateMany(
        { _id: { $ne: record._id }, status: 'OPEN' },
        { $set: { status: 'LOCKED' } },
      );
    }

    record.status = status;
    await record.save();
    await addAuditLog('UPDATE_PERIOD', `ปรับสถานะงวด ${record.month}/${record.year} เป็น ${status}`, req.user.username);

    res.json({
      success: true,
      data: { id: record._id, year: record.year, month: record.month, status: record.status },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
