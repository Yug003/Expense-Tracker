import { useLocation } from 'react-router-dom';
import {
  Menu,
  Plus,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Button from '../common/Button';
import { useExpenses } from '../../hooks/useExpenses';
import { getMonthLabel } from '../../utils/formatters';

const PAGE_META = {
  '/': {
    title: 'Financial Overview',
    subtitle: 'Monitor your cash flow, budgets, and monthly savings at a glance.',
  },
  '/transactions': {
    title: 'Transactions',
    subtitle: 'Search, filter, categorize, and manage all income and expenses.',
  },
  '/budgets': {
    title: 'Budget Management',
    subtitle: 'Set monthly category spending limits and track utilization alerts.',
  },
  '/analytics': {
    title: 'Financial Analytics',
    subtitle: 'Explore spending trends, category distribution, and local insights.',
  },
  '/settings': {
    title: 'Settings & Data',
    subtitle: 'Customize currency, appearance, profile, and JSON backups.',
  },
};

export default function Header({ onOpenMobileMenu, onOpenAddTransaction }) {
  const { pathname } = useLocation();
  const { preferences, toggleTheme, selectedPeriod, setSelectedPeriod } = useExpenses();

  const meta = PAGE_META[pathname] || PAGE_META['/'];
  const monthLabel = getMonthLabel(selectedPeriod.month, selectedPeriod.year);

  const shiftMonth = (delta) => {
    const nextDate = new Date(selectedPeriod.year, selectedPeriod.month - 1 + delta, 1);
    setSelectedPeriod({
      month: nextDate.getMonth() + 1,
      year: nextDate.getFullYear(),
    });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Month Switcher */}
        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[96px] px-2 text-center text-xs font-semibold text-slate-700 sm:min-w-[118px] dark:text-slate-200">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            preferences.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          title={preferences.theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {preferences.theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        {/* Quick Add Transaction CTA */}
        <Button size="sm" onClick={() => onOpenAddTransaction('expense')}>
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Transaction</span>
        </Button>
      </div>
    </header>
  );
}
