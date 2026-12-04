import { Router } from 'express';
import {
  getDashboardData,
  getAssets,
  createAsset,
  updateAsset,
  deleteAsset,
  getLiabilities,
  createLiability,
  updateLiability,
  deleteLiability,
  getTransactions,
  createTransaction,
  deleteTransaction,
  getInvestments,
  createInvestment,
  deleteInvestment,
  createPriceAlert,
  deletePriceAlert,
  upsertBudget,
  createGoal,
  contributeToGoal,
  deleteGoal,
  createReminder,
  toggleReminderPaid,
  deleteReminder,
  linkPlaidBank,
  restoreUserData,
} from '../controllers/financeController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  assetSchema,
  assetUpdateSchema,
  liabilitySchema,
  liabilityUpdateSchema,
  transactionSchema,
  investmentSchema,
  priceAlertSchema,
  budgetSchema,
  goalSchema,
  goalContributionSchema,
  reminderSchema,
  plaidLinkSchema,
} from '../utils/validationSchemas.js';

const router = Router();

router.use(authenticate);

// Aggregated user data
router.get('/data/dashboard', getDashboardData);
router.post('/data/plaid-link', validateBody(plaidLinkSchema), linkPlaidBank);
router.post('/data/restore', restoreUserData);

// Assets
router.get('/assets', getAssets);
router.post('/assets', validateBody(assetSchema), createAsset);
router.put('/assets/:id', validateBody(assetUpdateSchema), updateAsset);
router.delete('/assets/:id', deleteAsset);

// Liabilities
router.get('/liabilities', getLiabilities);
router.post('/liabilities', validateBody(liabilitySchema), createLiability);
router.put('/liabilities/:id', validateBody(liabilityUpdateSchema), updateLiability);
router.delete('/liabilities/:id', deleteLiability);

// Transactions
router.get('/transactions', getTransactions);
router.post('/transactions', validateBody(transactionSchema), createTransaction);
router.delete('/transactions/:id', deleteTransaction);

// Investments & Price Alerts
router.get('/investments', getInvestments);
router.post('/investments', validateBody(investmentSchema), createInvestment);
router.delete('/investments/:id', deleteInvestment);
router.post('/investments/price-alerts', validateBody(priceAlertSchema), createPriceAlert);
router.delete('/investments/price-alerts/:id', deletePriceAlert);

// Budgets
router.put('/budgets', validateBody(budgetSchema), upsertBudget);

// Goals
router.post('/goals', validateBody(goalSchema), createGoal);
router.post('/goals/:id/contribute', validateBody(goalContributionSchema), contributeToGoal);
router.delete('/goals/:id', deleteGoal);

// Reminders
router.post('/reminders', validateBody(reminderSchema), createReminder);
router.patch('/reminders/:id/toggle', toggleReminderPaid);
router.delete('/reminders/:id', deleteReminder);

export default router;
