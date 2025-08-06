import React, { useState, useEffect } from 'react';
import { Plus, Target, TrendingUp, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { updateGoalProgress } from '../utils/utils';
import GoalForm from '../components/forms/GoalForm';
import GoalTracker from '../components/goals/GoalTracker';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

const Goals = () => {
  const { goals, transactions, dispatch } = useApp();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [updatingProgress, setUpdatingProgress] = useState(false);

  useEffect(() => {
    // Update goal progress when component mounts or transactions change
    const updatedGoals = updateGoalProgress();
    dispatch({ type: 'SET_GOALS', payload: updatedGoals });
  }, [transactions, dispatch]);

  const handleRefreshProgress = async () => {
    setUpdatingProgress(true);
    try {
      const updatedGoals = updateGoalProgress();
      dispatch({ type: 'SET_GOALS', payload: updatedGoals });
      toast.success('Goal progress updated!');
    } catch (error) {
      toast.error('Failed to update progress');
    } finally {
      setUpdatingProgress(false);
    }
  };

  const activeGoals = goals.filter(goal => goal.progress < 100);
  const completedGoals = goals.filter(goal => goal.progress >= 100);
  const averageProgress = goals.length > 0 
    ? goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length 
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Financial Goals
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Set and track your financial objectives
          </p>
        </div>
        
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            onClick={handleRefreshProgress}
            loading={updatingProgress}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Progress
          </Button>
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Goal
          </Button>
        </div>
      </div>

      {/* Goals Overview */}
      {goals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Goals
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {goals.length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Active Goals
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {activeGoals.length}
                </p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-full">
                <TrendingUp className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Completed Goals
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {completedGoals.length}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                <span className="text-2xl">🎉</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Average Progress */}
      {goals.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Overall Progress ({averageProgress.toFixed(1)}%)
          </h3>
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <div
                  className="bg-blue-500 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(averageProgress, 100)}%` }}
                />
              </div>
            </div>
            <span className="text-lg font-semibold text-gray-900 dark:text-white">
              {averageProgress.toFixed(1)}%
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Average progress across all goals
          </p>
        </div>
      )}

      {/* Goals List */}
      <GoalTracker goals={goals} />

      {/* Goal Form Modal */}
      <GoalForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      />
    </div>
  );
};

export default Goals;
