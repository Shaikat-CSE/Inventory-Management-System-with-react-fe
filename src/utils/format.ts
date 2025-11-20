export const toNumber = (value: unknown, fallback: number = 0): number => {
  if (typeof value === 'number') return value;
  const parsed = parseFloat(String(value ?? ''));
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const formatCurrency = (value: unknown, currency: string = 'USD'): string => {
  const num = toNumber(value, 0);
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `$${num.toFixed(2)}`;
  }
};

export const formatPercent = (value: unknown, fractionDigits: number = 1): string => {
  const num = toNumber(value, 0);
  return `${num.toFixed(fractionDigits)}%`;
};


