// Supported Currencies and their properties
export const CURRENCIES = {
  USD: { symbol: '$', name: 'US Dollar', rate: 1.0 },
  EUR: { symbol: '€', name: 'Euro', rate: 0.92 },
  GBP: { symbol: '£', name: 'British Pound', rate: 0.78 },
  JPY: { symbol: '¥', name: 'Japanese Yen', rate: 156.2 },
  INR: { symbol: '₹', name: 'Indian Rupee', rate: 83.3 },
};

/**
 * Convert value from one currency to another
 * @param {number} amount - Amount in source currency
 * @param {string} from - Source currency code
 * @param {string} to - Target currency code
 * @returns {number} Converted amount
 */
export const convertCurrency = (amount, from, to) => {
  if (!amount || isNaN(amount)) return 0;
  if (from === to) return amount;
  
  // Convert from source currency to USD (base)
  const usdAmount = amount / CURRENCIES[from].rate;
  // Convert from USD to target currency
  return usdAmount * CURRENCIES[to].rate;
};

/**
 * Format currency value with the appropriate locale and symbol
 * @param {number} amount - Amount to format
 * @param {string} currencyCode - Currency code (e.g. USD)
 * @returns {string} Formatted string
 */
export const formatCurrency = (amount, currencyCode = 'USD') => {
  const currency = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const absAmount = Math.abs(amount);
  
  let formatted = '';
  if (currencyCode === 'USD') {
    formatted = `$${absAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  } else if (currencyCode === 'EUR') {
    formatted = `€${absAmount.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  } else if (currencyCode === 'GBP') {
    formatted = `£${absAmount.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  } else if (currencyCode === 'JPY') {
    formatted = `¥${absAmount.toLocaleString('ja-JP', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  } else if (currencyCode === 'INR') {
    formatted = `₹${absAmount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  } else {
    formatted = `${currency.symbol}${absAmount.toFixed(2)}`;
  }
  
  return amount < 0 ? `-${formatted}` : formatted;
};
