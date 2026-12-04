import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: String, required: true },
    frequency: { type: String, enum: ['Weekly', 'Monthly', 'Annual'], default: 'Monthly' },
    paid: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Reminder = mongoose.model('Reminder', reminderSchema);
