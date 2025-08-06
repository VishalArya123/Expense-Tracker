import React, { useState } from 'react';
import { Save, Download, Upload, Trash2, Moon, Sun, DollarSign, Palette } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURRENCIES } from '../utils/currency';
import { getTransactions, getGoals } from '../utils/utils';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import toast from 'react-hot-toast';

const Settings = () => {
  const { currency, theme, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('general');

  const handleCurrencyChange = (newCurrency) => {
    dispatch({ type: 'SET_CURRENCY', payload: newCurrency });
    toast.success(`Currency changed to ${CURRENCIES[newCurrency].name}`);
  };

  const handleThemeToggle = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    dispatch({ type: 'SET_THEME', payload: newTheme });
    toast.success(`Switched to ${newTheme} mode`);
  };

  const handleExportData = () => {
    const transactions = getTransactions();
    const goals = getGoals();
    const data = {
      transactions,
      goals,
      settings: { currency, theme },
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fintrackr-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully!');
  };

  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (data.transactions) {
          localStorage.setItem('transactions', JSON.stringify(data.transactions));
          dispatch({ type: 'SET_TRANSACTIONS', payload: data.transactions });
        }
        
        if (data.goals) {
          localStorage.setItem('goals', JSON.stringify(data.goals));
          dispatch({ type: 'SET_GOALS', payload: data.goals });
        }
        
        if (data.settings) {
          if (data.settings.currency) {
            dispatch({ type: 'SET_CURRENCY', payload: data.settings.currency });
          }
          if (data.settings.theme) {
            dispatch({ type: 'SET_THEME', payload: data.settings.theme });
          }
        }
        
        toast.success('Data imported successfully!');
      } catch (error) {
        toast.error('Error importing data. Please check the file format.');
      }
    };
    
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('transactions');
      localStorage.removeItem('goals');
      dispatch({ type: 'SET_TRANSACTIONS', payload: [] });
      dispatch({ type: 'SET_GOALS', payload: [] });
      toast.success('All data cleared successfully!');
    }
  };

  const tabs = [
    { id: 'general', name: 'General', icon: Palette },
    { id: 'data', name: 'Data Management', icon: Download },
    { id: 'appearance', name: 'Appearance', icon: theme === 'light' ? Sun : Moon },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Manage your preferences and application settings
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                <DollarSign className="inline h-5 w-5 mr-2" />
                Currency Settings
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(CURRENCIES).map(([code, currencyInfo]) => (
                  <button
                    key={code}
                    onClick={() => handleCurrencyChange(code)}
                    className={`p-4 border-2 rounded-lg transition-colors ${
                      currency === code
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">{currencyInfo.symbol}</div>
                      <div className="font-medium text-sm">{currencyInfo.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{code}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Appearance Settings */}
        {activeTab === 'appearance' && (
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Theme Settings
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => dispatch({ type: 'SET_THEME', payload: 'light' })}
                  className={`p-6 border-2 rounded-lg transition-colors ${
                    theme === 'light'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="text-center">
                    <Sun className="h-8 w-8 mx-auto mb-3 text-yellow-500" />
                    <div className="font-medium">Light Mode</div>
                    <div className="text-sm text-gray-500 mt-1">
                      Clean and bright interface
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => dispatch({ type: 'SET_THEME', payload: 'dark' })}
                  className={`p-6 border-2 rounded-lg transition-colors ${
                    theme === 'dark'
                      ? 'border-blue-500 bg-gray-800 text-white'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="text-center">
                    <Moon className="h-8 w-8 mx-auto mb-3 text-blue-400" />
                    <div className="font-medium">Dark Mode</div>
                    <div className="text-sm text-gray-500 mt-1">
                      Easy on the eyes
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Data Management */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            {/* Export Data */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                <Download className="inline h-5 w-5 mr-2" />
                Export Data
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Download all your transactions, goals, and settings as a backup file.
              </p>
              <Button onClick={handleExportData}>
                <Download className="h-4 w-4 mr-2" />
                Export All Data
              </Button>
            </div>

            {/* Import Data */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                <Upload className="inline h-5 w-5 mr-2" />
                Import Data
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Restore your data from a previously exported backup file.
              </p>
              <div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  id="import-file"
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => document.getElementById('import-file').click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import Data
                </Button>
              </div>
            </div>

            {/* Clear Data */}
            <div className="card p-6 border-red-200 dark:border-red-800">
              <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-4">
                <Trash2 className="inline h-5 w-5 mr-2" />
                Danger Zone
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Permanently delete all your transactions, goals, and settings. This action cannot be undone.
              </p>
              <Button variant="danger" onClick={handleClearData}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All Data
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
