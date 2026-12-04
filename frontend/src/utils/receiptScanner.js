// Mock OCR Receipt Scanning Engine
const MOCK_RECEIPTS = [
  {
    title: 'Starbucks Coffee Receipt',
    amount: 18.50,
    category: 'Food',
    description: 'Starbucks Store #4820 - Flat white & Croissant',
    store: 'Starbucks Coffee'
  },
  {
    title: 'Chevron Fuel Receipt',
    amount: 54.20,
    category: 'Travel',
    description: 'Chevron Station #2 - Regular fuel fill-up',
    store: 'Chevron Fuel'
  },
  {
    title: 'BestBuy Electronics Receipt',
    amount: 149.99,
    category: 'Shopping',
    description: 'BestBuy Inc. - Smart Wifi Home Charger Hub',
    store: 'BestBuy Electronics'
  },
  {
    title: 'Trader Joe\'s Grocery Bill',
    amount: 87.40,
    category: 'Food',
    description: 'Trader Joe\'s Store 0291 - Weekly fresh veggies & dairy',
    store: 'Trader Joe\'s Market'
  }
];

/**
 * Simulates OCR receipt analysis with a latency delay
 * @returns {Promise<Object>} Simulated OCR extracted data
 */
export const scanReceiptMock = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Pick a random receipt template
      const index = Math.floor(Math.random() * MOCK_RECEIPTS.length);
      const receipt = MOCK_RECEIPTS[index];
      
      // Return details with current date
      const today = new Date().toISOString().split('T')[0];
      
      resolve({
        success: true,
        extractedData: {
          title: receipt.store,
          amount: receipt.amount,
          category: receipt.category,
          date: today,
          description: receipt.description,
        }
      });
    }, 2000); // 2 second delay to simulate scanning
  });
};
