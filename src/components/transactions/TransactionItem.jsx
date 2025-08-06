import React, { useState } from 'react';
import { Edit2, Trash2, FileText, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrencyWithSymbol } from '../../utils/currency';
import { getCategoryIcon, getCategoryName } from '../../constants/categories';
import Button from '../ui/Button';

const TransactionItem = ({ transaction, onEdit, onDelete }) => {
  const { currency } = useApp();
  const [showReceipt, setShowReceipt] = useState(false);

  const handleReceiptView = () => {
    if (transaction.receipt) {
      setShowReceipt(true);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
        <div className="flex items-center space-x-4 flex-1">
          {/* Category Icon */}
          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${
            transaction.type === 'income' 
              ? 'bg-green-100 dark:bg-green-900/20' 
              : 'bg-red-100 dark:bg-red-900/20'
          }`}>
            {getCategoryIcon(transaction.category)}
          </div>
          
          {/* Transaction Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {transaction.description}
              </h4>
              
              <div className="flex items-center space-x-2 ml-4">
                <div className={`text-lg font-semibold ${
                  transaction.type === 'income' 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                }`}>
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrencyWithSymbol(transaction.amount, currency)}
                </div>
                
                {transaction.type === 'income' ? (
                  <ArrowUpRight className="h-4 w-4 text-green-600 dark:text-green-400" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-red-600 dark:text-red-400" />
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {getCategoryName(transaction.category)}
              </p>
              
              <div className="flex items-center space-x-2">
                {transaction.receipt && (
                  <button
                    onClick={handleReceiptView}
                    className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    title="View receipt"
                  >
                    <FileText className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 ml-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(transaction)}
            className="p-2"
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          
          <Button
            variant="danger"
            size="sm"
            onClick={() => onDelete(transaction.id)}
            className="p-2"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && transaction.receipt && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div 
              className="fixed inset-0 bg-black bg-opacity-50"
              onClick={() => setShowReceipt(false)}
            />
            <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full">
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Receipt - {transaction.description}
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowReceipt(false)}
                  className="p-2"
                >
                  ✕
                </Button>
              </div>
              <div className="p-4">
                {transaction.receipt.type.startsWith('image/') ? (
                  <img 
                    src={transaction.receipt.data} 
                    alt="Receipt" 
                    className="max-w-full h-auto rounded-lg"
                  />
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      {transaction.receipt.name}
                    </p>
                    <a 
                      href={transaction.receipt.data} 
                      download={transaction.receipt.name}
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Download PDF
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TransactionItem;
