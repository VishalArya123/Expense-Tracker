import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { getTransactions, getGoals, updateGoalProgress } from '../utils/utils';

const AppContext = createContext();

const initialState = {
  transactions: [],
  goals: [],
  currency: 'INR',
  theme: 'light',
  loading: false,
  filters: {
    dateRange: 'all',
    category: 'all',
    type: 'all'
  }
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload };
    
    case 'ADD_TRANSACTION':
      return { 
        ...state, 
        transactions: [...state.transactions, action.payload] 
      };
    
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t =>
          t.id === action.payload.id ? action.payload : t
        )
      };
    
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(t => t.id !== action.payload)
      };
    
    case 'SET_GOALS':
      return { ...state, goals: action.payload };
    
    case 'ADD_GOAL':
      return { ...state, goals: [...state.goals, action.payload] };
    
    case 'SET_CURRENCY':
      localStorage.setItem('currency', action.payload);
      return { ...state, currency: action.payload };
    
    case 'SET_THEME':
      localStorage.setItem('theme', action.payload);
      // Apply theme to document root immediately
      if (action.payload === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return { ...state, theme: action.payload };
    
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    // Load initial data
    const transactions = getTransactions();
    const goals = getGoals();
    const currency = localStorage.getItem('currency') || 'INR';
    const theme = localStorage.getItem('theme') || 'light';
    
    // Apply theme immediately on load
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    dispatch({ type: 'SET_TRANSACTIONS', payload: transactions });
    dispatch({ type: 'SET_GOALS', payload: goals });
    dispatch({ type: 'SET_CURRENCY', payload: currency });
    dispatch({ type: 'SET_THEME', payload: theme });
    
    // Update goal progress
    goals.forEach(goal => {
      updateGoalProgress(goal.id);
    });
  }, []);

  const value = {
    ...state,
    dispatch
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
