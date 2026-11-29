import { Pencil, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

export default function BudgetCard({ budget, currency, onEdit, onDelete }) {
  const catColor = CATEGORY_COLORS[budget.category] || '#4F46E5';
  const isOver = budget.remaining < 0;

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: catColor }}
            />
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {budget.category === 'Overall' ? 'Overall Monthly Budget' : budget.category}
              </h3>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${budget.status.badgeClass}`}
              >
                {budget.utilization >= 70 ? (
                  <AlertCircle className="h-3 w-3" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" />
                )}
                {budget.status.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(budget)}
              aria-label={`Edit ${budget.category} budget`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(budget)}
              aria-label={`Delete ${budget.category} budget`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Budget</p>
            <p className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-white">
              {formatCurrency(budget.amount, currency)}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Spent</p>
            <p className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-white">
              {formatCurrency(budget.spent, currency)}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">
              {isOver ? 'Exceeded' : 'Remaining'}
            </p>
            <p
              className={`mt-0.5 font-semibold tabular-nums ${
                isOver
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {formatCurrency(Math.abs(budget.remaining), currency)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <ProgressBar
          value={budget.utilization}
          barClass={budget.status.barClass}
          heightClass="h-2"
        />
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Utilization</span>
          <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
            {budget.utilization.toFixed(1)}%
          </span>
        </div>
      </div>
    </Card>
  );
}
