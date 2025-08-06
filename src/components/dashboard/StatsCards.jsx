import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, CreditCard } from 'lucide-react';
import { formatCurrencyWithSymbol } from '../../utils/currency';

const StatsCards = ({ stats, currency, transactionsCount }) => {
  const cards = [
    {
      title: 'Total Income',
      value: formatCurrencyWithSymbol(stats.income, currency),
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      change: stats.income > 0 ? '+' : '',
    },
    {
      title: 'Total Expenses',
      value: formatCurrencyWithSymbol(stats.expenses, currency),
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-100 dark:bg-red-900/20',
      change: stats.expenses > 0 ? '-' : '',
    },
    {
      title: 'Net Profit/Loss',
      value: formatCurrencyWithSymbol(Math.abs(stats.profit), currency),
      icon: DollarSign,
      color: stats.profit >= 0 ? 'text-green-600' : 'text-red-600',
      bgColor: stats.profit >= 0 
        ? 'bg-green-100 dark:bg-green-900/20' 
        : 'bg-red-100 dark:bg-red-900/20',
      change: stats.profit >= 0 ? '+' : '-',
    },
    {
      title: 'Transactions',
      value: transactionsCount.toString(),
      icon: CreditCard,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      subtitle: 'This month',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <div key={index} className="card p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {card.title}
                </p>
                <div className="mt-2">
                  <p className={`text-2xl font-bold ${card.color}`}>
                    {card.change && (
                      <span className="text-lg mr-1">{card.change}</span>
                    )}
                    {card.value}
                  </p>
                  {card.subtitle && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {card.subtitle}
                    </p>
                  )}
                </div>
              </div>
              <div className={`p-3 rounded-full ${card.bgColor}`}>
                <Icon className={`h-6 w-6 ${card.color}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
