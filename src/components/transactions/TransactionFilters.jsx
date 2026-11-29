import { Search, RotateCcw } from 'lucide-react';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import { ALL_CATEGORIES } from '../../utils/constants';

export default function TransactionFilters({ filters, onChange, onReset }) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'all' ||
    filters.type !== 'all' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '' ||
    filters.sortBy !== 'date-desc';

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <Input
            placeholder="Search by title or notes..."
            leftIcon={Search}
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            aria-label="Search transactions"
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            aria-label="Filter by transaction type"
            value={filters.type}
            onChange={(e) => onChange('type', e.target.value)}
            options={[
              { value: 'all', label: 'All Types' },
              { value: 'income', label: 'Income Only' },
              { value: 'expense', label: 'Expense Only' },
            ]}
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            options={[
              { value: 'all', label: 'All Categories' },
              ...ALL_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>

        <div className="lg:col-span-3">
          <Select
            aria-label="Sort transactions"
            value={filters.sortBy}
            onChange={(e) => onChange('sortBy', e.target.value)}
            options={[
              { value: 'date-desc', label: 'Date: Newest First' },
              { value: 'date-asc', label: 'Date: Oldest First' },
              { value: 'amount-desc', label: 'Amount: High to Low' },
              { value: 'amount-asc', label: 'Amount: Low to High' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 lg:col-span-1">
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="md"
              onClick={onReset}
              className="w-full"
              title="Reset all filters"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="lg:hidden">Reset</span>
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="filter-date-from"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            From
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChange('dateFrom', e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="filter-date-to"
            className="text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            To
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChange('dateTo', e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>
      </div>
    </div>
  );
}
