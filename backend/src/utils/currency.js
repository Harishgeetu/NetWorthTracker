export const CURRENCIES = {
  USD: { symbol: '$', name: 'US Dollar', rate: 1.0 },
  EUR: { symbol: '€', name: 'Euro', rate: 0.92 },
  GBP: { symbol: '£', name: 'British Pound', rate: 0.78 },
  JPY: { symbol: '¥', name: 'Japanese Yen', rate: 156.2 },
  INR: { symbol: '₹', name: 'Indian Rupee', rate: 83.3 },
};

export const convertCurrency = (amount, from = 'USD', to = 'USD') => {
  if (!amount || Number.isNaN(Number(amount))) return 0;
  if (from === to) return Number(amount);
  const fromRate = CURRENCIES[from]?.rate || 1.0;
  const toRate = CURRENCIES[to]?.rate || 1.0;
  const usdAmount = Number(amount) / fromRate;
  return usdAmount * toRate;
};
