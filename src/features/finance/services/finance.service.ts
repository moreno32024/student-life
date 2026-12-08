import { supabase } from '@/shared/lib/supabase';
import {
  CreateTransactionInput,
  FinancialTransaction,
  StudentBudget,
  UpdateTransactionInput,
  UpsertBudgetInput,
} from '../types/finance.types';

const TX_COLUMNS =
  'id, user_id, type, amount, category, description, transaction_date, created_at, updated_at';

const BUDGET_COLUMNS =
  'id, user_id, limit_amount, period, is_active, created_at, updated_at';

function normalizeTransaction(row: Record<string, unknown>): FinancialTransaction {
  return {
    ...(row as unknown as FinancialTransaction),
    amount: Number(row.amount) || 0,
  };
}

function normalizeBudget(row: Record<string, unknown>): StudentBudget {
  return {
    ...(row as unknown as StudentBudget),
    limit_amount: Number(row.limit_amount) || 0,
  };
}

function mapFinanceSupabaseError(error: unknown, fallback: string): Error {
  const err = error as { code?: string; message?: string } | null;
  const code = err?.code ?? '';
  const msg = (err?.message ?? '').toLowerCase();

  if (code === '42P01' || code === 'PGRST205') {
    return new Error(
      'Faltan las tablas financieras en Supabase. Ejecuta la migración del Sprint 3 en el SQL Editor.'
    );
  }
  if (code === '42501') {
    return new Error(
      'Permisos insuficientes en Supabase. Verifica las políticas RLS y los GRANT del Sprint 3.'
    );
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return new Error('Sin conexión con el servidor. Verifica tu internet.');
  }
  if (err?.message) {
    return new Error(err.message);
  }
  return new Error(fallback);
}

export async function listFinancialTransactions(
  userId: string
): Promise<FinancialTransaction[]> {
  const { data, error } = await supabase
    .from('financial_transactions')
    .select(TX_COLUMNS)
    .eq('user_id', userId)
    .order('transaction_date', { ascending: false });

  if (error) {
    throw mapFinanceSupabaseError(
      error,
      'No se pudieron cargar tus movimientos financieros.'
    );
  }

  return (data ?? []).map((row) =>
    normalizeTransaction(row as Record<string, unknown>)
  );
}

export async function createFinancialTransaction(
  userId: string,
  input: CreateTransactionInput
): Promise<FinancialTransaction> {
  const { data, error } = await supabase
    .from('financial_transactions')
    .insert({
      user_id: userId,
      type: input.type,
      amount: input.amount,
      category: input.category,
      description: input.description.trim(),
      transaction_date: input.transaction_date,
    })
    .select(TX_COLUMNS)
    .single();

  if (error) {
    throw mapFinanceSupabaseError(
      error,
      'No se pudo registrar el movimiento.'
    );
  }

  return normalizeTransaction(data as Record<string, unknown>);
}

export async function updateFinancialTransaction(
  userId: string,
  txId: string,
  input: UpdateTransactionInput
): Promise<FinancialTransaction> {
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.type !== undefined) payload.type = input.type;
  if (input.amount !== undefined) payload.amount = input.amount;
  if (input.category !== undefined) payload.category = input.category;
  if (input.description !== undefined) {
    payload.description = input.description.trim();
  }
  if (input.transaction_date !== undefined) {
    payload.transaction_date = input.transaction_date;
  }

  const { data, error } = await supabase
    .from('financial_transactions')
    .update(payload)
    .eq('id', txId)
    .eq('user_id', userId)
    .select(TX_COLUMNS)
    .single();

  if (error) {
    throw mapFinanceSupabaseError(
      error,
      'No se pudo actualizar el movimiento.'
    );
  }

  return normalizeTransaction(data as Record<string, unknown>);
}

export async function deleteFinancialTransaction(
  userId: string,
  txId: string
): Promise<void> {
  const { error } = await supabase
    .from('financial_transactions')
    .delete()
    .eq('id', txId)
    .eq('user_id', userId);

  if (error) {
    throw mapFinanceSupabaseError(
      error,
      'No se pudo eliminar el movimiento.'
    );
  }
}

export async function getActiveBudget(
  userId: string
): Promise<StudentBudget | null> {
  const { data, error } = await supabase
    .from('budgets')
    .select(BUDGET_COLUMNS)
    .eq('user_id', userId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    throw mapFinanceSupabaseError(
      error,
      'No se pudo consultar tu presupuesto.'
    );
  }

  return data ? normalizeBudget(data as Record<string, unknown>) : null;
}

export async function upsertActiveBudget(
  userId: string,
  input: UpsertBudgetInput,
  existingBudgetId?: string | null
): Promise<StudentBudget> {
  if (existingBudgetId) {
    const { data, error } = await supabase
      .from('budgets')
      .update({
        limit_amount: input.limit_amount,
        period: input.period,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingBudgetId)
      .eq('user_id', userId)
      .select(BUDGET_COLUMNS)
      .single();

    if (error) {
      throw mapFinanceSupabaseError(
        error,
        'No se pudo actualizar el presupuesto.'
      );
    }
    return normalizeBudget(data as Record<string, unknown>);
  }

  const { data, error } = await supabase
    .from('budgets')
    .insert({
      user_id: userId,
      limit_amount: input.limit_amount,
      period: input.period,
      is_active: true,
    })
    .select(BUDGET_COLUMNS)
    .single();

  if (error) {
    throw mapFinanceSupabaseError(error, 'No se pudo guardar el presupuesto.');
  }

  return normalizeBudget(data as Record<string, unknown>);
}
