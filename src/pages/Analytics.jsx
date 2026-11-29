import { useMemo, useState } from 'react';
import { Download, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import SpendingTrend from '../components/analytics/SpendingTrend';
import CategoryAnalysis from '../components/analytics/CategoryAnalysis';
import FinancialInsights from '../components/analytics/FinancialInsights';
import { useExpenses } from '../hooks/useExpenses';
import {
  calculatePercentageChange,
  calculatePeriodTotals,
  generateFinancialInsights,
  getCategoryBreakdown,
  getDailySpendingTrend,
  getMonthTransactions,
  getPreviousMonth,
  getSixMonthHistory,
  getWeeklySpendingTrend,
} from '../utils/calculations';
import { formatCurrency, getMonthLabel } from '../utils/formatters';
import { exportTransactionsToCSV } from '../utils/exportCSV';

export default function Analytics() {
  const { transactions, budgets, preferences, selectedPeriod } = useExpenses();
  const [periodMode, setPeriodMode] = useState('monthly');

  const { month, year } = selectedPeriod;
  const monthLabel = getMonthLabel(month, year);

  const analyticsData = useMemo(() => {
    const prev = getPreviousMonth(month, year);
    const currentTxs = getMonthTransactions(transactions, month, year);
    const prevTxs = getMonthTransactions(transactions, prev.month, prev.year);

    const currentTotals = calculatePeriodTotals(currentTxs);
    const prevTotals = calculatePeriodTotals(prevTxs);

    const incomeDiff = currentTotals.totalIncome - prevTotals.totalIncome;
    const expenseDiff = currentTotals.totalExpenses - prevTotals.totalExpenses;
    const savingsDiff = currentTotals.savings - prevTotals.savings;

    const incomePct = calculatePercentageChange(
      currentTotals.totalIncome,
      prevTotals.totalIncome
    );
    const expensePct = calculatePercentageChange(
      currentTotals.totalExpenses,
      prevTotals.totalExpenses
    );
    const savingsPct = calculatePercentageChange(
      currentTotals.savings,
      prevTotals.savings
    );

    const now = new Date();
    const isCurrentMonth =
      month === now.getMonth() + 1 && year === now.getFullYear();
    const anchorDate = isCurrentMonth ? now : new Date(year, month, 0);
    const trendData =
      periodMode === 'daily'
        ? getDailySpendingTrend(transactions, 14, anchorDate)
        : periodMode === 'weekly'
          ? getWeeklySpendingTrend(transactions, 8, anchorDate)
          : getSixMonthHistory(transactions, month, year);

    const currentBreakdown = getCategoryBreakdown(currentTxs, 'expense');
    const previousBreakdown = getCategoryBreakdown(prevTxs, 'expense');

    const insights = generateFinancialInsights(
      transactions,
      budgets,
      month,
      year,
      preferences.currency
    );

    return {
      currentTxs,
      prevLabel: getMonthLabel(prev.month, prev.year),
      currentTotals,
      prevTotals,
      comparisons: [
        {
          label: 'Income Comparison',
          current: currentTotals.totalIncome,
          previous: prevTotals.totalIncome,
          diff: incomeDiff,
          change: incomePct,
          invertColor: false,
        },
        {
          label: 'Expense Comparison',
          current: currentTotals.totalExpenses,
          previous: prevTotals.totalExpenses,
          diff: expenseDiff,
          change: expensePct,
          invertColor: true,
        },
        {
          label: 'Savings Comparison',
          current: currentTotals.savings,
          previous: prevTotals.savings,
          diff: savingsDiff,
          change: savingsPct,
          invertColor: false,
        },
      ],
      trendData,
      currentBreakdown,
      previousBreakdown,
      insights,
      anchorDate,
    };
  }, [transactions, budgets, month, year, periodMode, preferences.currency]);

  const handleExportCSV = (scope) => {
    const list =
      scope === 'month' ? analyticsData.currentTxs : transactions;

    if (list.length === 0) {
      toast.error('No transactions available to export');
      return;
    }

    const suffix =
      scope === 'month'
        ? `${year}-${String(month).padStart(2, '0')}`
        : 'all-history';

    exportTransactionsToCSV(list, `fintrack-report-${suffix}.csv`);
    toast.success(`Downloaded ${list.length} transactions as CSV`);
  };

  return (
    <div className="space-y-6">
      {/* Header Action Strip */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Analytics & Reports — {monthLabel}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comparing {monthLabel} against {analyticsData.prevLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportCSV('month')}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Month CSV</span>
          </Button>
          <Button size="sm" onClick={() => handleExportCSV('all')}>
            <Download className="h-3.5 w-3.5" />
            <span>Export Full Report</span>
          </Button>
        </div>
      </div>

      {/* Monthly Comparison Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {analyticsData.comparisons.map((item) => {
          const isUp = item.diff > 0;
          const isDown = item.diff < 0;
          const isGood = item.invertColor ? isDown : isUp;
          const isBad = item.invertColor ? isUp : isDown;

          const badgeClass = isGood
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
            : isBad
              ? 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

          const Arrow = isUp ? ArrowUpRight : isDown ? ArrowDownRight : Minus;

          return (
            <Card key={item.label}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${badgeClass}`}
                >
                  <Arrow className="h-3 w-3" />
                  {item.change.hasBaseline
                    ? `${item.change.percent > 0 ? '+' : ''}${item.change.percent.toFixed(1)}%`
                    : 'New'}
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(item.current, preferences.currency)}
              </p>

              <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums dark:text-slate-400">
                <span>
                  Prev: {formatCurrency(item.previous, preferences.currency)}
                </span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Diff: {formatCurrency(item.diff, preferences.currency, { showSign: true })}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Spending Trends */}
      <SpendingTrend
        periodMode={periodMode}
        onPeriodModeChange={setPeriodMode}
        data={analyticsData.trendData}
        currency={preferences.currency}
      />

      {/* Category Analysis & Financial Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CategoryAnalysis
            currentBreakdown={analyticsData.currentBreakdown}
            previousBreakdown={analyticsData.previousBreakdown}
            currency={preferences.currency}
          />
        </div>
        <div className="lg:col-span-5">
          <FinancialInsights insights={analyticsData.insights} />
        </div>
      </div>
    </div>
  );
}
