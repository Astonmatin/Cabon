import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import ReportingPeriod from '../models/ReportingPeriod.js';
import Activity from '../models/Activity.js';

const router = Router();

router.get('/', requireAuth, async (_req, res, next) => {
  try {
    // หางวดปัจจุบัน (OPEN ก่อน, ถ้าไม่มีเอา SUBMITTED, ถ้าไม่มีเอาล่าสุด)
    const currentPeriod = await ReportingPeriod.findOne({ status: 'OPEN' }).sort({ year: -1, month: -1 }).lean()
      || await ReportingPeriod.findOne({ status: 'SUBMITTED' }).sort({ year: -1, month: -1 }).lean()
      || await ReportingPeriod.findOne().sort({ year: -1, month: -1 }).lean();

    const currentPeriodId = currentPeriod?._id || null;
    const currentYear     = currentPeriod?.year || new Date().getFullYear();
    const startYear       = currentYear - 9;

    // กิจกรรมในงวดปัจจุบัน
    const currentActivities = currentPeriodId
      ? await Activity.find({ periodId: currentPeriodId }).sort({ createdAt: -1 }).lean()
      : [];

    // CO₂e รวมทั้งปี
    const yearlyAgg = await Activity.aggregate([
      { $match: { year: currentYear } },
      { $group: { _id: null, total: { $sum: '$co2eKg' } } },
    ]);
    const yearlyEmissionKg = yearlyAgg[0]?.total || 0;

    // Scope breakdown ของงวดปัจจุบัน
    const scopeAgg = currentPeriodId
      ? await Activity.aggregate([
          { $match: { periodId: currentPeriodId } },
          { $group: { _id: '$scope', recordCount: { $sum: 1 }, totalCo2eKg: { $sum: '$co2eKg' } } },
          { $sort: { totalCo2eKg: -1 } },
        ])
      : [];

    // Monthly trend ของปีนี้
    const monthlyAgg = await Activity.aggregate([
      { $match: { year: currentYear } },
      { $group: { _id: { month: '$month', scope: '$scope' }, totalCo2eKg: { $sum: '$co2eKg' } } },
    ]);

    // Yearly trend 10 ปีย้อนหลัง
    const yearlyTrendAgg = await Activity.aggregate([
      { $match: { year: { $gte: startYear, $lte: currentYear } } },
      { $group: { _id: { year: '$year', scope: '$scope' }, totalCo2eKg: { $sum: '$co2eKg' } } },
      { $sort: { '_id.year': 1 } },
    ]);

    // จัด monthly trend
    const monthlyMap   = new Map();
    const monthlyScopeMap = new Map();
    for (const row of monthlyAgg) {
      const m = row._id.month;
      const s = row._id.scope;
      monthlyMap.set(m, (monthlyMap.get(m) || 0) + Number(row.totalCo2eKg));
      if (!monthlyScopeMap.has(m)) monthlyScopeMap.set(m, []);
      monthlyScopeMap.get(m).push({ scope: s, totalCo2eKg: Number(row.totalCo2eKg) });
    }

    const monthlyTrend = Array.from({ length: 12 }, (_, i) => ({
      month:       i + 1,
      totalCo2eKg: Number(monthlyMap.get(i + 1) || 0),
      scopes:      monthlyScopeMap.get(i + 1) || [],
    }));

    // จัด yearly trend
    const yearlyMap   = new Map();
    const yearlyScopeMap = new Map();
    for (const row of yearlyTrendAgg) {
      const y = row._id.year;
      const s = row._id.scope;
      yearlyMap.set(y, (yearlyMap.get(y) || 0) + Number(row.totalCo2eKg));
      if (!yearlyScopeMap.has(y)) yearlyScopeMap.set(y, []);
      yearlyScopeMap.get(y).push({ scope: s, totalCo2eKg: Number(row.totalCo2eKg) });
    }

    const yearlyTrend = Array.from({ length: 10 }, (_, i) => {
      const year = startYear + i;
      return {
        year,
        totalCo2eKg: Number(yearlyMap.get(year) || 0),
        scopes:      yearlyScopeMap.get(year) || [],
      };
    });

    res.json({
      success: true,
      data: {
        currentPeriod: currentPeriod
          ? { id: currentPeriod._id, year: currentPeriod.year, month: currentPeriod.month, status: currentPeriod.status, createdAt: currentPeriod.createdAt }
          : null,
        summary: {
          totalActivities:  currentActivities.length,
          currentEmissionKg: currentActivities.reduce((s, a) => s + Number(a.co2eKg), 0),
          yearlyEmissionKg:  Number(yearlyEmissionKg),
          status:            currentPeriod?.status || 'N/A',
        },
        scopeBreakdown: scopeAgg.map((r) => ({
          scope:       r._id,
          recordCount: r.recordCount,
          totalCo2eKg: Number(r.totalCo2eKg),
        })),
        monthlyTrend,
        yearlyTrend,
        recentActivities: currentActivities.slice(0, 5).map((r) => ({
          id:           r._id,
          activityType: r.activityType,
          scope:        r.scope,
          quantity:     Number(r.quantity),
          unit:         r.unit,
          factorValue:  Number(r.factorValue),
          co2eKg:       Number(r.co2eKg),
          createdBy:    r.createdBy,
          createdAt:    r.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
