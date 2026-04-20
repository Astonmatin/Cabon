import mongoose from 'mongoose';

const masterDataSchema = new mongoose.Schema({
  dataKey:   { type: String, required: true },
  dataValue: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('MasterData', masterDataSchema);
