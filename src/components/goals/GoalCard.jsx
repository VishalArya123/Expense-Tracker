import React from 'react';
import { Calendar, TrendingUp, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { formatCurrencyWithSymbol } from '../../utils/currency';
import { format, differenceInDays } from 'date-fns';

const GoalCard = ({ goal, currency }) => {
  const daysLeft = differenceInDays(new Date(goal.endDate), new Date());
  const isOverdue = daysLeft < 0;
  const isNearDeadline = daysLeft <= 7 && daysLeft >= 0;
  const isCompleted = goal.progress >= 100;
  const isOverAchieved = goal.progress > 100;
  
  // Special handling for expense limits
  const isExpenseLimit = goal.type === 'expense_limit';
  const isNearLimit = isExpenseLimit && goal.progress >= 75;
  const isOverLimit = isExpenseLimit && goal.progress >= 100;

  const getProgressColor = () => {
    if (isExpenseLimit) {
      if (isOverLimit) return 'bg-red-500';
      if (isNearLimit) return 'bg-yellow-500';
      return 'bg-green-500';
    } else {
      if (isCompleted) return 'bg-green-500';
      if (goal.progress >= 75) return 'bg-blue-500';
      if (goal.progress >= 50) return 'bg-yellow-500';
      if (goal.progress >= 25) return 'bg-orange-500';
      return 'bg-red-500';
    }
  };

  const getStatusIcon = () => {
    if (isExpenseLimit) {
      if (isOverLimit) return <AlertCircle className="h-5 w-5 text-red-500" />;
      if (isNearLimit) return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    } else {
      if (isCompleted) return <CheckCircle className="h-5 w-5 text-green-500" />;
      if (isOverdue) return <AlertTriangle className="h-5 w-5 text-red-500" />;
      if (isNearDeadline) return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      return <TrendingUp className="h-5 w-5 text-blue-500" />;
    }
  };

  const getStatusText = () => {
    if (isExpenseLimit) {
      if (isOverLimit) return `Over limit by ${formatCurrencyWithSymbol(goal.currentAmount - goal.targetAmount, currency)}`;
      if (isNearLimit) return `${formatCurrencyWithSymbol(goal.targetAmount - goal.currentAmount, currency)} remaining`;
      return 'Within budget';
    } else {
      if (isCompleted) return 'Goal achieved!';
      if (isOverdue) return `Overdue by ${Math.abs(daysLeft)} days`;
      if (daysLeft === 0) return 'Due today';
      if (daysLeft === 1) return '1 day left';
      return `${daysLeft} days left`;
    }
  };

  const remainingAmount = Math.max(0, goal.targetAmount - (goal.currentAmount || 0));

  return (
    <div className={`card p-6 hover:shadow-lg transition-all ${
      isCompleted && !isExpenseLimit ? 'ring-2 ring-green-500' : 
      isOverLimit ? 'ring-2 ring-red-500' :
      isNearLimit ? 'ring-2 ring-yellow-500' : ''
    }`}>
      {/* Goal Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {goal.title}
            </h3>
            {isOverLimit && (
              <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full animate-pulse">
                Over Limit!
              </span>
            )}
            {isNearLimit && !isOverLimit && (
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                Near Limit
              </span>
            )}
            {isOverAchieved && !isExpenseLimit && (
              <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                Over-achieved!
              </span>
            )}
          </div>
          {goal.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {goal.description}
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-2 ml-4">
          {getStatusIcon()}
          <span className="text-2xl">
            {goal.type === 'savings' ? '💰' : '🎯'}
          </span>
        </div>
      </div>

      {/* Progress Section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {isExpenseLimit ? 'Spending Progress' : 'Progress'}
          </span>
          <span className={`text-sm font-medium ${
            isOverLimit ? 'text-red-600' :
            isCompleted && !isExpenseLimit ? 'text-green-600' : 
            'text-gray-900 dark:text-white'
          }`}>
            {goal.progress.toFixed(1)}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${getProgressColor()}`}
            style={{ width: `${Math.min(goal.progress, 100)}%` }}
          />
          {/* Over-limit indicator for expense goals */}
          {goal.progress > 100 && (
            <div
              className={`h-3 ${isExpenseLimit ? 'bg-red-600' : 'bg-purple-500'} opacity-70 rounded-r-full -mt-3`}
              style={{ 
                width: `${Math.min(goal.progress - 100, 50)}%`,
                marginLeft: '100%'
              }}
            />
          )}
        </div>
      </div>

      {/* Amount Info */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            {goal.type === 'savings' ? 'Saved' : 'Spent'}
          </p>
          <p className={`text-lg font-semibold ${
            isOverLimit ? 'text-red-600' : 'text-gray-900 dark:text-white'
          }`}>
            {formatCurrencyWithSymbol(goal.currentAmount || 0, currency)}
          </p>
        </div>
        
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            {goal.type === 'savings' ? 'Target' : 'Limit'}
          </p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {formatCurrencyWithSymbol(goal.targetAmount, currency)}
          </p>
        </div>
      </div>

      {/* Spending Alert for Expense Limits */}
      {isExpenseLimit && isNearLimit && (
        <div className={`mb-4 p-3 rounded-lg ${
          isOverLimit ? 'bg-red-50 dark:bg-red-900/20' : 'bg-yellow-50 dark:bg-yellow-900/20'
        }`}>
          <p className={`text-sm ${
            isOverLimit ? 'text-red-700 dark:text-red-400' : 'text-yellow-700 dark:text-yellow-400'
          }`}>
            {isOverLimit ? (
              <>
                <span className="font-medium">⚠️ Budget Exceeded!</span>
                <br />You've spent {formatCurrencyWithSymbol(goal.currentAmount - goal.targetAmount, currency)} over your limit.
              </>
            ) : (
              <>
                <span className="font-medium">⚡ Approaching Limit!</span>
                <br />Only {formatCurrencyWithSymbol(goal.targetAmount - goal.currentAmount, currency)} left in your budget.
              </>
            )}
          </p>
        </div>
      )}

      {/* Remaining Amount for Savings Goals */}
      {!isCompleted && goal.type === 'savings' && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-700 dark:text-blue-400">
            <span className="font-medium">
              {formatCurrencyWithSymbol(remainingAmount, currency)}
            </span>
            {' '}more needed to reach your goal
          </p>
        </div>
      )}

      {/* Timeline */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="text-gray-600 dark:text-gray-400">
              {format(new Date(goal.startDate), 'MMM dd')} - {format(new Date(goal.endDate), 'MMM dd, yyyy')}
            </span>
          </div>
          
          <span className={`font-medium ${
            isOverLimit ? 'text-red-500' :
            isCompleted && !isExpenseLimit ? 'text-green-500' :
            isOverdue ? 'text-red-500' : 
            isNearDeadline ? 'text-yellow-500' : 
            'text-gray-600 dark:text-gray-400'
          }`}>
            {getStatusText()}
          </span>
        </div>
      </div>

      {/* Achievement/Alert Badge */}
      {(isCompleted && !isExpenseLimit) && (
        <div className="mt-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 text-center">
          <span className="text-green-700 dark:text-green-400 font-medium text-sm">
            🎉 {isOverAchieved ? 'Goal Exceeded!' : 'Goal Achieved!'}
          </span>
        </div>
      )}

      {/* Progress Update Indicator */}
      {goal.lastUpdated && (
        <div className="mt-2 text-xs text-gray-400 text-center">
          Last updated: {format(new Date(goal.lastUpdated), 'MMM dd, HH:mm')}
        </div>
      )}
    </div>
  );
};

export default GoalCard;
