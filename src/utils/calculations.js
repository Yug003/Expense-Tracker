import {
  format,
  isValid,
  parseISO,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
  isSameDay,
  isSameWeek,
} from 'date-fns';
import { CATEGORY_COLORS } from './constants';
import { formatCurrency } from './formatters';

export function parseTransactionDate(dateStr) {
  if (!dateStr) return null;
  const parsed = parseISO(dateStr);
  return isValid(parsed) ? parsed : null;
}

export function getPreviousMonth(month, year) {
  if (month === 1) {
    return { month: 12, year: year - 1 };
  }
  return { month: month - 1, year };
}

export function getMonthTransactions(transactions, month, year) {
  return transactions.filter((tx) => {
    const d = parseTransactionDate(tx.date);
    if (!d) return false;
    return d.getMonth() + 1 === month && d.getFullYear() === year;
  });
}

export function calculatePeriodTotals(transactions) {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      totalIncome += amount;
    } else if (tx.type === 'expense') {
      totalExpenses += amount;
    }
  }

  const netBalance = totalIncome - totalExpenses;
  const savings = netBalance;
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    savings,
    savingsRate,
  };
}

export function calculateCumulativeBalance(transactions, upToMonth, upToYear) {
  const endOfSelectedMonth = new Date(upToYear, upToMonth, 0, 23, 59, 59, 999);
  let balance = 0;
  for (const tx of transactions) {
    const d = parseTransactionDate(tx.date);
    if (!d || d > endOfSelectedMonth) continue;
    const amt = Number(tx.amount) || 0;
    balance += tx.type === 'income' ? amt : -amt;
  }
  return balance;
}

export function calculatePercentageChange(current, previous) {
  const curr = Number(current) || 0;
  const prev = Number(previous) || 0;

  if (prev === 0) {
    if (curr === 0) {
      return { percent: 0, hasBaseline: true, direction: 'neutral' };
    }
    return {
      percent: curr > 0 ? 100 : -100,
      hasBaseline: false,
      direction: curr > 0 ? 'up' : 'down',
    };
  }

  const percent = ((curr - prev) / Math.abs(prev)) * 100;
  return {
    percent,
    hasBaseline: true,
    direction: percent > 0.05 ? 'up' : percent < -0.05 ? 'down' : 'neutral',
  };
}

export function getSixMonthHistory(transactions, anchorMonth, anchorYear) {
  const anchorDate = new Date(anchorYear, anchorMonth - 1, 1);
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const target = subMonths(anchorDate, i);
    const m = target.getMonth() + 1;
    const y = target.getFullYear();
    const monthTxs = getMonthTransactions(transactions, m, y);
    const totals = calculatePeriodTotals(monthTxs);

    months.push({
      key: `${y}-${String(m).padStart(2, '0')}`,
      label: format(target, 'MMM yyyy'),
      shortLabel: format(target, 'MMM'),
      month: m,
      year: y,
      income: totals.totalIncome,
      expenses: totals.totalExpenses,
      savings: totals.savings,
    });
  }

  return months;
}

export function getCategoryBreakdown(transactions, type = 'expense') {
  const filtered = transactions.filter((tx) => tx.type === type);
  const total = filtered.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  const map = new Map();

  for (const tx of filtered) {
    const cat = tx.category || 'Others';
    const current = map.get(cat) || { category: cat, amount: 0, count: 0 };
    current.amount += Number(tx.amount) || 0;
    current.count += 1;
    map.set(cat, current);
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      percentage: total > 0 ? (item.amount / total) * 100 : 0,
      color: CATEGORY_COLORS[item.category] || '#64748B',
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getBudgetStatus(utilization) {
  if (utilization > 100) {
    return {
      level: 'exceeded',
      label: 'Budget Exceeded',
      badgeClass: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
      barClass: 'bg-red-500',
    };
  }
  if (utilization > 90) {
    return {
      level: 'critical',
      label: 'Critical',
      badgeClass: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
      barClass: 'bg-orange-500',
    };
  }
  if (utilization >= 70) {
    return {
      level: 'warning',
      label: 'Warning',
      badgeClass: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
      barClass: 'bg-amber-500',
    };
  }
  return {
    level: 'normal',
    label: 'On Track',
    badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    barClass: 'bg-emerald-500',
  };
}

export function calculateBudgetMetrics(budgets, transactions, month, year) {
  const monthTxs = getMonthTransactions(transactions, month, year);
  const monthExpenses = monthTxs.filter((tx) => tx.type === 'expense');
  const totalMonthExpenses = monthExpenses.reduce(
    (sum, tx) => sum + (Number(tx.amount) || 0),
    0
  );

  const monthBudgets = budgets.filter(
    (b) => Number(b.month) === Number(month) && Number(b.year) === Number(year)
  );

  const categorySpendMap = new Map();
  for (const tx of monthExpenses) {
    const cat = tx.category || 'Others';
    categorySpendMap.set(cat, (categorySpendMap.get(cat) || 0) + (Number(tx.amount) || 0));
  }

  const enriched = monthBudgets.map((budget) => {
    const limit = Number(budget.amount) || 0;
    const spent =
      budget.category === 'Overall'
        ? totalMonthExpenses
        : categorySpendMap.get(budget.category) || 0;
    const remaining = limit - spent;
    const utilization = limit > 0 ? (spent / limit) * 100 : 0;
    const status = getBudgetStatus(utilization);

    return {
      ...budget,
      spent,
      remaining,
      utilization,
      status,
    };
  });

  const overallBudgetEntry = enriched.find((b) => b.category === 'Overall');
  const categoryBudgets = enriched.filter((b) => b.category !== 'Overall');

  const totalBudget = overallBudgetEntry
    ? Number(overallBudgetEntry.amount) || 0
    : categoryBudgets.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);

  const totalSpent = totalMonthExpenses;
  const totalRemaining = totalBudget - totalSpent;
  const totalUtilization = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const totalStatus = getBudgetStatus(totalUtilization);

  return {
    overallBudgetEntry,
    categoryBudgets,
    allBudgets: enriched,
    summary: {
      totalBudget,
      totalSpent,
      totalRemaining,
      utilization: totalUtilization,
      status: totalStatus,
      hasBudgets: enriched.length > 0,
    },
  };
}

export function getDailySpendingTrend(transactions, days = 14, anchorDate = new Date()) {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = subDays(anchorDate, i);
    let income = 0;
    let expenses = 0;

    for (const tx of transactions) {
      const d = parseTransactionDate(tx.date);
      if (!d || !isSameDay(d, day)) continue;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      else if (tx.type === 'expense') expenses += amt;
    }

    result.push({
      label: format(day, 'dd MMM'),
      fullDate: format(day, 'MMM dd, yyyy'),
      income,
      expenses,
    });
  }
  return result;
}

export function getWeeklySpendingTrend(transactions, weeks = 8, anchorDate = new Date()) {
  const result = [];
  const currentWeekStart = startOfWeek(anchorDate, { weekStartsOn: 1 });

  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = subWeeks(currentWeekStart, i);
    let income = 0;
    let expenses = 0;

    for (const tx of transactions) {
      const d = parseTransactionDate(tx.date);
      if (!d || !isSameWeek(d, weekStart, { weekStartsOn: 1 })) continue;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      else if (tx.type === 'expense') expenses += amt;
    }

    result.push({
      label: `Wk ${format(weekStart, 'dd MMM')}`,
      income,
      expenses,
    });
  }
  return result;
}

export function generateFinancialInsights(
  transactions,
  budgets,
  month,
  year,
  currency = 'INR'
) {
  const insights = [];
  const currentTxs = getMonthTransactions(transactions, month, year);
  const prev = getPreviousMonth(month, year);
  const prevTxs = getMonthTransactions(transactions, prev.month, prev.year);

  const currentTotals = calculatePeriodTotals(currentTxs);
  const prevTotals = calculatePeriodTotals(prevTxs);
  const currentBreakdown = getCategoryBreakdown(currentTxs, 'expense');
  const prevBreakdown = getCategoryBreakdown(prevTxs, 'expense');
  const budgetMetrics = calculateBudgetMetrics(budgets, transactions, month, year);

  // 1. Top spending category
  if (currentBreakdown.length > 0) {
    const top = currentBreakdown[0];
    insights.push({
      id: 'top-category',
      tone: 'info',
      title: `${top.category} is your highest spending category`,
      detail: `You spent ${formatCurrency(top.amount, currency)} on ${top.category} (${top.percentage.toFixed(1)}% of total expenses this month).`,
    });
  }

  // 2. Biggest category change vs last month
  const prevCatMap = new Map(prevBreakdown.map((c) => [c.category, c.amount]));
  let biggestSwing = null;
  for (const curr of currentBreakdown) {
    const prevAmt = prevCatMap.get(curr.category) || 0;
    if (prevAmt > 0) {
      const pct = ((curr.amount - prevAmt) / prevAmt) * 100;
      if (!biggestSwing || Math.abs(pct) > Math.abs(biggestSwing.pct)) {
        biggestSwing = { category: curr.category, pct, currAmt: curr.amount, prevAmt };
      }
    }
  }
  if (biggestSwing && Math.abs(biggestSwing.pct) >= 5) {
    const moreOrLess = biggestSwing.pct > 0 ? 'more' : 'less';
    insights.push({
      id: 'category-swing',
      tone: biggestSwing.pct > 15 ? 'warning' : 'positive',
      title: `You spent ${Math.abs(biggestSwing.pct).toFixed(0)}% ${moreOrLess} on ${biggestSwing.category} this month`,
      detail: `Compared to ${formatCurrency(biggestSwing.prevAmt, currency)} last month, ${biggestSwing.category} stands at ${formatCurrency(biggestSwing.currAmt, currency)}.`,
    });
  }

  // 3. Savings comparison
  if (prevTxs.length > 0 && currentTxs.length > 0) {
    const savingsDiff = currentTotals.savings - prevTotals.savings;
    if (savingsDiff > 0) {
      insights.push({
        id: 'savings-trend',
        tone: 'positive',
        title: 'Your savings increased compared to last month',
        detail: `Net savings improved by ${formatCurrency(savingsDiff, currency)} (${currentTotals.savingsRate.toFixed(1)}% savings rate).`,
      });
    } else if (savingsDiff < 0) {
      insights.push({
        id: 'savings-trend',
        tone: 'warning',
        title: 'Your savings dipped compared to last month',
        detail: `Net savings decreased by ${formatCurrency(Math.abs(savingsDiff), currency)} relative to the prior month.`,
      });
    }
  }

  // 4. Budget utilization insight
  if (budgetMetrics.summary.hasBudgets && budgetMetrics.summary.totalBudget > 0) {
    const util = budgetMetrics.summary.utilization;
    const exceeded = budgetMetrics.categoryBudgets.filter((b) => b.utilization > 100);
    if (exceeded.length > 0) {
      insights.push({
        id: 'budget-alert',
        tone: 'critical',
        title: `${exceeded.length} category ${exceeded.length === 1 ? 'budget' : 'budgets'} exceeded`,
        detail: `${exceeded.map((b) => b.category).join(', ')} crossed the allocated monthly limit.`,
      });
    } else {
      insights.push({
        id: 'budget-alert',
        tone: util >= 90 ? 'critical' : util >= 70 ? 'warning' : 'positive',
        title: `You have used ${util.toFixed(0)}% of your monthly budget`,
        detail:
          budgetMetrics.summary.totalRemaining >= 0
            ? `${formatCurrency(budgetMetrics.summary.totalRemaining, currency)} remaining for the rest of the month.`
            : `Budget exceeded by ${formatCurrency(Math.abs(budgetMetrics.summary.totalRemaining), currency)}.`,
      });
    }
  }

  // 5. Fallback if empty month
  if (insights.length === 0) {
    insights.push({
      id: 'empty-state',
      tone: 'info',
      title: 'Add transactions to unlock personalized insights',
      detail: 'Once you record income and expenses for this month, spending trends and alerts will appear here.',
    });
  }

  return insights;
}
