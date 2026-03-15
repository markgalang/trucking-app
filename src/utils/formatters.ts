import { format, isValid, parseISO } from 'date-fns';

const currencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
});

const preciseCurrencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactCurrencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatCurrency(value: number, precise = false) {
  return precise ? preciseCurrencyFormatter.format(value) : currencyFormatter.format(value);
}

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function formatCompactCurrency(value: number) {
  return compactCurrencyFormatter.format(value);
}

export function formatDate(value?: string, pattern = 'MMM d, yyyy') {
  if (!value) {
    return 'Not set';
  }

  const parsed = parseISO(value);
  return isValid(parsed) ? format(parsed, pattern) : 'Invalid date';
}

export function formatDateShort(value?: string) {
  return formatDate(value, 'MMM d');
}

export function toInputDate(value?: string) {
  if (!value) {
    return '';
  }

  const parsed = parseISO(value);
  return isValid(parsed) ? format(parsed, 'yyyy-MM-dd') : '';
}

export function fromInputDate(value: string) {
  return new Date(`${value}T12:00:00`).toISOString();
}
