import { useMemo, useState } from 'react';
import { Plus, AlertTriangle, PiggyBank } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ProgressBar from '../components/common/ProgressBar';
import ConfirmDialog from '../components/common/ConfirmDialog';
import BudgetCard from '../components/budgets/BudgetCard';
import BudgetForm from '../components/budgets/BudgetForm';
import { useExpenses } from '../hooks/useExpenses';
import { calculateBudgetMetrics } from '../utils/calculations';
import { formatCurrency, getMonthLabel } from '../utils/formatters';

export default function Budgets() {
  const { budgets, transactions, deleteBudget, preferences, selectedPeriod } =
    useExpenses();

  const [modalState, setModalState] = useState({
    isOpen: false,
    editingBudget: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { month, year } = selectedPeriod;
  const monthLabel = getMonthLabel(month, year);

  const budgetMetrics = useMemo(
    () => calculateBudgetMetrics(budgets, transactions, month, year),
    [budgets, transactions, month, year]
  );

  const { summary, allBudgets } = budgetMetrics;

  const warningBudgets = allBudgets.filter((b) => b.utilization >= 70);

  return (
    <div className="space-y-6">
      {/* Monthly Budget Summary Card */}
      <Card>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {monthLabel} Budget Summary
              </h2>
              {summary.hasBudgets && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${summary.status.badgeClass}`}
                >
                  {summary.status.label}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Budget tracking is computed live from your {monthLabel} expense transactions.
            </p>
          </div>

          <Button
            size="sm"
            onClick={() => setModalState({ isOpen: true, editingBudget: null })}
          >
            <Plus className="h-4 w-4" />
            <span>Create Budget</span>
          </Button>
        </div>

        {summary.hasBudgets && (
          <div className="mt-5 grid grid-cols-1 gap-5 rounded-xl bg-slate-50 p-4 sm:grid-cols-4 dark:bg-slate-800/60">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Monthly Budget</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(summary.totalBudget, preferences.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Spent</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(summary.totalSpent, preferences.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {summary.totalRemaining >= 0 ? 'Remaining' : 'Over Budget'}
              </p>
              <p
                className={`mt-1 text-lg font-bold tabular-nums ${
                  summary.totalRemaining >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {formatCurrency(Math.abs(summary.totalRemaining), preferences.currency)}
              </p>
            </div>
            <div className="flex flex-col justify-center">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Utilization</span>
                <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                  {summary.utilization.toFixed(1)}%
                </span>
              </div>
              <ProgressBar
                value={summary.utilization}
                barClass={summary.status.barClass}
                heightClass="h-2.5"
              />
            </div>
          </div>
        )}
      </Card>

      {/* Active Budget Alerts */}
      {warningBudgets.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-semibold">Budget Alerts Active for {monthLabel}</p>
            <p className="mt-0.5 text-amber-800 dark:text-amber-300/90">
              {warningBudgets
                .map((b) => `${b.category} (${b.utilization.toFixed(0)}%)`)
                .join(' • ')}
            </p>
          </div>
        </div>
      )}

      {/* Budget Cards Grid */}
      {allBudgets.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <PiggyBank className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            No budgets set for {monthLabel}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            Define category spending caps or an overall monthly limit to stay ahead of overspending.
          </p>
          <Button
            size="sm"
            className="mt-4"
            onClick={() => setModalState({ isOpen: true, editingBudget: null })}
          >
            <Plus className="h-4 w-4" />
            <span>Create First Budget</span>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {allBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              currency={preferences.currency}
              onEdit={(b) => setModalState({ isOpen: true, editingBudget: b })}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Budget Modal */}
      <Modal
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ isOpen: false, editingBudget: null })}
        title={modalState.editingBudget ? 'Edit Monthly Budget' : 'Create Monthly Budget'}
        subtitle="Set spending limits for a specific category or your overall monthly expenses."
      >
        <BudgetForm
          editingBudget={modalState.editingBudget}
          defaultMonth={month}
          defaultYear={year}
          onSuccess={() => setModalState({ isOpen: false, editingBudget: null })}
          onCancel={() => setModalState({ isOpen: false, editingBudget: null })}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteBudget(deleteTarget.id);
          }
        }}
        title="Delete Budget"
        message={
          deleteTarget
            ? `Remove the ${deleteTarget.category} budget limit of ${formatCurrency(deleteTarget.amount, preferences.currency)}? Your transaction history will remain intact.`
            : ''
        }
        confirmLabel="Delete Budget"
      />
    </div>
  );
}
