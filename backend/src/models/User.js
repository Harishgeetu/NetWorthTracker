import mongoose from 'mongoose';

const familyMemberSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    avatar: { type: String, default: '' },
    type: { type: String, enum: ['Primary', 'Partner', 'Shared'], default: 'Primary' },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true, default: 'WealthFlow User' },
    avatar: { type: String, default: '' },
    phone: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true },
    country: { type: String, default: '', trim: true },
    occupation: { type: String, default: '', trim: true },
    currency: { type: String, enum: ['USD', 'EUR', 'GBP', 'JPY', 'INR'], default: 'USD' },
    mfaEnabled: { type: Boolean, default: false },
    role: { type: String, enum: ['Standard', 'Admin'], default: 'Standard', index: true },
    plan: { type: String, enum: ['Free', 'Go', 'Pro'], default: 'Free' },
    isDemoAccount: { type: Boolean, default: false },
    familyMembers: {
      type: [familyMemberSchema],
      default: function () {
        return [
          { id: 'primary', name: this.name || 'Primary', avatar: this.avatar || '', type: 'Primary' },
          { id: 'partner', name: 'Partner', avatar: '', type: 'Partner' },
          { id: 'shared', name: 'Shared Dashboard', avatar: '', type: 'Shared' },
        ];
      },
    },
    isCurrentlyLoggedIn: { type: Boolean, default: false, index: true },
    lastLoginAt: { type: Date, default: null },
    lastActiveAt: { type: Date, default: null, index: true },
    lastLogoutAt: { type: Date, default: null },
    totalLogins: { type: Number, default: 0 },
    resetPasswordTokenHash: { type: String, default: null, select: false },
    resetPasswordExpiresAt: { type: Date, default: null, select: false },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model('User', userSchema);
