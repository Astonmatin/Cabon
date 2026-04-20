import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username:  { type: String, required: true, unique: true, trim: true },
  password:  { type: String, required: true },
  fullName:  { type: String, required: true },
  role:      { type: String, required: true, enum: ['admin', 'staff'], default: 'staff' },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
