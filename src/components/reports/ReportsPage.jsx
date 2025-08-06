import React, { useState, useMemo } from 'react';
import { Download, FileText, BarChart3, PieChart as ChartIcon, Calendar, Filter } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateProfitLoss, getCategoryWiseExpenses } from '../../utils/utils';
import { generateCSV, downloadCSV, generateReportData, generatePDFContent } from '../../utils/exportUtils';
import { formatCurrencyWithSymbol } from '../../utils/currency';
import ExpenseChart from '../charts/ExpenseChart';
import CustomPieChart from '../charts/PieChart';
import Button from '../ui/Button';
import { format, subMonths, startOfMonth, endOfMonth, subDays, startOfYear, endOfYear } from 'date-fns';

const ReportsPage = () => {
  const { transactions, currency } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [reportType, setReportType] = useState('summary');

  // Filter transactions based on selected period
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let startDate, endDate;

    try {
      switch (selectedPeriod) {
        case 'thisMonth':
          startDate = startOfMonth(now);
          endDate = endOfMonth(now);
          break;
        case 'lastMonth':
          startDate = startOfMonth(subMonths(now, 1));
          endDate = endOfMonth(subMonths(now, 1));
          break;
        case 'last3Months':
          startDate = startOfMonth(subMonths(now, 2));
          endDate = endOfMonth(now);
          break;
        case 'thisYear':
          startDate = startOfYear(now);
          endDate = endOfYear(now);
          break;
        case 'last30Days':
          startDate = subDays(now, 30);
          endDate = now;
          break;
        default:
          return transactions;
      }

      return transactions.filter(transaction => {
        const transactionDate = new Date(transaction.date);
        return transactionDate >= startDate && transactionDate <= endDate;
      });
    } catch (error) {
      console.error('Error filtering transactions:', error);
      return transactions;
    }
  }, [transactions, selectedPeriod]);

  const reportData = useMemo(() => {
    try {
      const stats = calculateProfitLoss(filteredTransactions);
      const categoryData = getCategoryWiseExpenses(filteredTransactions);
      
      return {
        summary: {
          period: selectedPeriod,
          totalTransactions: filteredTransactions.length,
          totalIncome: formatCurrencyWithSymbol(stats.income, currency),
          totalExpenses: formatCurrencyWithSymbol(stats.expenses, currency),
          netProfit: formatCurrencyWithSymbol(stats.profit, currency),
          profitMargin: stats.profitPercentage.toFixed(2) + '%'
        },
        transactions: filteredTransactions,
        categoryBreakdown: categoryData
      };
    } catch (error) {
      console.error('Error generating report data:', error);
      return {
        summary: {
          period: selectedPeriod,
          totalTransactions: 0,
          totalIncome: formatCurrencyWithSymbol(0, currency),
          totalExpenses: formatCurrencyWithSymbol(0, currency),
          netProfit: formatCurrencyWithSymbol(0, currency),
          profitMargin: '0%'
        },
        transactions: [],
        categoryBreakdown: []
      };
    }
  }, [filteredTransactions, currency, selectedPeriod]);

  const handleDownloadCSV = () => {
    try {
      const csvContent = generateCSV(filteredTransactions, currency);
      downloadCSV(csvContent, `financial-report-${selectedPeriod}`);
    } catch (error) {
      console.error('Error downloading CSV:', error);
    }
  };

  const handleDownloadPDF = () => {
    try {
      const pdfContent = generatePDFContent(reportData);
      const blob = new Blob([pdfContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      
      link.href = url;
      link.download = `financial-report-${selectedPeriod}-${format(new Date(), 'yyyy-MM-dd')}.txt`;
      link.click();
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
  };

  const periodOptions = [
    { value: 'thisMonth', label: 'This Month' },
    { value: 'lastMonth', label: 'Last Month' },
    { value: 'last3Months', label: 'Last 3 Months' },
    { value: 'thisYear', label: 'This Year' },
    { value: 'last30Days', label: 'Last 30 Days' },
    { value: 'all', label: 'All Time' }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Financial Reports
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Analyze your financial data and export detailed reports
          </p>
        </div>
        
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleDownloadCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={handleDownloadPDF}>
            <FileText className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Filter className="inline h-4 w-4 mr-2" />
              Time Period
            </label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="input-field"
            >
              {periodOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <BarChart3 className="inline h-4 w-4 mr-2" />
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="input-field"
            >
              <option value="summary">Summary Report</option>
              <option value="detailed">Detailed Analysis</option>
              <option value="category">Category Breakdown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Income
              </p>
              <p className="text-2xl font-bold text-green-600">
                {reportData.summary.totalIncome}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
              <span className="text-2xl">📈</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Expenses
              </p>
              <p className="text-2xl font-bold text-red-600">
                {reportData.summary.totalExpenses}
              </p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-full">
              <span className="text-2xl">📉</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Net Profit/Loss
              </p>
              <p className={`text-2xl font-bold ${
                reportData.summary.netProfit.includes('-') ? 'text-red-600' : 'text-green-600'
              }`}>
                {reportData.summary.netProfit}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
              <span className="text-2xl">💰</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Transactions
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {reportData.summary.totalTransactions}
              </p>
            </div>
            <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-full">
              <Calendar className="h-6 w-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section - Only render if data exists */}
      {filteredTransactions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Income vs Expenses Trend
              </h3>
              <BarChart3 className="h-5 w-5 text-gray-400" />
            </div>
            <ExpenseChart 
              transactions={filteredTransactions} 
              currency={currency} 
              chartType="bar"
            />
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Expense Categories
              </h3>
              <ChartIcon className="h-5 w-5 text-gray-400" />
            </div>
            <CustomPieChart 
              data={reportData.categoryBreakdown} 
              currency={currency} 
            />
          </div>
        </div>
      )}

      {/* No Data Message */}
      {filteredTransactions.length === 0 && (
        <div className="card p-12 text-center">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No data for selected period
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Try selecting a different time period or add some transactions.
          </p>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
