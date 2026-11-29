import { Sparkles, TrendingUp, AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import Card from '../common/Card';

const TONE_STYLE = {
  positive: {
    bg: 'bg-emerald-50/80 border-emerald-200/70 dark:bg-emerald-500/10 dark:border-emerald-500/20',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    Icon: TrendingUp,
  },
  warning: {
    bg: 'bg-amber-50/80 border-amber-200/70 dark:bg-amber-500/10 dark:border-amber-500/20',
    iconClass: 'text-amber-600 dark:text-amber-400',
    Icon: AlertTriangle,
  },
  critical: {
    bg: 'bg-red-50/80 border-red-200/70 dark:bg-red-500/10 dark:border-red-500/20',
    iconClass: 'text-red-600 dark:text-red-400',
    Icon: ShieldAlert,
  },
  info: {
    bg: 'bg-indigo-50/70 border-indigo-200/70 dark:bg-indigo-500/10 dark:border-indigo-500/20',
    iconClass: 'text-indigo-600 dark:text-indigo-400',
    Icon: Info,
  },
};

export default function FinancialInsights({ insights }) {
  return (
    <Card className="h-full">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Financial Insights
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rule-based observations derived locally from your ledger
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {insights.map((insight) => {
          const style = TONE_STYLE[insight.tone] || TONE_STYLE.info;
          const Icon = style.Icon;
          return (
            <div
              key={insight.id}
              className={`flex items-start gap-3 rounded-xl border p-3.5 ${style.bg}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {insight.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {insight.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
