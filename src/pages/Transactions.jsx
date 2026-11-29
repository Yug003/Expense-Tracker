import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionTable from '../components/transactions/TransactionTable';
import { useExpenses } from '../hooks/useExpenses';
import { calculatePeriodTotals } from '../utils/calculations';
import { formatCurrency } from '../utils/formatters';
import { exportTransactionsToCSV } from '../utils/exportCSV';

const INITIAL_FILTERS = {
  search: '',
  category: 'all',
  type: 'all',
  dateFrom: '',
  dateTo: '',
  sortBy: 'date-desc',
};

const PAGE_SIZE = 8;

export default function Transactions() {
  const { openAddTransaction, openEditTransaction } = useOutletContext();
  const { transactions, deleteTransaction, preferences } = useExpenses();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setCurrentPage(1);
  };

  const handleToggleSort = (column) => {
    setFilters((prev) => {
      const nextSort =
        prev.sortBy === `${column}-desc` ? `${column}-asc` : `${column}-desc`;
      return { ...prev, sortBy: nextSort };
    });
    setCurrentPage(1);
  };

  const filteredTransactions = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const matched = transactions.filter((tx) => {
      if (query) {
        const hay = `${tx.title} ${tx.description || ''} ${tx.category}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      if (filters.type !== 'all' && tx.type !== filters.type) return false;
      if (filters.category !== 'all' && tx.category !== filters.category) return false;
      if (filters.dateFrom && tx.date < filters.dateFrom) return false;
      if (filters.dateTo && tx.date > filters.dateTo) return false;
      return true;
    });

    matched.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date-asc':
          return a.date.localeCompare(b.date);
        case 'amount-desc':
          return Number(b.amount) - Number(a.amount);
        case 'amount-asc':
          return Number(a.amount) - Number(b.amount);
        case 'date-desc':
        default:
          return b.date.localeCompare(a.date);
      }
    });

    return matched;
  }, [transactions, filters]);

  const totals = useMemo(
    () => calculatePeriodTotals(filteredTransactions),
    [filteredTransactions]
  );

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTransactions = filteredTransactions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleExportFiltered = () => {
    if (filteredTransactions.length === 0) {
      toast.error('No transactions available to export');
      return;
    }
    exportTransactionsToCSV(
      filteredTransactions,
      `transactions-${new Date().toISOString().slice(0, 10)}.csv`
    );
    toast.success(`Exported ${filteredTransactions.length} transactions to CSV`);
  };

  return (
    <div className="space-y-5">
      {/* Top Action & Summary Strip */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500 dark:text-slate-400">Income: </span>
            <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatCurrency(totals.totalIncome, preferences.currency)}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500 dark:text-slate-400">Expenses: </span>
            <span className="font-semibold text-red-600 tabular-nums dark:text-red-400">
              {formatCurrency(totals.totalExpenses, preferences.currency)}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-slate-500 dark:text-slate-400">Net: </span>
            <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
              {formatCurrency(totals.netBalance, preferences.currency)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={handleExportFiltered}>
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
          <Button size="sm" onClick={() => openAddTransaction('expense')}>
            <Plus className="h-4 w-4" />
            <span>New Transaction</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <TransactionFilters
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />
      </Card>

      {/* Transactions Table */}
      <TransactionTable
        transactions={paginatedTransactions}
        totalCount={filteredTransactions.length}
        currentPage={safePage}
        totalPages={totalPages}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
        sortBy={filters.sortBy}
        onToggleSort={handleToggleSort}
        currency={preferences.currency}
        dateFormat={preferences.dateFormat}
        onEdit={openEditTransaction}
        onDelete={setDeleteTarget}
        onAddNew={() => openAddTransaction('expense')}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTransaction(deleteTarget.id);
          }
        }}
        title="Delete Transaction"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" (${formatCurrency(deleteTarget.amount, preferences.currency)})? This will immediately recalculate your balances and budgets.`
            : ''
        }
        confirmLabel="Delete Transaction"
      />
    </div>
  );
}
