import React from 'react';
import { ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
import { formatCurrencyWithSymbol } from '../../utils/currency';
import { getCategoryIcon } from '../../constants/categories';
import { format } from 'date-fns';

const RecentTransactions = ({ transactions, currency }) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No recent transactions</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {transactions.map((transaction) => (
        <div 
          key={transaction.id} 
          className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
        >
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                transaction.type === 'income' 
                  ? 'bg-green-100 dark:bg-green-900/20' 
                  : 'bg-red-100 dark:bg-red-900/20'
              }`}>
                {getCategoryIcon(transaction.category)}
              </div>
            </div>
            
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {transaction.description}
              </p>
              <div className="flex items-center space-x-2 mt-1">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {format(new Date(transaction.date), 'MMM dd, yyyy')}
                </p>
                <span className="text-xs text-gray-400">•</span>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {transaction.category}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="text-right">
              <p className={`text-sm font-semibold ${
                transaction.type === 'income' 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-red-600 dark:text-red-400'
              }`}>
                {transaction.type === 'income' ? '+' : '-'}
                {formatCurrencyWithSymbol(transaction.amount, currency)}
              </p>
            </div>
            
            {transaction.type === 'income' ? (
              <ArrowUpRight className="h-4 w-4 text-green-600 dark:text-green-400" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-red-600 dark:text-red-400" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentTransactions;
