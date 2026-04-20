import mongoose from 'mongoose';

const emissionFactorSchema = new mongoose.Schema({
  activityType: { type: String, required: true },
  scope:        { type: String, required: true },
  unit:         { type: String, required: true },
  factor:       { type: Number, required: true },
  source:       { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('EmissionFactor', emissionFactorSchema);
