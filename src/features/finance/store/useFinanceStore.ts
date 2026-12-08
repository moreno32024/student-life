import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import {
  createFinancialTransaction,
  deleteFinancialTransaction,
  getActiveBudget,
  listFinancialTransactions,
  updateFinancialTransaction,
  upsertActiveBudget,
} from '../services/finance.service';
import {
  CreateTransactionInput,
  FinancialTransaction,
  StudentBudget,
  UpdateTransactionInput,
  UpsertBudgetInput,
} from '../types/finance.types';

interface FinanceActionResult {
  ok: boolean;
  error?: string;
}

interface FinanceState {
  transactions: FinancialTransaction[];
  budget: StudentBudget | null;
  loadedUserId: string | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  fetchFinanceData: (userId: string, force?: boolean) => Promise<void>;
  addTransaction: (
    userId: string,
    input: CreateTransactionInput
  ) => Promise<FinanceActionResult>;
  editTransaction: (
    userId: string,
    txId: string,
    input: UpdateTransactionInput
  ) => Promise<FinanceActionResult>;
  removeTransaction: (
    userId: string,
    txId: string
  ) => Promise<FinanceActionResult>;
  saveBudget: (
    userId: string,
    input: UpsertBudgetInput
  ) => Promise<FinanceActionResult>;
  reset: () => void;
}

function sortTransactionsDesc(
  items: FinancialTransaction[]
): FinancialTransaction[] {
  return [...items].sort(
    (a, b) =>
      new Date(b.transaction_date).getTime() -
      new Date(a.transaction_date).getTime()
  );
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: [],
  budget: null,
  loadedUserId: null,
  isLoading: false,
  isSubmitting: false,
  error: null,

  fetchFinanceData: async (userId, force = false) => {
    if (!userId) return;
    if (!force && get().loadedUserId === userId && get().isLoading) return;

    set({ isLoading: true, error: null });
    try {
      const [transactions, budget] = await Promise.all([
        listFinancialTransactions(userId),
        getActiveBudget(userId),
      ]);

      set({
        transactions: sortTransactionsDesc(transactions),
        budget,
        loadedUserId: userId,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo cargar tu información financiera.',
      });
    }
  },

  addTransaction: async (userId, input) => {
    set({ isSubmitting: true, error: null });
    try {
      const created = await createFinancialTransaction(userId, input);
      set((state) => ({
        transactions: sortTransactionsDesc([created, ...state.transactions]),
        loadedUserId: userId,
      }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo guardar el movimiento.',
      };
    } finally {
      set({ isSubmitting: false });
    }
  },

  editTransaction: async (userId, txId, input) => {
    set({ isSubmitting: true, error: null });
    try {
      const updated = await updateFinancialTransaction(userId, txId, input);
      set((state) => ({
        transactions: sortTransactionsDesc(
          state.transactions.map((t) => (t.id === txId ? updated : t))
        ),
      }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo actualizar el movimiento.',
      };
    } finally {
      set({ isSubmitting: false });
    }
  },

  removeTransaction: async (userId, txId) => {
    set({ isSubmitting: true, error: null });
    try {
      await deleteFinancialTransaction(userId, txId);
      set((state) => ({
        transactions: state.transactions.filter((t) => t.id !== txId),
      }));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo eliminar el movimiento.',
      };
    } finally {
      set({ isSubmitting: false });
    }
  },

  saveBudget: async (userId, input) => {
    set({ isSubmitting: true, error: null });
    try {
      const existingId = get().budget?.id ?? null;
      const saved = await upsertActiveBudget(userId, input, existingId);
      set({ budget: saved, loadedUserId: userId });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo guardar el presupuesto.',
      };
    } finally {
      set({ isSubmitting: false });
    }
  },

  reset: () => {
    set({
      transactions: [],
      budget: null,
      loadedUserId: null,
      isLoading: false,
      isSubmitting: false,
      error: null,
    });
  },
}));
