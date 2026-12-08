import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useFinanceStore } from '../store/useFinanceStore';
import {
  ALL_FINANCE_CATEGORIES,
  TransactionTypeFilter,
} from '../types/finance.types';
import { getBudgetPeriodBounds } from '../utils/currency-format';

export type BudgetAlertLevel = 'none' | 'ok' | 'warning' | 'exceeded';

export function useFinance() {
  const userId = useAuthStore((s) => s.user?.id ?? null);

  const transactions = useFinanceStore((s) => s.transactions);
  const budget = useFinanceStore((s) => s.budget);
  const loadedUserId = useFinanceStore((s) => s.loadedUserId);
  const isLoading = useFinanceStore((s) => s.isLoading);
  const isSubmitting = useFinanceStore((s) => s.isSubmitting);
  const error = useFinanceStore((s) => s.error);
  const fetchFinanceData = useFinanceStore((s) => s.fetchFinanceData);
  const reset = useFinanceStore((s) => s.reset);

  const [typeFilter, setTypeFilter] = useState<TransactionTypeFilter>('todos');
  const [categoryFilter, setCategoryFilter] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!userId) {
      if (loadedUserId !== null) {
        reset();
      }
      return;
    }

    if (loadedUserId !== userId) {
      fetchFinanceData(userId, true);
    }
  }, [userId, loadedUserId, fetchFinanceData, reset]);

  const refresh = useCallback(async () => {
    if (!userId) return;
    await fetchFinanceData(userId, true);
  }, [userId, fetchFinanceData]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'todos' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'todas' && tx.category !== categoryFilter) {
        return false;
      }
      if (query) {
        const matchDesc = tx.description.toLowerCase().includes(query);
        const matchCat = tx.category.toLowerCase().includes(query);
        if (!matchDesc && !matchCat) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, searchQuery]);

  const availableCategories = useMemo(() => {
    const usedIds = new Set(
      transactions
        .filter((tx) => typeFilter === 'todos' || tx.type === typeFilter)
        .map((tx) => tx.category)
    );
    return ALL_FINANCE_CATEGORIES.filter((c) => usedIds.has(c.id));
  }, [transactions, typeFilter]);

  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;

    for (const tx of transactions) {
      if (tx.type === 'ingreso') {
        totalIncome += tx.amount;
      } else {
        totalExpenses += tx.amount;
      }
    }

    const availableBalance = totalIncome - totalExpenses;

    if (!budget) {
      return {
        totalIncome,
        totalExpenses,
        availableBalance,
        budgetStatus: {
          hasBudget: false as const,
          alertLevel: 'none' as BudgetAlertLevel,
          spentInPeriod: 0,
          limitAmount: 0,
          remainingAmount: 0,
          usagePercent: 0,
          periodLabel: '',
        },
      };
    }

    const bounds = getBudgetPeriodBounds(budget.period);
    let spentInPeriod = 0;
    for (const tx of transactions) {
      if (tx.type !== 'gasto') continue;
      const ts = new Date(tx.transaction_date).getTime();
      if (ts >= bounds.start.getTime() && ts <= bounds.end.getTime()) {
        spentInPeriod += tx.amount;
      }
    }

    const rawPercent =
      budget.limit_amount > 0 ? (spentInPeriod / budget.limit_amount) * 100 : 0;
    const usagePercent = Math.round(rawPercent);
    const remainingAmount = budget.limit_amount - spentInPeriod;

    let alertLevel: BudgetAlertLevel = 'ok';
    if (rawPercent >= 100) {
      alertLevel = 'exceeded';
    } else if (rawPercent >= 80) {
      alertLevel = 'warning';
    }

    return {
      totalIncome,
      totalExpenses,
      availableBalance,
      budgetStatus: {
        hasBudget: true as const,
        alertLevel,
        spentInPeriod,
        limitAmount: budget.limit_amount,
        remainingAmount,
        usagePercent,
        periodLabel: bounds.label,
        period: budget.period,
      },
    };
  }, [transactions, budget]);

  return {
    userId,
    transactions,
    filteredTransactions,
    availableCategories,
    budget,
    summary,
    isLoading,
    isSubmitting,
    error,
    typeFilter,
    setTypeFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    refresh,
  };
}
