import mongoose from 'mongoose';

const investmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    symbol: { type: String, required: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Stock', 'ETF', 'Crypto', 'Mutual Fund', 'Bond'],
      default: 'Stock',
    },
    shares: { type: Number, required: true, min: 0 },
    buyPrice: { type: Number, required: true, min: 0 },
    currentPrice: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['USD', 'EUR', 'GBP', 'JPY', 'INR'], default: 'USD' },
  },
  { timestamps: true }
);

export const Investment = mongoose.model('Investment', investmentSchema);
