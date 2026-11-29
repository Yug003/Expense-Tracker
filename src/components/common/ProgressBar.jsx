export default function ProgressBar({
  value = 0,
  barClass = 'bg-indigo-600',
  heightClass = 'h-2',
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${heightClass} ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${barClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
