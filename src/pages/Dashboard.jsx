import { useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Minus,
  BarChart3,
} from 'lucide-react';
import Button from '../components/common/Button';
import SummaryCard from '../components/dashboard/SummaryCard';
import IncomeExpenseChart from '../components/dashboard/IncomeExpenseChart';
import ExpenseBreakdown from '../components/dashboard/ExpenseBreakdown';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import BudgetOverview from '../components/dashboard/BudgetOverview';
import { useExpenses } from '../hooks/useExpenses';
import {
  calculateBudgetMetrics,
  calculateCumulativeBalance,
  calculatePercentageChange,
  calculatePeriodTotals,
  getCategoryBreakdown,
  getMonthTransactions,
  getPreviousMonth,
  getSixMonthHistory,
} from '../utils/calculations';
import { getMonthLabel } from '../utils/formatters';

export default function Dashboard() {
  const navigate = useNavigate();
  const { openAddTransaction } = useOutletContext();
  const { transactions, budgets, preferences, selectedPeriod } = useExpenses();

  const { month, year } = selectedPeriod;
  const monthLabel = getMonthLabel(month, year);

  const dashboardData = useMemo(() => {
    const prev = getPreviousMonth(month, year);
    const currentTxs = getMonthTransactions(transactions, month, year);
    const prevTxs = getMonthTransactions(transactions, prev.month, prev.year);

    const currentTotals = calculatePeriodTotals(currentTxs);
    const prevTotals = calculatePeriodTotals(prevTxs);

    const totalBalance = calculateCumulativeBalance(transactions, month, year);
    const prevCumulativeBalance = calculateCumulativeBalance(
      transactions,
      prev.month,
      prev.year
    );

    const balanceChange = calculatePercentageChange(totalBalance, prevCumulativeBalance);
    const incomeChange = calculatePercentageChange(
      currentTotals.totalIncome,
      prevTotals.totalIncome
    );
    const expenseChange = calculatePercentageChange(
      currentTotals.totalExpenses,
      prevTotals.totalExpenses
    );
    const savingsChange = calculatePercentageChange(
      currentTotals.savings,
      prevTotals.savings
    );

    const sixMonthHistory = getSixMonthHistory(transactions, month, year);
    const expenseBreakdown = getCategoryBreakdown(currentTxs, 'expense');
    const budgetMetrics = calculateBudgetMetrics(budgets, transactions, month, year);

    const recentTransactions = [...transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    return {
      totalBalance,
      currentTotals,
      balanceChange,
      incomeChange,
      expenseChange,
      savingsChange,
      sixMonthHistory,
      expenseBreakdown,
      budgetMetrics,
      recentTransactions,
    };
  }, [transactions, budgets, month, year]);

  return (
    <div className="space-y-6">
      {/* Quick Actions Strip */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Overview for {monthLabel}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All metrics, charts, and budgets update automatically from your transactions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="danger"
            onClick={() => openAddTransaction('expense')}
          >
            <Minus className="h-3.5 w-3.5" />
            <span>Add Expense</span>
          </Button>
          <Button
            size="sm"
            variant="success"
            onClick={() => openAddTransaction('income')}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Income</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/analytics')}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>View Analytics</span>
          </Button>
        </div>
      </div>

      {/* 4 Financial Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Balance"
          value={dashboardData.totalBalance}
          currency={preferences.currency}
          change={dashboardData.balanceChange}
          subtitle="vs last month"
          icon={Wallet}
          accentColor="indigo"
        />
        <SummaryCard
          title="Total Income"
          value={dashboardData.currentTotals.totalIncome}
          currency={preferences.currency}
          change={dashboardData.incomeChange}
          subtitle="vs last month"
          icon={TrendingUp}
          accentColor="emerald"
        />
        <SummaryCard
          title="Total Expenses"
          value={dashboardData.currentTotals.totalExpenses}
          currency={preferences.currency}
          change={dashboardData.expenseChange}
          subtitle="vs last month"
          icon={TrendingDown}
          accentColor="red"
          invertTrendColor
        />
        <SummaryCard
          title="Monthly Savings"
          value={dashboardData.currentTotals.savings}
          currency={preferences.currency}
          change={dashboardData.savingsChange}
          subtitle={`${dashboardData.currentTotals.savingsRate.toFixed(0)}% savings rate`}
          icon={PiggyBank}
          accentColor="blue"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <IncomeExpenseChart
            data={dashboardData.sixMonthHistory}
            currency={preferences.currency}
          />
        </div>
        <div className="lg:col-span-5">
          <ExpenseBreakdown
            breakdown={dashboardData.expenseBreakdown}
            currency={preferences.currency}
          />
        </div>
      </div>

      {/* Recent Transactions & Budget Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RecentTransactions
            transactions={dashboardData.recentTransactions}
            currency={preferences.currency}
            dateFormat={preferences.dateFormat}
          />
        </div>
        <div className="lg:col-span-5">
          <BudgetOverview
            budgetMetrics={dashboardData.budgetMetrics}
            currency={preferences.currency}
          />
        </div>
      </div>
    </div>
  );
}
