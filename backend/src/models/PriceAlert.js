import mongoose from 'mongoose';

const priceAlertSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    symbol: { type: String, required: true, uppercase: true, trim: true },
    targetPrice: { type: Number, required: true, min: 0 },
    condition: { type: String, enum: ['above', 'below'], required: true },
    triggered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const PriceAlert = mongoose.model('PriceAlert', priceAlertSchema);
