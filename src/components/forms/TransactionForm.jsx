import React, { useState, useEffect } from 'react';
import { Plus, Upload, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { addTransaction, updateTransaction, validateTransaction, updateGoalProgress } from '../../utils/utils';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

const TransactionForm = ({ isOpen, onClose, transaction = null, onSubmit }) => {
    const { dispatch } = useApp();
    const [formData, setFormData] = useState({
        amount: '',
        description: '',
        category: '',
        type: 'expense',
        date: new Date().toISOString().split('T')[0],
        receipt: null
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (transaction) {
            setFormData({
                amount: transaction.amount.toString(),
                description: transaction.description,
                category: transaction.category,
                type: transaction.type,
                date: transaction.date,
                receipt: transaction.receipt || null
            });
        } else {
            setFormData({
                amount: '',
                description: '',
                category: '',
                type: 'expense',
                date: new Date().toISOString().split('T')[0],
                receipt: null
            });
        }
        setErrors({});
    }, [transaction, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                setErrors(prev => ({
                    ...prev,
                    receipt: 'File size must be less than 5MB'
                }));
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    receipt: {
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        data: reader.result
                    }
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const removeReceipt = () => {
        setFormData(prev => ({
            ...prev,
            receipt: null
        }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const transactionData = {
            ...formData,
            amount: parseFloat(formData.amount)
        };

        const validation = validateTransaction(transactionData);

        if (!validation.isValid) {
            setErrors(validation.errors);
            setLoading(false);
            return;
        }

        try {
            let result;
            if (transaction) {
                result = updateTransaction(transaction.id, transactionData);
                dispatch({ type: 'UPDATE_TRANSACTION', payload: result });
            } else {
                result = addTransaction(transactionData);
                dispatch({ type: 'ADD_TRANSACTION', payload: result });
            }

            // Update goal progress after adding/updating transaction
            const updatedGoals = updateGoalProgress();
            dispatch({ type: 'SET_GOALS', payload: updatedGoals });

            onSubmit?.(result);
            onClose();
        } catch (error) {
            console.error('Error saving transaction:', error);
        } finally {
            setLoading(false);
        }
    };



    const categories = formData.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={transaction ? 'Edit Transaction' : 'Add New Transaction'}
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Transaction Type */}
                <div className="flex space-x-4">
                    <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, type: 'expense', category: '' }))}
                        className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${formData.type === 'expense'
                            ? 'bg-red-100 text-red-700 border-2 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                            : 'bg-gray-100 text-gray-700 border-2 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
                            }`}
                    >
                        📤 Expense
                    </button>
                    <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, type: 'income', category: '' }))}
                        className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${formData.type === 'income'
                            ? 'bg-green-100 text-green-700 border-2 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
                            : 'bg-gray-100 text-gray-700 border-2 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
                            }`}
                    >
                        📥 Income
                    </button>
                </div>

                {/* Amount */}
                <Input
                    label="Amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={handleChange}
                    error={errors.amount}
                    placeholder="0.00"
                    required
                />

                {/* Description */}
                <Input
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    error={errors.description}
                    placeholder="What was this transaction for?"
                    required
                />

                {/* Category */}
                <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Category
                    </label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="input-field"
                        required
                    >
                        <option value="">Select a category</option>
                        {categories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.icon} {category.name}
                            </option>
                        ))}
                    </select>
                    {errors.category && (
                        <p className="text-sm text-red-600 dark:text-red-400">{errors.category}</p>
                    )}
                </div>

                {/* Date */}
                <Input
                    label="Date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    error={errors.date}
                    required
                />

                {/* Receipt Upload */}
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Receipt (Optional)
                    </label>

                    {formData.receipt ? (
                        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
                            <div className="flex items-center space-x-2">
                                <Upload className="h-4 w-4 text-gray-500" />
                                <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                                    {formData.receipt.name}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={removeReceipt}
                                className="text-red-500 hover:text-red-700"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md p-4">
                            <input
                                type="file"
                                id="receipt"
                                accept="image/*,.pdf"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                            <label
                                htmlFor="receipt"
                                className="cursor-pointer flex flex-col items-center justify-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                            >
                                <Upload className="h-8 w-8 mb-2" />
                                <span>Click to upload receipt</span>
                                <span className="text-xs">PNG, JPG or PDF (max 5MB)</span>
                            </label>
                        </div>
                    )}

                    {errors.receipt && (
                        <p className="text-sm text-red-600 dark:text-red-400">{errors.receipt}</p>
                    )}
                </div>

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
                        <Plus className="h-4 w-4 mr-2" />
                        {transaction ? 'Update' : 'Add'} Transaction
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default TransactionForm;
