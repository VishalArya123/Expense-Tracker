import React, { useState, useEffect } from 'react';
import { Target } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { addGoal } from '../../utils/utils';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

const GoalForm = ({ isOpen, onClose }) => {
  const { dispatch } = useApp();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    targetAmount: '',
    type: 'savings',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    category: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFormData({
        title: '',
        description: '',
        targetAmount: '',
        type: 'savings',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        category: ''
      });
      setErrors({});
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Goal title is required';
    }
    
    if (!formData.targetAmount || parseFloat(formData.targetAmount) <= 0) {
      newErrors.targetAmount = 'Target amount must be greater than 0';
    }
    
    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    } else if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      newErrors.endDate = 'End date must be after start date';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      const goalData = {
        ...formData,
        targetAmount: parseFloat(formData.targetAmount)
      };
      
      const newGoal = addGoal(goalData);
      dispatch({ type: 'ADD_GOAL', payload: newGoal });
      onClose();
    } catch (error) {
      console.error('Error creating goal:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Create New Goal"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Goal Type */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, type: 'savings' }))}
            className={`p-4 rounded-lg border-2 transition-colors ${
              formData.type === 'savings'
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-2">💰</div>
              <div className="font-medium">Savings Goal</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Save a specific amount
              </div>
            </div>
          </button>
          
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, type: 'expense_limit' }))}
            className={`p-4 rounded-lg border-2 transition-colors ${
              formData.type === 'expense_limit'
                ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-2">🎯</div>
              <div className="font-medium">Spending Limit</div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Stay under a budget
              </div>
            </div>
          </button>
        </div>

        {/* 🔔 Spending Alerts Info */}
        {formData.type === 'expense_limit' && (
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <h4 className="font-medium text-yellow-800 dark:text-yellow-400 mb-2">
              📢 Spending Alerts Enabled
            </h4>
            <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
              <p>• <strong>75% spent:</strong> Warning notification</p>
              <p>• <strong>90% spent:</strong> High alert notification</p>
              <p>• <strong>100% spent:</strong> Limit exceeded alert</p>
              <p className="text-xs mt-2 opacity-75">
                You'll receive automatic alerts when adding expense transactions that approach or exceed your limit.
              </p>
            </div>
          </div>
        )}

        {/* Goal Title */}
        <Input
          label="Goal Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          error={errors.title}
          placeholder="e.g., Emergency Fund, Vacation, Monthly Food Budget"
          required
        />

        {/* Description */}
        <div className="space-y-1">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Description (Optional)
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="input-field"
            placeholder="Describe your goal and why it's important to you..."
          />
        </div>

        {/* Target Amount */}
        <Input
          label="Target Amount"
          name="targetAmount"
          type="number"
          step="0.01"
          min="0"
          value={formData.targetAmount}
          onChange={handleChange}
          error={errors.targetAmount}
          placeholder="0.00"
          required
        />

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Start Date"
            name="startDate"
            type="date"
            value={formData.startDate}
            onChange={handleChange}
            error={errors.startDate}
            required
          />
          
          <Input
            label="Target Date"
            name="endDate"
            type="date"
            value={formData.endDate}
            onChange={handleChange}
            error={errors.endDate}
            required
          />
        </div>

        {/* Category (Optional) */}
        <Input
          label="Category (Optional)"
          name="category"
          value={formData.category}
          onChange={handleChange}
          placeholder="e.g., Travel, Emergency, Food"
        />

        {/* Submit Buttons */}
        <div className="flex space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            className="flex-1"
          >
            <Target className="h-4 w-4 mr-2" />
            Create Goal
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default GoalForm;
