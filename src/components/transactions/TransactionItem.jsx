import { Pencil, Trash2, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { CATEGORY_COLORS } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function TransactionItem({
  transaction,
  currency,
  dateFormat,
  onEdit,
  onDelete,
  variant = 'row',
}) {
  const isIncome = transaction.type === 'income';
  const catColor = CATEGORY_COLORS[transaction.category] || '#64748B';

  if (variant === 'card') {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {transaction.title}
            </p>
            {transaction.description && (
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {transaction.description}
              </p>
            )}
          </div>
          <span
            className={`shrink-0 text-sm font-semibold tabular-nums ${
              isIncome
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {isIncome ? '+' : '-'}
            {formatCurrency(transaction.amount, currency)}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: catColor }}
              />
              {transaction.category}
            </span>
            <span>{formatDate(transaction.date, dateFormat)}</span>
            <span>• {transaction.paymentMethod}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(transaction)}
              aria-label={`Edit ${transaction.title}`}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(transaction)}
              aria-label={`Delete ${transaction.title}`}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <tr className="group border-b border-slate-100 transition-colors hover:bg-slate-50/70 last:border-b-0 dark:border-slate-800/80 dark:hover:bg-slate-800/40">
      <td className="py-3.5 pl-4 pr-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              isIncome
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400'
                : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
            }`}
          >
            {isIncome ? (
              <ArrowDownLeft className="h-4 w-4" />
            ) : (
              <ArrowUpRight className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0 max-w-[240px]">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
              {transaction.title}
            </p>
            {transaction.description && (
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {transaction.description}
              </p>
            )}
          </div>
        </div>
      </td>

      <td className="px-3 py-3.5 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: catColor }}
          />
          {transaction.category}
        </span>
      </td>

      <td className="px-3 py-3.5 text-sm text-slate-600 whitespace-nowrap dark:text-slate-300">
        {formatDate(transaction.date, dateFormat)}
      </td>

      <td className="px-3 py-3.5 text-xs font-medium text-slate-600 whitespace-nowrap dark:text-slate-400">
        {transaction.paymentMethod}
      </td>

      <td className="px-3 py-3.5 whitespace-nowrap">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
            isIncome
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
              : 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400'
          }`}
        >
          {transaction.type}
        </span>
      </td>

      <td
        className={`px-3 py-3.5 text-right text-sm font-semibold tabular-nums whitespace-nowrap ${
          isIncome
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-red-600 dark:text-red-400'
        }`}
      >
        {isIncome ? '+' : '-'}
        {formatCurrency(transaction.amount, currency)}
      </td>

      <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onEdit(transaction)}
            aria-label={`Edit ${transaction.title}`}
            title="Edit transaction"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-400"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(transaction)}
            aria-label={`Delete ${transaction.title}`}
            title="Delete transaction"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
