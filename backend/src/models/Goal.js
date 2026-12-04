import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    target: { type: Number, required: true, min: 1 },
    current: { type: Number, default: 0, min: 0 },
    deadline: { type: String, required: true },
    linkedAsset: { type: String, default: '' },
    category: {
      type: String,
      enum: ['Savings', 'Investment', 'Debt Payoff', 'Travel', 'Retirement', 'Other'],
      default: 'Savings',
    },
  },
  { timestamps: true }
);

export const Goal = mongoose.model('Goal', goalSchema);
