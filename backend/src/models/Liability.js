import mongoose from 'mongoose';

const liabilitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    profileId: { type: String, default: 'primary', index: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Mortgage', 'Credit Card', 'Auto Loan', 'Student Loan', 'Other'],
      required: true,
    },
    value: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['USD', 'EUR', 'GBP', 'JPY', 'INR'], default: 'USD' },
    details: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Liability = mongoose.model('Liability', liabilitySchema);
