import React from 'react';
import CalendarView from '../components/calendar/CalendarView';

const Calendar = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Calendar View
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Visualize your transactions on a calendar. Click on any date to add a new transaction.
        </p>
      </div>

      {/* Calendar Component */}
      <CalendarView />

      {/* Legend */}
      <div className="card p-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
          Legend
        </h3>
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Income</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Expenses</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
