import mongoose from 'mongoose';

const loginSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    sessionId: { type: String, required: true, unique: true, index: true },
    authType: {
      type: String,
      enum: ['user_login', 'admin_login', 'registration'],
      default: 'user_login',
    },
    loginAt: { type: Date, required: true, default: Date.now, index: true },
    lastActiveAt: { type: Date, required: true, default: Date.now, index: true },
    logoutAt: { type: Date, default: null },
    durationSeconds: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    status: {
      type: String,
      enum: ['active', 'logged_out', 'expired'],
      default: 'active',
      index: true,
    },
    ipAddress: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  {
    timestamps: true,
  }
);

export const LoginSession = mongoose.model('LoginSession', loginSessionSchema);
