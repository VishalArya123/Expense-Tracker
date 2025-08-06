import { format } from 'date-fns';
import { calculateProfitLoss, getCategoryWiseExpenses } from './utils';
import { formatCurrencyWithSymbol } from './currency';
import { getCategoryName } from '../constants/categories';

// Generate CSV content
export const generateCSV = (transactions, currency) => {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Currency'];
  
  const rows = transactions.map(transaction => [
    format(new Date(transaction.date), 'yyyy-MM-dd'),
    transaction.description,
    getCategoryName(transaction.category),
    transaction.type,
    transaction.amount,
    currency
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(field => `"${field}"`).join(','))
    .join('\n');

  return csvContent;
};

// Generate detailed report data
export const generateReportData = (transactions, currency, period = 'monthly') => {
  const stats = calculateProfitLoss(transactions);
  const categoryData = getCategoryWiseExpenses(transactions);
  
  return {
    summary: {
      period,
      totalTransactions: transactions.length,
      totalIncome: formatCurrencyWithSymbol(stats.income, currency),
      totalExpenses: formatCurrencyWithSymbol(stats.expenses, currency),
      netProfit: formatCurrencyWithSymbol(stats.profit, currency),
      profitMargin: stats.profitPercentage.toFixed(2) + '%'
    },
    transactions: transactions.map(t => ({
      ...t,
      formattedAmount: formatCurrencyWithSymbol(t.amount, currency),
      categoryName: getCategoryName(t.category),
      formattedDate: format(new Date(t.date), 'MMM dd, yyyy')
    })),
    categoryBreakdown: categoryData.map(cat => ({
      ...cat,
      formattedAmount: formatCurrencyWithSymbol(cat.amount, currency),
      percentage: cat.percentage.toFixed(1) + '%'
    }))
  };
};

// Download CSV file
export const downloadCSV = (csvContent, filename = 'transactions') => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${format(new Date(), 'yyyy-MM-dd')}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Generate PDF report content (simplified)
export const generatePDFContent = (reportData) => {
  return `
    FINANCIAL REPORT
    Generated on: ${format(new Date(), 'MMMM dd, yyyy')}
    
    SUMMARY (${reportData.summary.period})
    ================================
    Total Transactions: ${reportData.summary.totalTransactions}
    Total Income: ${reportData.summary.totalIncome}
    Total Expenses: ${reportData.summary.totalExpenses}
    Net Profit/Loss: ${reportData.summary.netProfit}
    Profit Margin: ${reportData.summary.profitMargin}
    
    CATEGORY BREAKDOWN
    ==================
    ${reportData.categoryBreakdown.map(cat => 
      `${cat.category}: ${cat.formattedAmount} (${cat.percentage})`
    ).join('\n')}
    
    TRANSACTIONS
    ============
    ${reportData.transactions.map(t => 
      `${t.formattedDate} | ${t.description} | ${t.categoryName} | ${t.type.toUpperCase()} | ${t.formattedAmount}`
    ).join('\n')}
  `;
};
