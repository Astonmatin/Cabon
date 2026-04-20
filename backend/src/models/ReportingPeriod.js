import mongoose from 'mongoose';

const reportingPeriodSchema = new mongoose.Schema({
  year:   { type: Number, required: true },
  month:  { type: Number, required: true, min: 1, max: 12 },
  status: { type: String, required: true, enum: ['OPEN', 'SUBMITTED', 'LOCKED'], default: 'OPEN' },
}, { timestamps: true });

reportingPeriodSchema.index({ year: 1, month: 1 }, { unique: true });

export default mongoose.model('ReportingPeriod', reportingPeriodSchema);
