import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    profileId: { type: String, default: 'primary', index: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Food',
        'Bills',
        'Shopping',
        'Travel',
        'Entertainment',
        'Rent/Mortgage',
        'Salary',
        'Freelance',
        'Dividend',
        'Crypto',
        'Other',
      ],
      required: true,
    },
    type: { type: String, enum: ['income', 'expense'], required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: String, required: true },
    currency: { type: String, enum: ['USD', 'EUR', 'GBP', 'JPY', 'INR'], default: 'USD' },
    description: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model('Transaction', transactionSchema);
