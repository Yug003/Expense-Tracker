import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import Card from '../common/Card';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

export default function ExpenseBreakdown({ breakdown, currency }) {
  const totalExpenses = breakdown.reduce((sum, item) => sum + item.amount, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const item = payload[0].payload;
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
        <p className="font-semibold text-slate-900 dark:text-white">{item.category}</p>
        <p className="mt-0.5 text-slate-600 tabular-nums dark:text-slate-300">
          {formatCurrency(item.amount, currency)} ({formatPercentage(item.percentage)})
        </p>
      </div>
    );
  };

  return (
    <Card className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Expense Breakdown
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Spending distribution by category
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
          {formatCurrency(totalExpenses, currency)}
        </span>
      </div>

      {breakdown.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-12 text-center text-xs text-slate-500 dark:text-slate-400">
          No expenses recorded for this month yet.
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-1 items-center gap-4 sm:grid-cols-12">
          <div className="h-52 w-full min-w-0 sm:col-span-5">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdown}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                >
                  {breakdown.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1 sm:col-span-7">
            {breakdown.map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                    {item.category}
                  </span>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(item.amount, currency)}
                  </span>
                  <span className="ml-1.5 text-slate-400">
                    ({formatPercentage(item.percentage, 0)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
