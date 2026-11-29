import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import { formatCurrency } from '../../utils/formatters';

export default function BudgetOverview({ budgetMetrics, currency }) {
  const { summary, categoryBudgets } = budgetMetrics;
  const topCategories = categoryBudgets
    .slice()
    .sort((a, b) => b.utilization - a.utilization)
    .slice(0, 3);

  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Budget Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current monthly budget utilization
            </p>
          </div>
          <Link
            to="/budgets"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <span>Manage</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!summary.hasBudgets ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No budgets configured for this month.
            </p>
            <Link
              to="/budgets"
              className="mt-2 inline-block text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Create your first budget
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  Monthly Budget
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${summary.status.badgeClass}`}
                >
                  {summary.status.label}
                </span>
              </div>

              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                  {formatCurrency(summary.totalSpent, currency)}
                </span>
                <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  of {formatCurrency(summary.totalBudget, currency)}
                </span>
              </div>

              <ProgressBar
                value={summary.utilization}
                barClass={summary.status.barClass}
                heightClass="h-2.5"
                className="mt-3"
              />

              <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-500 dark:text-slate-400">
                  {summary.totalRemaining >= 0
                    ? `Remaining: ${formatCurrency(summary.totalRemaining, currency)}`
                    : `Exceeded by: ${formatCurrency(Math.abs(summary.totalRemaining), currency)}`}
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {summary.utilization.toFixed(1)}%
                </span>
              </div>
            </div>

            {topCategories.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Top Utilized Categories
                </p>
                {topCategories.map((b) => (
                  <div key={b.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {b.category}
                      </span>
                      <span className="text-slate-500 tabular-nums dark:text-slate-400">
                        {formatCurrency(b.spent, currency)} / {formatCurrency(b.amount, currency)} (
                        {b.utilization.toFixed(0)}%)
                      </span>
                    </div>
                    <ProgressBar
                      value={b.utilization}
                      barClass={b.status.barClass}
                      heightClass="h-1.5"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
