import { z } from 'zod';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'INR'];

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  currency: z.enum(CURRENCIES).optional().default('USD'),
  phone: z.string().trim().max(30).optional().default(''),
  occupation: z.string().trim().max(80).optional().default(''),
  country: z.string().trim().max(80).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'Reset token is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1, 'Name cannot be empty').max(100).optional(),
  avatar: z.string().trim().max(500).optional(),
  phone: z.string().trim().max(30).optional(),
  bio: z.string().trim().max(500).optional(),
  country: z.string().trim().max(80).optional(),
  occupation: z.string().trim().max(80).optional(),
  currency: z.enum(CURRENCIES).optional(),
  mfaEnabled: z.boolean().optional(),
  plan: z.enum(['Free', 'Go', 'Pro']).optional(),
  familyMembers: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        name: z.string().trim().min(1).max(80),
        avatar: z.string().optional().default(''),
        type: z.enum(['Primary', 'Partner', 'Shared']),
      })
    )
    .optional(),
});

export const assetSchema = z.object({
  name: z.string().trim().min(1, 'Asset name is required').max(120),
  type: z.enum(['Bank', 'Real Estate', 'Gold', 'Vehicle', 'Investments', 'Cash']),
  value: z.coerce.number().min(0, 'Value must be 0 or greater'),
  currency: z.enum(CURRENCIES).default('USD'),
  details: z.string().trim().max(300).optional().default(''),
  profileId: z.string().trim().optional().default('primary'),
});

export const assetUpdateSchema = assetSchema.partial();

export const liabilitySchema = z.object({
  name: z.string().trim().min(1, 'Liability name is required').max(120),
  type: z.enum(['Mortgage', 'Credit Card', 'Auto Loan', 'Student Loan', 'Other']),
  value: z.coerce.number().min(0, 'Value must be 0 or greater'),
  currency: z.enum(CURRENCIES).default('USD'),
  details: z.string().trim().max(300).optional().default(''),
  profileId: z.string().trim().optional().default('primary'),
});

export const liabilityUpdateSchema = liabilitySchema.partial();

export const transactionSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(150),
  category: z.enum([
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
  ]),
  type: z.enum(['income', 'expense']),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  date: z.string().trim().min(1, 'Date is required'),
  currency: z.enum(CURRENCIES).default('USD'),
  description: z.string().trim().max(300).optional().default(''),
  profileId: z.string().trim().optional().default('primary'),
});

export const investmentSchema = z.object({
  symbol: z.string().trim().min(1, 'Symbol is required').max(15),
  name: z.string().trim().min(1, 'Name is required').max(120),
  type: z.enum(['Stock', 'ETF', 'Crypto', 'Mutual Fund', 'Bond']).default('Stock'),
  shares: z.coerce.number().positive('Shares must be positive'),
  buyPrice: z.coerce.number().min(0, 'Buy price must be 0 or greater'),
  currentPrice: z.coerce.number().min(0, 'Current price must be 0 or greater'),
  currency: z.enum(CURRENCIES).default('USD'),
});

export const priceAlertSchema = z.object({
  symbol: z.string().trim().min(1, 'Symbol is required').max(15),
  targetPrice: z.coerce.number().positive('Target price must be greater than 0'),
  condition: z.enum(['above', 'below']),
});

export const budgetSchema = z.object({
  category: z.string().trim().min(1, 'Category is required').max(60),
  limit: z.coerce.number().min(0, 'Budget limit must be 0 or greater'),
  currency: z.enum(CURRENCIES).default('USD'),
});

export const goalSchema = z.object({
  name: z.string().trim().min(1, 'Goal name is required').max(120),
  target: z.coerce.number().positive('Target amount must be greater than 0'),
  deadline: z.string().trim().min(1, 'Deadline is required'),
  linkedAsset: z.string().trim().optional().default(''),
  category: z
    .enum(['Savings', 'Investment', 'Debt Payoff', 'Travel', 'Retirement', 'Other'])
    .default('Savings'),
});

export const goalContributionSchema = z.object({
  amount: z.coerce.number().positive('Contribution amount must be greater than 0'),
  fromAssetId: z.string().trim().min(1, 'Source asset is required'),
});

export const reminderSchema = z.object({
  title: z.string().trim().min(1, 'Reminder title is required').max(120),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  dueDate: z.string().trim().min(1, 'Due date is required'),
  frequency: z.enum(['Weekly', 'Monthly', 'Annual']).default('Monthly'),
});

export const plaidLinkSchema = z.object({
  bankName: z.string().trim().min(1, 'Bank name is required').max(80),
});
