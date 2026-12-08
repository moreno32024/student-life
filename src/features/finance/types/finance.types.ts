export type TransactionType = 'ingreso' | 'gasto';

export type BudgetPeriod = 'semanal' | 'quincenal' | 'mensual';

export type TransactionTypeFilter = 'todos' | TransactionType;

export interface FinancialTransaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  transaction_date: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  transaction_date: string;
}

export interface UpdateTransactionInput {
  type?: TransactionType;
  amount?: number;
  category?: string;
  description?: string;
  transaction_date?: string;
}

export interface StudentBudget {
  id: string;
  user_id: string;
  limit_amount: number;
  period: BudgetPeriod;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpsertBudgetInput {
  limit_amount: number;
  period: BudgetPeriod;
}

export interface FinanceCategoryOption {
  id: string;
  label: string;
  emoji: string;
  color: string;
  appliesTo: TransactionType;
}

export const INCOME_CATEGORIES: FinanceCategoryOption[] = [
  { id: 'mesada', label: 'Mesada / Familia', emoji: '🏠', color: '#10B981', appliesTo: 'ingreso' },
  { id: 'beca', label: 'Beca / Subsidio', emoji: '🎓', color: '#2563EB', appliesTo: 'ingreso' },
  { id: 'trabajo', label: 'Trabajo / Monitoría', emoji: '💼', color: '#0EA5E9', appliesTo: 'ingreso' },
  { id: 'freelance', label: 'Freelance / Ventas', emoji: '💻', color: '#6366F1', appliesTo: 'ingreso' },
  { id: 'otro_ingreso', label: 'Otro ingreso', emoji: '✨', color: '#14B8A6', appliesTo: 'ingreso' },
];

export const EXPENSE_CATEGORIES: FinanceCategoryOption[] = [
  { id: 'alimentacion', label: 'Alimentación', emoji: '🍽️', color: '#F59E0B', appliesTo: 'gasto' },
  { id: 'transporte', label: 'Transporte', emoji: '🚌', color: '#0EA5E9', appliesTo: 'gasto' },
  { id: 'materiales', label: 'Copias y Materiales', emoji: '📚', color: '#2563EB', appliesTo: 'gasto' },
  { id: 'vivienda', label: 'Arriendo / Servicios', emoji: '🏡', color: '#6366F1', appliesTo: 'gasto' },
  { id: 'ocio', label: 'Ocio / Salidas', emoji: '🎮', color: '#EC4899', appliesTo: 'gasto' },
  { id: 'salud', label: 'Salud / Personal', emoji: '💊', color: '#10B981', appliesTo: 'gasto' },
  { id: 'otro_gasto', label: 'Otro gasto', emoji: '🧾', color: '#64748B', appliesTo: 'gasto' },
];

export const ALL_FINANCE_CATEGORIES: FinanceCategoryOption[] = [
  ...INCOME_CATEGORIES,
  ...EXPENSE_CATEGORIES,
];

export function getCategoryMeta(categoryId: string): FinanceCategoryOption {
  return (
    ALL_FINANCE_CATEGORIES.find((c) => c.id === categoryId) ?? {
      id: categoryId,
      label: categoryId,
      emoji: '💳',
      color: '#64748B',
      appliesTo: 'gasto',
    }
  );
}

export const BUDGET_PERIOD_OPTIONS: Array<{
  value: BudgetPeriod;
  label: string;
  description: string;
}> = [
  { value: 'semanal', label: 'Semanal', description: 'Últimos 7 días (Lun–Dom)' },
  { value: 'quincenal', label: 'Quincenal', description: 'Quincena actual (1–15 o 16–fin)' },
  { value: 'mensual', label: 'Mensual', description: 'Mes calendario actual' },
];
