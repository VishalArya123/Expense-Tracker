export const EXPENSE_CATEGORIES = [
    { id: 'food', name: 'Food & Dining', icon: '🍽️' },
    { id: 'transport', name: 'Transportation', icon: '🚗' },
    { id: 'shopping', name: 'Shopping', icon: '🛒' },
    { id: 'entertainment', name: 'Entertainment', icon: '🎬' },
    { id: 'bills', name: 'Bills & Utilities', icon: '📄' },
    { id: 'medical', name: 'Medical & Health', icon: '⚕️' },
    { id: 'education', name: 'Education', icon: '📚' },
    { id: 'travel', name: 'Travel', icon: '✈️' },
    { id: 'rent', name: 'Rent & Housing', icon: '🏠' },
    { id: 'other', name: 'Other', icon: '📦' }
  ];
  
  export const INCOME_CATEGORIES = [
    { id: 'salary', name: 'Salary', icon: '💼' },
    { id: 'freelance', name: 'Freelance', icon: '💻' },
    { id: 'business', name: 'Business', icon: '🏢' },
    { id: 'investment', name: 'Investment', icon: '📈' },
    { id: 'rental', name: 'Rental Income', icon: '🏠' },
    { id: 'gift', name: 'Gift/Bonus', icon: '🎁' },
    { id: 'other', name: 'Other', icon: '💰' }
  ];
  
  export const getAllCategories = () => {
    return [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  };
  
  export const getCategoryIcon = (categoryId) => {
    const allCategories = getAllCategories();
    const category = allCategories.find(cat => cat.id === categoryId);
    return category?.icon || '📦';
  };
  
  export const getCategoryName = (categoryId) => {
    const allCategories = getAllCategories();
    const category = allCategories.find(cat => cat.id === categoryId);
    return category?.name || 'Other';
  };
  