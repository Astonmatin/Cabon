import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  periodId:     { type: mongoose.Schema.Types.ObjectId, ref: 'ReportingPeriod', required: true },
  year:         { type: Number, required: true },
  month:        { type: Number, required: true },
  activityType: { type: String, required: true },
  scope:        { type: String, required: true },
  unit:         { type: String, required: true },
  quantity:     { type: Number, required: true },
  factorId:     { type: mongoose.Schema.Types.ObjectId, ref: 'EmissionFactor', required: true },
  factorValue:  { type: Number, required: true },
  co2eKg:       { type: Number, required: true },
  notes:        { type: String, default: '' },
  createdBy:    { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('Activity', activitySchema);
