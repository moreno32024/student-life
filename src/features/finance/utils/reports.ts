import {
  FinancialTransaction,
  getCategoryMeta,
} from '../types/finance.types';

export type ReportPeriod = 'semana' | 'quincena' | 'mes' | 'todo';

export const REPORT_PERIOD_OPTIONS: Array<{
  value: ReportPeriod;
  label: string;
}> = [
  { value: 'semana', label: 'Semana' },
  { value: 'quincena', label: 'Quincena' },
  { value: 'mes', label: 'Mes' },
  { value: 'todo', label: 'Todo' },
];

export interface CategoryBreakdownItem {
  categoryId: string;
  label: string;
  emoji: string;
  color: string;
  totalAmount: number;
  count: number;
  percentage: number;
}

export interface PeriodReportSummary {
  period: ReportPeriod;
  periodLabel: string;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  incomeCount: number;
  expenseCount: number;
  expensesByCategory: CategoryBreakdownItem[];
  incomesByCategory: CategoryBreakdownItem[];
}

export function getReportPeriodRange(
  period: ReportPeriod,
  referenceDate: Date = new Date()
): { start: Date | null; end: Date | null; label: string } {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const day = referenceDate.getDate();

  if (period === 'semana') {
    const dayOfWeek = referenceDate.getDay();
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

  if (period === 'quincena') {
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

  if (period === 'mes') {
    return {
      start: new Date(year, month, 1, 0, 0, 0, 0),
      end: new Date(year, month + 1, 0, 23, 59, 59, 999),
      label: 'Este mes',
    };
  }

  return { start: null, end: null, label: 'Historial completo' };
}

function groupByCategory(
  items: FinancialTransaction[],
  grandTotal: number
): CategoryBreakdownItem[] {
  const map = new Map<string, { totalAmount: number; count: number }>();

  for (const tx of items) {
    const existing = map.get(tx.category) ?? { totalAmount: 0, count: 0 };
    existing.totalAmount += tx.amount;
    existing.count += 1;
    map.set(tx.category, existing);
  }

  const result: CategoryBreakdownItem[] = [];
  for (const [categoryId, stats] of map.entries()) {
    const meta = getCategoryMeta(categoryId);
    const percentage =
      grandTotal > 0 ? Math.round((stats.totalAmount / grandTotal) * 100) : 0;
    result.push({
      categoryId,
      label: meta.label,
      emoji: meta.emoji,
      color: meta.color,
      totalAmount: stats.totalAmount,
      count: stats.count,
      percentage,
    });
  }

  return result.sort((a, b) => b.totalAmount - a.totalAmount);
}

export function buildPeriodReportSummary(
  transactions: FinancialTransaction[],
  period: ReportPeriod
): PeriodReportSummary {
  const range = getReportPeriodRange(period);

  const periodTransactions = transactions.filter((tx) => {
    if (!range.start || !range.end) return true;
    const ts = new Date(tx.transaction_date).getTime();
    return ts >= range.start.getTime() && ts <= range.end.getTime();
  });

  const incomes: FinancialTransaction[] = [];
  const expenses: FinancialTransaction[] = [];
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of periodTransactions) {
    if (tx.type === 'ingreso') {
      incomes.push(tx);
      totalIncome += tx.amount;
    } else {
      expenses.push(tx);
      totalExpenses += tx.amount;
    }
  }

  return {
    period,
    periodLabel: range.label,
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    incomeCount: incomes.length,
    expenseCount: expenses.length,
    expensesByCategory: groupByCategory(expenses, totalExpenses),
    incomesByCategory: groupByCategory(incomes, totalIncome),
  };
}
