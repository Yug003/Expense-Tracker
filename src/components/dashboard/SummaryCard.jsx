import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Card from '../common/Card';
import { formatCurrency } from '../../utils/formatters';

export default function SummaryCard({
  title,
  value,
  currency,
  change,
  subtitle,
  icon: Icon,
  accentColor = 'indigo',
  invertTrendColor = false,
}) {
  const accentStyles = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  };

  const renderTrend = () => {
    if (!change) return null;
    const { percent, hasBaseline, direction } = change;

    if (!hasBaseline) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          New this month
        </span>
      );
    }

    const isPositive = direction === 'up';
    const isNegative = direction === 'down';
    const isGood = invertTrendColor ? isNegative : isPositive;
    const isBad = invertTrendColor ? isPositive : isNegative;

    const pillClass = isGood
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
      : isBad
        ? 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-400'
        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

    const TrendIcon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus;
    const formattedPct = `${percent > 0 ? '+' : ''}${percent.toFixed(1)}%`;

    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${pillClass}`}>
        <TrendIcon className="h-3 w-3" />
        {formattedPct}
      </span>
    );
  };

  return (
    <Card className="transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {formatCurrency(value, currency)}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            accentStyles[accentColor] || accentStyles.indigo
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {renderTrend()}
        <span className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</span>
      </div>
    </Card>
  );
}
