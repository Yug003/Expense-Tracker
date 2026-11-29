export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Entertainment',
  'Healthcare',
  'Education',
  'Bills',
  'Others',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Scholarship',
  'Investments',
  'Gift',
  'Other Income',
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const PAYMENT_METHODS = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Bank Transfer',
  'Cash',
];

export const CATEGORY_COLORS = {
  Food: '#4F46E5',          // Indigo
  Shopping: '#EC4899',      // Pink
  Transportation: '#0EA5E9',// Sky
  Entertainment: '#8B5CF6', // Violet
  Healthcare: '#10B981',    // Emerald
  Education: '#F59E0B',     // Amber
  Bills: '#EF4444',         // Red
  Others: '#64748B',        // Slate
  Salary: '#10B981',
  Freelance: '#3B82F6',
  Scholarship: '#6366F1',
  Investments: '#14B8A6',
  Gift: '#A855F7',
  'Other Income': '#64748B',
  Overall: '#4F46E5',
};

export const DEFAULT_PROFILE = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@fintrack.app',
  avatarColor: '#4F46E5',
  initials: 'AS',
  role: 'Personal Account',
};

export const DEFAULT_PREFERENCES = {
  currency: 'INR',
  dateFormat: 'MMM dd, yyyy',
  theme: 'light',
};
