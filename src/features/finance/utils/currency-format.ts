import { BudgetPeriod } from '../types/finance.types';

/**
 * Formats a numeric amount into Colombian Pesos style: "$ 50.000" or "-$ 12.500".
 */
export function formatCOP(amount: number, showSign = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const isNegative = safe < 0;
  const rounded = Math.round(Math.abs(safe));
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  if (isNegative) return `-$ ${formatted}`;
  if (showSign && rounded > 0) return `+$ ${formatted}`;
  return `$ ${formatted}`;
}

/**
 * Parses user currency input (supports digits, dots/commas as thousand separators).
 */
export function parseAmountInput(raw: string): number {
  const digitsOnly = raw.replace(/[^0-9]/g, '');
  if (!digitsOnly) return 0;
  const parsed = Number(digitsOnly);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Formats raw numeric string with thousand dots for live input display.
 */
export function formatAmountInputDisplay(raw: string): string {
  const digitsOnly = raw.replace(/[^0-9]/g, '');
  if (!digitsOnly) return '';
  return digitsOnly.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Returns local start/end Date bounds for the selected budget period.
 */
export function getBudgetPeriodBounds(
  period: BudgetPeriod,
  referenceDate: Date = new Date()
): { start: Date; end: Date; label: string } {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const day = referenceDate.getDate();

  if (period === 'semanal') {
    const dayOfWeek = referenceDate.getDay(); // 0 = Sun, 1 = Mon...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const start = new Date(year, month, day + diffToMonday, 0, 0, 0, 0);
    const end = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + 6,
      23,
      59,
      59,
      999
    );
    return { start, end, label: 'Esta semana' };
  }

  if (period === 'quincenal') {
    if (day <= 15) {
      return {
        start: new Date(year, month, 1, 0, 0, 0, 0),
        end: new Date(year, month, 15, 23, 59, 59, 999),
        label: '1ª quincena del mes',
      };
    }
    return {
      start: new Date(year, month, 16, 0, 0, 0, 0),
      end: new Date(year, month + 1, 0, 23, 59, 59, 999),
      label: '2ª quincena del mes',
    };
  }

  return {
    start: new Date(year, month, 1, 0, 0, 0, 0),
    end: new Date(year, month + 1, 0, 23, 59, 59, 999),
    label: 'Este mes',
  };
}
