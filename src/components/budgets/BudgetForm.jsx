import { useEffect, useState } from 'react';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { EXPENSE_CATEGORIES } from '../../utils/constants';
import { CURRENCY_CONFIG } from '../../utils/formatters';
import { useExpenses } from '../../hooks/useExpenses';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export default function BudgetForm({
  editingBudget = null,
  defaultMonth,
  defaultYear,
  onSuccess,
  onCancel,
}) {
  const { addBudget, updateBudget, preferences } = useExpenses();
  const currencySymbol = CURRENCY_CONFIG[preferences.currency]?.symbol || '₹';

  const [formData, setFormData] = useState({
    category: EXPENSE_CATEGORIES[0],
    amount: '',
    month: defaultMonth,
    year: defaultYear,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingBudget) {
      setFormData({
        category: editingBudget.category,
        amount: String(editingBudget.amount),
        month: editingBudget.month,
        year: editingBudget.year,
      });
    } else {
      setFormData({
        category: EXPENSE_CATEGORIES[0],
        amount: '',
        month: defaultMonth,
        year: defaultYear,
      });
    }
    setErrors({});
  }, [editingBudget, defaultMonth, defaultYear]);

  const categoryOptions = [
    { value: 'Overall', label: 'Overall Monthly Budget (Total Limit)' },
    ...EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c })),
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const numAmt = Number(formData.amount);
    if (!formData.amount || Number.isNaN(numAmt) || numAmt <= 0) {
      nextErrors.amount = 'Budget limit must be greater than zero.';
    }
    if (!formData.category) {
      nextErrors.category = 'Select a category.';
    }
    const yr = Number(formData.year);
    if (!yr || yr < 2000 || yr > 2100) {
      nextErrors.year = 'Enter a valid year.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      category: formData.category,
      amount: numAmt,
      month: Number(formData.month),
      year: yr,
    };

    if (editingBudget) {
      updateBudget(editingBudget.id, payload);
    } else {
      addBudget(payload);
    }
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Select
        label="Budget Scope / Category"
        value={formData.category}
        onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
        options={categoryOptions}
        error={errors.category}
        required
      />

      <Input
        label={`Monthly Limit (${currencySymbol})`}
        type="number"
        min="1"
        step="1"
        placeholder="e.g., 8000"
        value={formData.amount}
        onChange={(e) => {
          setFormData((p) => ({ ...p, amount: e.target.value }));
          if (errors.amount) setErrors((err) => ({ ...err, amount: undefined }));
        }}
        error={errors.amount}
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Month"
          value={formData.month}
          onChange={(e) =>
            setFormData((p) => ({ ...p, month: Number(e.target.value) }))
          }
          options={MONTHS}
        />

        <Input
          label="Year"
          type="number"
          min="2000"
          max="2100"
          value={formData.year}
          onChange={(e) =>
            setFormData((p) => ({ ...p, year: Number(e.target.value) }))
          }
          error={errors.year}
          required
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {editingBudget ? 'Update Budget' : 'Save Budget'}
        </Button>
      </div>
    </form>
  );
}
