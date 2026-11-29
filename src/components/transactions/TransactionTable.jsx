import { ArrowUpDown, ChevronLeft, ChevronRight, Receipt } from 'lucide-react';
import TransactionItem from './TransactionItem';
import Button from '../common/Button';

export default function TransactionTable({
  transactions,
  totalCount,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  sortBy,
  onToggleSort,
  currency,
  dateFormat,
  onEdit,
  onDelete,
  onAddNew,
}) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          <Receipt className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          No matching transactions found
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          Try adjusting your search or filter criteria, or record a new transaction.
        </p>
        {onAddNew && (
          <Button size="sm" className="mt-4" onClick={onAddNew}>
            Add Transaction
          </Button>
        )}
      </div>
    );
  }

  const startIdx = (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalCount);

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200/80 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <th className="py-3 pl-4 pr-3">Title</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onToggleSort('date')}
                    className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Date</span>
                    <ArrowUpDown
                      className={`h-3 w-3 ${
                        sortBy.startsWith('date') ? 'text-indigo-600 dark:text-indigo-400' : ''
                      }`}
                    />
                  </button>
                </th>
                <th className="px-3 py-3">Payment Method</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onToggleSort('amount')}
                    className="inline-flex items-center justify-end gap-1 font-semibold uppercase tracking-wider hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Amount</span>
                    <ArrowUpDown
                      className={`h-3 w-3 ${
                        sortBy.startsWith('amount') ? 'text-indigo-600 dark:text-indigo-400' : ''
                      }`}
                    />
                  </button>
                </th>
                <th className="py-3 pl-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  currency={currency}
                  dateFormat={dateFormat}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  variant="row"
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {transactions.map((tx) => (
          <TransactionItem
            key={tx.id}
            transaction={tx}
            currency={currency}
            dateFormat={dateFormat}
            onEdit={onEdit}
            onDelete={onDelete}
            variant="card"
          />
        ))}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs text-slate-600 sm:flex-row dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <p>
          Showing <span className="font-semibold text-slate-900 dark:text-white">{startIdx}</span>–
          <span className="font-semibold text-slate-900 dark:text-white">{endIdx}</span> of{' '}
          <span className="font-semibold text-slate-900 dark:text-white">{totalCount}</span>{' '}
          transactions
        </p>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="xs"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </Button>

          <span className="px-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            variant="outline"
            size="xs"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
