import { useEffect, useState } from 'react';
import { format, isValid, parseISO } from 'date-fns';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../../utils/constants';
import { CURRENCY_CONFIG } from '../../utils/formatters';
import { useExpenses } from '../../hooks/useExpenses';

export default function TransactionForm({
  defaultType = 'expense',
  editingTransaction = null,
  onSuccess,
  onCancel,
}) {
  const { addTransaction, updateTransaction, preferences } = useExpenses();
  const currencySymbol = CURRENCY_CONFIG[preferences.currency]?.symbol || '₹';

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: defaultType,
    category: defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
    date: todayStr,
    paymentMethod: PAYMENT_METHODS[0],
    description: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        title: editingTransaction.title || '',
        amount: String(editingTransaction.amount ?? ''),
        type: editingTransaction.type || 'expense',
        category:
          editingTransaction.category ||
          (editingTransaction.type === 'income'
            ? INCOME_CATEGORIES[0]
            : EXPENSE_CATEGORIES[0]),
        date: editingTransaction.date || todayStr,
        paymentMethod: editingTransaction.paymentMethod || PAYMENT_METHODS[0],
        description: editingTransaction.description || '',
      });
    } else {
      setFormData({
        title: '',
        amount: '',
        type: defaultType,
        category: defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
        date: todayStr,
        paymentMethod: PAYMENT_METHODS[0],
        description: '',
      });
    }
    setErrors({});
  }, [editingTransaction, defaultType, todayStr]);

  const categories =
    formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories.includes(prev.category)
        ? prev.category
        : nextCategories[0],
    }));
    setErrors((prev) => ({ ...prev, type: undefined, category: undefined }));
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.title.trim()) {
      nextErrors.title = 'Transaction title is required.';
    }
    const numericAmount = Number(formData.amount);
    if (!formData.amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than zero.';
    }
    if (!formData.type || (formData.type !== 'income' && formData.type !== 'expense')) {
      nextErrors.type = 'Transaction type is required.';
    }
    if (!formData.category) {
      nextErrors.category = 'Please select a category.';
    }
    const parsedDate = parseISO(formData.date);
    if (!formData.date || !isValid(parsedDate)) {
      nextErrors.date = 'Please provide a valid date.';
    }
    if (!formData.paymentMethod) {
      nextErrors.paymentMethod = 'Select a payment method.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: formData.title.trim(),
      amount: Number(formData.amount),
      type: formData.type,
      category: formData.category,
      date: formData.date,
      paymentMethod: formData.paymentMethod,
      description: formData.description.trim(),
    };

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, payload);
    } else {
      addTransaction(payload);
    }

    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Transaction Type Switcher */}
      <div>
        <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
          Transaction Type <span className="text-red-500">*</span>
        </span>
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/70">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              formData.type === 'expense'
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              formData.type === 'income'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Income
          </button>
        </div>
        {errors.type && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.type}</p>
        )}
      </div>

      <Input
        label="Transaction Title"
        placeholder="e.g., Grocery Shopping, Monthly Salary"
        value={formData.title}
        onChange={(e) => handleChange('title', e.target.value)}
        error={errors.title}
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={`Amount (${currencySymbol})`}
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          value={formData.amount}
          onChange={(e) => handleChange('amount', e.target.value)}
          error={errors.amount}
          required
        />

        <Input
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange('date', e.target.value)}
          error={errors.date}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Category"
          value={formData.category}
          onChange={(e) => handleChange('category', e.target.value)}
          options={categories}
          error={errors.category}
          required
        />

        <Select
          label="Payment Method"
          value={formData.paymentMethod}
          onChange={(e) => handleChange('paymentMethod', e.target.value)}
          options={PAYMENT_METHODS}
          error={errors.paymentMethod}
          required
        />
      </div>

      <div>
        <label
          htmlFor="tx-description"
          className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Description <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          id="tx-description"
          rows={2}
          placeholder="Add notes, merchant details, or invoice reference..."
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {editingTransaction ? 'Save Changes' : 'Add Transaction'}
        </Button>
      </div>
    </form>
  );
}
