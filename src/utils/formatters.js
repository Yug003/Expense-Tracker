import { format, isValid, parseISO } from 'date-fns';

export const CURRENCY_CONFIG = {
  INR: { symbol: '₹', locale: 'en-IN', code: 'INR', label: 'Indian Rupee (₹)' },
  USD: { symbol: '$', locale: 'en-US', code: 'USD', label: 'US Dollar ($)' },
  EUR: { symbol: '€', locale: 'de-DE', code: 'EUR', label: 'Euro (€)' },
  GBP: { symbol: '£', locale: 'en-GB', code: 'GBP', label: 'British Pound (£)' },
};

export const DATE_FORMATS = [
  { value: 'MMM dd, yyyy', label: 'Nov 28, 2026' },
  { value: 'dd/MM/yyyy', label: '28/11/2026' },
  { value: 'MM/dd/yyyy', label: '11/28/2026' },
  { value: 'yyyy-MM-dd', label: '2026-11-28' },
];

export function formatCurrency(amount, currencyCode = 'INR', options = {}) {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const config = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.INR;
  const { compact = false, showSign = false } = options;

  try {
    const absValue = Math.abs(safeAmount);
    const formatted = new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.code,
      notation: compact ? 'compact' : 'standard',
      maximumFractionDigits: absValue % 1 === 0 ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(absValue);

    if (safeAmount < 0) return `-${formatted}`;
    if (showSign && safeAmount > 0) return `+${formatted}`;
    return formatted;
  } catch {
    const sign = safeAmount < 0 ? '-' : showSign && safeAmount > 0 ? '+' : '';
    return `${sign}${config.symbol}${Math.abs(safeAmount).toLocaleString()}`;
  }
}

export function formatDate(dateInput, dateFormat = 'MMM dd, yyyy') {
  if (!dateInput) return '—';
  try {
    const parsed = typeof dateInput === 'string' ? parseISO(dateInput) : new Date(dateInput);
    if (!isValid(parsed)) return String(dateInput);
    return format(parsed, dateFormat);
  } catch {
    return String(dateInput);
  }
}

export function formatPercentage(value, decimals = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0%';
  return `${num.toFixed(decimals).replace(/\.0$/, '')}%`;
}

export function getMonthLabel(month, year) {
  const date = new Date(year, month - 1, 1);
  return isValid(date) ? format(date, 'MMMM yyyy') : `${month}/${year}`;
}
