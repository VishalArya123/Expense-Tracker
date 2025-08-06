import React from 'react';
import { useApp } from '../../context/AppContext';
import GoalCard from './GoalCard';

const GoalTracker = ({ goals }) => {
  const { currency } = useApp();

  if (goals.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎯</div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No goals set yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Create your first financial goal to start tracking your progress.
        </p>
      </div>
    );
  }

  // Separate active and completed goals
  const activeGoals = goals.filter(goal => goal.progress < 100);
  const completedGoals = goals.filter(goal => goal.progress >= 100);

  return (
    <div className="space-y-8">
      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Active Goals ({activeGoals.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeGoals.map(goal => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                currency={currency}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Completed Goals ({completedGoals.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedGoals.map(goal => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                currency={currency}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalTracker;
