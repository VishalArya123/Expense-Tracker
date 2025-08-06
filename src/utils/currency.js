export const CURRENCIES = {
    INR: { symbol: '₹', name: 'Indian Rupee', rate: 1 },
    USD: { symbol: '$', name: 'US Dollar', rate: 0.012 },
    AUD: { symbol: 'A$', name: 'Australian Dollar', rate: 0.018 },
    GBP: { symbol: '£', name: 'British Pound', rate: 0.0095 }
  };
  
  export const formatCurrencyWithSymbol = (amount, currency = 'INR') => {
    const currencyInfo = CURRENCIES[currency];
    return `${currencyInfo.symbol}${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };
  
  export const convertCurrency = (amount, fromCurrency = 'INR', toCurrency = 'INR') => {
    if (fromCurrency === toCurrency) return amount;
    
    const baseAmount = amount / CURRENCIES[fromCurrency].rate;
    return baseAmount * CURRENCIES[toCurrency].rate;
  };
  