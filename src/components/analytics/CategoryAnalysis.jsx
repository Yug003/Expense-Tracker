import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

export default function CategoryAnalysis({
  currentBreakdown,
  previousBreakdown,
  currency,
}) {
  const prevMap = new Map(previousBreakdown.map((item) => [item.category, item.amount]));
  const totalSpent = currentBreakdown.reduce((sum, item) => sum + item.amount, 0);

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
    <Card className="h-full">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Category Analysis
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Distribution & comparison against previous month
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
          Total: {formatCurrency(totalSpent, currency)}
        </span>
      </div>

      {currentBreakdown.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
          No expense transactions in this month to analyze.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="h-56 w-full min-w-0 md:col-span-5">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={currentBreakdown}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {currentBreakdown.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3 md:col-span-7">
            {currentBreakdown.map((item) => {
              const prevAmt = prevMap.get(item.category) || 0;
              const diff = item.amount - prevAmt;
              const diffPct = prevAmt > 0 ? (diff / prevAmt) * 100 : null;

              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {item.category}
                      </span>
                      <span className="text-slate-400">({item.count})</span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 whitespace-nowrap tabular-nums">
                      {diffPct !== null && (
                        <span
                          className={`text-[11px] font-medium whitespace-nowrap ${
                            diff > 0
                              ? 'text-red-600 dark:text-red-400'
                              : diff < 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400'
                          }`}
                        >
                          {diff > 0 ? '+' : ''}
                          {diffPct.toFixed(0)}% vs last mo
                        </span>
                      )}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(item.amount, currency)}
                      </span>
                      <span className="w-10 text-right text-slate-500">
                        {formatPercentage(item.percentage, 0)}
                      </span>
                    </div>
                  </div>
                  <ProgressBar
                    value={item.percentage}
                    barClass="bg-indigo-600 dark:bg-indigo-500"
                    heightClass="h-1.5"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}
