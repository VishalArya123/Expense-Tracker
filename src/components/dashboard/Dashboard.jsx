import React from 'react';
import { useApp } from '../../context/AppContext';
import { calculateProfitLoss, getCategoryWiseExpenses } from '../../utils/utils';
import { formatCurrencyWithSymbol } from '../../utils/currency';
import StatsCards from './StatsCards';
import RecentTransactions from './RecentTransactions';
import ExpenseChart from '../charts/ExpenseChart';
import PieChart from '../charts/PieChart';
import ThemeToggle from '../ui/ThemeToggle';

const Dashboard = () => {
  const { transactions, currency } = useApp();

  // Calculate current month's data
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  const currentMonthTransactions = transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    return transactionDate.getMonth() === currentMonth && 
           transactionDate.getFullYear() === currentYear;
  });

  const monthlyStats = calculateProfitLoss(currentMonthTransactions);
  const categoryData = getCategoryWiseExpenses(currentMonthTransactions);

  // Get recent transactions (last 5)
  const recentTransactions = transactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header with Theme Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Overview of your financial activity
          </p>
        </div>
        
        <ThemeToggle showLabel={true} />
      </div>

      {/* Stats Cards */}
      <StatsCards 
        stats={monthlyStats} 
        currency={currency}
        transactionsCount={currentMonthTransactions.length}
      />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Trend Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Monthly Trend
          </h3>
          <ExpenseChart transactions={transactions} currency={currency} />
        </div>

        {/* Category Breakdown */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Expense Categories
          </h3>
          <PieChart data={categoryData} currency={currency} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recent Transactions
        </h3>
        <RecentTransactions transactions={recentTransactions} currency={currency} />
      </div>
    </div>
  );
};

export default Dashboard;
