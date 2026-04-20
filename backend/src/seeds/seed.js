/**
 * Seed script — ใส่ข้อมูลเริ่มต้นเข้า MongoDB
 * รันด้วย: node src/seeds/seed.js
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import ReportingPeriod from '../models/ReportingPeriod.js';
import EmissionFactor from '../models/EmissionFactor.js';
import Activity from '../models/Activity.js';
import MasterData from '../models/MasterData.js';
import AuditLog from '../models/AuditLog.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/carbon_credit';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear all collections
  await Promise.all([
    User.deleteMany({}),
    ReportingPeriod.deleteMany({}),
    EmissionFactor.deleteMany({}),
    Activity.deleteMany({}),
    MasterData.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);
  console.log('🧹 Cleared all collections');

  // Users
  const users = await User.insertMany([
    { username: 'admin',   password: 'admin01', fullName: 'Admin User', role: 'admin' },
    { username: 'staff01', password: 'staff01', fullName: 'Staff 01',   role: 'staff' },
    { username: 'staff02', password: 'staff02', fullName: 'Staff 02',   role: 'staff' },
  ]);
  console.log('👤 Users seeded:', users.length);

  // Reporting Periods
  const periods = await ReportingPeriod.insertMany([
    { year: 2026, month: 4, status: 'OPEN' },
    { year: 2026, month: 3, status: 'SUBMITTED' },
    { year: 2026, month: 2, status: 'LOCKED' },
  ]);
  console.log('📅 Periods seeded:', periods.length);

  // Emission Factors
  const factors = await EmissionFactor.insertMany([
    { activityType: 'Electricity',      scope: 'Scope 2', unit: 'kWh',   factor: 0.5664, source: 'Thailand Grid Emission Factor' },
    { activityType: 'Company Car Fuel', scope: 'Scope 1', unit: 'liter', factor: 2.2710, source: 'Fuel combustion reference' },
    { activityType: 'Business Travel',  scope: 'Scope 3', unit: 'km',    factor: 0.1020, source: 'Travel activity reference' },
    { activityType: 'Paper Usage',      scope: 'Scope 3', unit: 'ream',  factor: 4.2500, source: 'Office materials reference' },
  ]);
  console.log('⚙️  Emission factors seeded:', factors.length);

  // Activities
  const [p1, p2, p3] = periods;
  const [f1, f2, f3, f4] = factors;
  const [, staff01, staff02] = users;

  await Activity.insertMany([
    { periodId: p1._id, year: 2026, month: 4, activityType: 'Electricity',      scope: 'Scope 2', unit: 'kWh',   quantity: 1200, factorId: f1._id, factorValue: 0.5664, co2eKg: 679.68, notes: 'Main office electricity bill', createdBy: staff01.username },
    { periodId: p1._id, year: 2026, month: 4, activityType: 'Company Car Fuel', scope: 'Scope 1', unit: 'liter', quantity: 80,   factorId: f2._id, factorValue: 2.2710, co2eKg: 181.68, notes: 'Fuel used for delivery',       createdBy: staff01.username },
    { periodId: p1._id, year: 2026, month: 4, activityType: 'Business Travel',  scope: 'Scope 3', unit: 'km',    quantity: 350,  factorId: f3._id, factorValue: 0.1020, co2eKg: 35.70,  notes: 'Sales meeting trip',           createdBy: staff02.username },
    { periodId: p2._id, year: 2026, month: 3, activityType: 'Paper Usage',      scope: 'Scope 3', unit: 'ream',  quantity: 18,   factorId: f4._id, factorValue: 4.2500, co2eKg: 76.50,  notes: 'Monthly office paper usage',  createdBy: staff01.username },
    { periodId: p2._id, year: 2026, month: 3, activityType: 'Electricity',      scope: 'Scope 2', unit: 'kWh',   quantity: 1100, factorId: f1._id, factorValue: 0.5664, co2eKg: 623.04, notes: 'March electricity bill',       createdBy: staff02.username },
    { periodId: p3._id, year: 2026, month: 2, activityType: 'Company Car Fuel', scope: 'Scope 1', unit: 'liter', quantity: 65,   factorId: f2._id, factorValue: 2.2710, co2eKg: 147.62, notes: 'Fuel in February',             createdBy: staff01.username },
  ]);
  console.log('📋 Activities seeded');

  // Master Data
  await MasterData.insertMany([
    { dataKey: 'activityTypes', dataValue: 'Electricity' },
    { dataKey: 'activityTypes', dataValue: 'Company Car Fuel' },
    { dataKey: 'activityTypes', dataValue: 'Business Travel' },
    { dataKey: 'activityTypes', dataValue: 'Paper Usage' },
    { dataKey: 'scopes', dataValue: 'Scope 1' },
    { dataKey: 'scopes', dataValue: 'Scope 2' },
    { dataKey: 'scopes', dataValue: 'Scope 3' },
    { dataKey: 'units', dataValue: 'kWh' },
    { dataKey: 'units', dataValue: 'liter' },
    { dataKey: 'units', dataValue: 'km' },
    { dataKey: 'units', dataValue: 'ream' },
  ]);
  console.log('🗃️  Master data seeded');

  // Audit Logs
  await AuditLog.insertMany([
    { action: 'SYSTEM_INIT',    detail: 'นำเข้าข้อมูลเริ่มต้นของระบบ',         username: 'system' },
    { action: 'LOGIN',          detail: 'ผู้ใช้ staff01 เข้าสู่ระบบ',          username: 'staff01' },
    { action: 'CREATE_ACTIVITY',detail: 'เพิ่มกิจกรรม Electricity (679.68 kgCO2e)', username: 'staff01' },
  ]);
  console.log('📄 Audit logs seeded');

  await mongoose.disconnect();
  console.log('\n🎉 Seed completed successfully!');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
