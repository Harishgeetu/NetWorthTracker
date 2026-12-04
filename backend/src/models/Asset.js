import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    profileId: { type: String, default: 'primary', index: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Bank', 'Real Estate', 'Gold', 'Vehicle', 'Investments', 'Cash'],
      required: true,
    },
    value: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['USD', 'EUR', 'GBP', 'JPY', 'INR'], default: 'USD' },
    details: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Asset = mongoose.model('Asset', assetSchema);
