import { format } from 'date-fns';
import toast from 'react-hot-toast';

// Transaction Management

export const getTransactions = () => {
  try {
    const transactions = localStorage.getItem('transactions');
    return transactions ? JSON.parse(transactions) : [];
  } catch (error) {
    console.error('Error getting transactions:', error);
    return [];
  }
};

export const addTransaction = (transaction) => {
  try {
    const transactions = getTransactions();
    const newTransaction = {
      id: generateId(),
      ...transaction,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedTransactions = [...transactions, newTransaction];
    localStorage.setItem('transactions', JSON.stringify(updatedTransactions));

    checkSpendingLimits(newTransaction); 
    updateGoalProgress();  

    toast.success('Transaction added successfully!');
    return newTransaction;
  } catch (error) {
    toast.error('Failed to add transaction');
    throw error;
  }
};

export const updateTransaction = (id, updates) => {
  try {
    const transactions = getTransactions();
    const oldTransaction = transactions.find(t => t.id === id);

    const updatedTransactions = transactions.map(transaction =>
      transaction.id === id
        ? { ...transaction, ...updates, updatedAt: new Date().toISOString() }
        : transaction
    );

    localStorage.setItem('transactions', JSON.stringify(updatedTransactions));

    const updatedTransaction = updatedTransactions.find(t => t.id === id);

    if (updatedTransaction.type === 'expense' && 
        (!oldTransaction || updatedTransaction.amount > oldTransaction.amount)) {
      checkSpendingLimits(updatedTransaction);
    }

    updateGoalProgress(); // Auto-update goals
    toast.success('Transaction updated successfully!');
    return updatedTransaction;
  } catch (error) {
    toast.error('Failed to update transaction');
    throw error;
  }
};

export const deleteTransaction = (id) => {
  try {
    const transactions = getTransactions();
    const updatedTransactions = transactions.filter(transaction => transaction.id !== id);
    localStorage.setItem('transactions', JSON.stringify(updatedTransactions));

    updateGoalProgress();

    toast.success('Transaction deleted successfully!');
  } catch (error) {
    toast.error('Failed to delete transaction');
    throw error;
  }
};

export const getTransactionsByDateRange = (startDate, endDate) => {
  const transactions = getTransactions();
  return transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    return transactionDate >= startDate && transactionDate <= endDate;
  });
};

// Financial Calculations

export const calculateProfitLoss = (transactions) => {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expenses,
    profit: income - expenses,
    profitPercentage: income > 0 ? ((income - expenses) / income) * 100 : 0
  };
};

export const getCategoryWiseExpenses = (transactions) => {
  const expenses = transactions.filter(t => t.type === 'expense');
  const categoryMap = {};

  expenses.forEach(transaction => {
    const category = transaction.category || 'Other';
    categoryMap[category] = (categoryMap[category] || 0) + transaction.amount;
  });

  return Object.entries(categoryMap).map(([category, amount]) => ({
    category,
    amount,
    percentage: (amount / expenses.reduce((sum, t) => sum + t.amount, 0)) * 100
  }));
};

// Goal Management

export const addGoal = (goal) => {
  try {
    const goals = getGoals();
    const newGoal = {
      id: generateId(),
      ...goal,
      createdAt: new Date().toISOString(),
      progress: 0,
      currentAmount: 0,
    };

    const updatedGoals = [...goals, newGoal];
    localStorage.setItem('goals', JSON.stringify(updatedGoals));

    updateGoalProgress(newGoal.id);

    toast.success('Goal created successfully!');
    return newGoal;
  } catch (error) {
    toast.error('Failed to create goal');
    throw error;
  }
};

export const getGoals = () => {
  try {
    const goals = localStorage.getItem('goals');
    return goals ? JSON.parse(goals) : [];
  } catch (error) {
    console.error('Error getting goals:', error);
    return [];
  }
};

export const updateGoalProgress = (goalId = null) => {
  try {
    const goals = getGoals();
    const transactions = getTransactions();

    if (goals.length === 0) return [];

    const updatedGoals = goals.map(goal => {
      if (goalId && goal.id !== goalId) return goal;

      const goalStartDate = new Date(goal.startDate);
      const goalEndDate = new Date(goal.endDate);

      const goalTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.date);
        return transactionDate >= goalStartDate && transactionDate <= goalEndDate;
      });

      let progress = 0;
      let currentAmount = 0;

      if (goal.type === 'savings') {
        const stats = calculateProfitLoss(goalTransactions);
        currentAmount = Math.max(0, stats.profit);
        progress = goal.targetAmount > 0 ? (currentAmount / goal.targetAmount) * 100 : 0;
      } else if (goal.type === 'expense_limit') {
        currentAmount = goalTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
        progress = goal.targetAmount > 0 ? (currentAmount / goal.targetAmount) * 100 : 0;
      }

      return {
        ...goal,
        progress: Math.max(0, Math.min(150, progress)),
        currentAmount,
        lastUpdated: new Date().toISOString()
      };
    });

    localStorage.setItem('goals', JSON.stringify(updatedGoals));
    return updatedGoals;
  } catch (error) {
    console.error('Error updating goal progress:', error);
    return getGoals();
  }
};

// Spending Limit Check

export const checkSpendingLimits = (newTransaction) => {
  try {
    const goals = getGoals();
    const transactions = getTransactions();

    if (newTransaction.type !== 'expense') return;

    const transactionDate = new Date(newTransaction.date);

    const activeExpenseGoals = goals.filter(goal => {
      const goalStart = new Date(goal.startDate);
      const goalEnd = new Date(goal.endDate);

      return goal.type === 'expense_limit' &&
             transactionDate >= goalStart &&
             transactionDate <= goalEnd &&
             goal.progress < 150;
    });

    activeExpenseGoals.forEach(goal => {
      const goalStartDate = new Date(goal.startDate);
      const goalEndDate = new Date(goal.endDate);

      const goalExpenses = [...transactions, newTransaction].filter(transaction => {
        const tDate = new Date(transaction.date);
        return transaction.type === 'expense' &&
               tDate >= goalStartDate &&
               tDate <= goalEndDate;
      });

      const totalSpent = goalExpenses.reduce((sum, t) => sum + t.amount, 0);
      const spentPercentage = (totalSpent / goal.targetAmount) * 100;
      const remainingLimit = goal.targetAmount - totalSpent;

      if (spentPercentage >= 100) {
        toast.error(
          `🚨 Spending Limit Exceeded!\n"${goal.title}": You've spent ${formatCurrencyWithSymbol(totalSpent)} / ${formatCurrencyWithSymbol(goal.targetAmount)} (${spentPercentage.toFixed(1)}%)`,
          {
            duration: 6000,
            style: { background: '#ef4444', color: 'white', fontWeight: 'bold' }
          }
        );
      } else if (spentPercentage >= 90) {
        toast.error(
          `⚠️ Almost at Limit!\n"${goal.title}": Only ${formatCurrencyWithSymbol(remainingLimit)} left (${(100 - spentPercentage).toFixed(1)}%)`,
          {
            duration: 5000,
            style: { background: '#f59e0b', color: 'white' }
          }
        );
      } else if (spentPercentage >= 75) {
        toast.error(
          `⚡ Spending Alert!\n"${goal.title}": ${formatCurrencyWithSymbol(remainingLimit)} remaining (${spentPercentage.toFixed(1)}% used)`,
          {
            duration: 4000,
            style: { background: '#f97316', color: 'white' }
          }
        );
      }
    });

  } catch (error) {
    console.error('Error checking spending limits:', error);
  }
};

// Utilities

export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatCurrency = (amount, currency = 'INR') => {
  const currencySymbols = {
    INR: '₹',
    USD: '$',
    AUD: 'A$',
    GBP: '£'
  };

  return `${currencySymbols[currency] || '₹'}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

export const formatCurrencyWithSymbol = (amount, currency = 'INR') => {
  return formatCurrency(amount, currency);
};

export const validateTransaction = (transaction) => {
  const errors = {};

  if (!transaction.amount || transaction.amount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }

  if (!transaction.description || transaction.description.trim().length === 0) {
    errors.description = 'Description is required';
  }

  if (!transaction.category) {
    errors.category = 'Category is required';
  }

  if (!transaction.date) {
    errors.date = 'Date is required';
  }

  if (!transaction.type || !['income', 'expense'].includes(transaction.type)) {
    errors.type = 'Transaction type is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
