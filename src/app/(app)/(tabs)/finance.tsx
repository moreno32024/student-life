import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  PieChart,
  Plus,
  Search,
  Wallet,
  X,
} from 'lucide-react-native';
import React, { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyAcademicState } from '@/features/academic/components/EmptyAcademicState';
import { BudgetProgressCard } from '@/features/finance/components/BudgetProgressCard';
import { PeriodSelector } from '@/features/finance/components/PeriodSelector';
import { TransactionCard } from '@/features/finance/components/TransactionCard';
import { useFinance } from '@/features/finance/hooks/useFinance';
import { useFinanceReports } from '@/features/finance/hooks/useFinanceReports';
import {
  FinancialTransaction,
  TransactionType,
  TransactionTypeFilter,
} from '@/features/finance/types/finance.types';
import { formatCOP } from '@/features/finance/utils/currency-format';
import { AnimatedWaveHeader } from '@/shared/components/AnimatedWaveHeader';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { RevealBlock } from '@/shared/components/MotionPrimitives';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

const TYPE_OPTIONS: Array<{ value: TransactionTypeFilter; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'ingreso', label: 'Ingresos' },
  { value: 'gasto', label: 'Gastos' },
];

export default function FinanceScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    transactions,
    filteredTransactions,
    availableCategories,
    summary,
    isLoading,
    error,
    typeFilter,
    setTypeFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    refresh,
  } = useFinance();
  const { period, setPeriod, report } = useFinanceReports('todo');

  const openCreateTransaction = useCallback(
    (type: TransactionType) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      router.push({
        pathname: '/(app)/transaction-form',
        params: { type },
      });
    },
    [router]
  );

  const openEditTransaction = useCallback(
    (tx: FinancialTransaction) => {
      router.push({
        pathname: '/(app)/transaction-form',
        params: { id: tx.id },
      });
    },
    [router]
  );

  const openBudgetModal = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push('/(app)/budget-form');
  }, [router]);

  const openReports = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push('/(app)/finance-reports');
  }, [router]);

  const renderItem = useCallback(
    ({ item }: { item: FinancialTransaction }) => (
      <TransactionCard transaction={item} onPress={openEditTransaction} />
    ),
    [openEditTransaction]
  );

  const keyExtractor = useCallback((item: FinancialTransaction) => item.id, []);

  const balanceColor = report.balance < 0 ? colors.error : colors.text;

  const listHeader = (
    <View style={styles.listHeaderWrap}>
      {error ? <FeedbackBanner type="error" message={error} /> : null}

      <RevealBlock
        delay={40}
        style={[
          styles.heroCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.balanceHeader}>
          <View>
            <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>
              Dinero disponible · {report.periodLabel}
            </Text>
          </View>
          <View
            style={[
              styles.walletBadge,
              { backgroundColor: colors.accentSoft },
            ]}
          >
            <Wallet size={15} color={colors.primary} />
          </View>
        </View>

        <Text style={[styles.balanceAmount, { color: balanceColor }]}>
          {formatCOP(report.balance)}
        </Text>

        <PeriodSelector value={period} onChange={setPeriod} />

        <View style={styles.totalsRow}>
          <View
            style={[
              styles.totalPill,
              {
                backgroundColor: colors.successSoft,
                borderColor: colors.success,
              },
            ]}
          >
            <ArrowDownLeft size={14} color={colors.success} />
            <View>
              <Text style={[styles.totalHint, { color: colors.success }]}>
                Ingresos
              </Text>
              <Text style={[styles.totalValue, { color: colors.success }]}>
                {formatCOP(report.totalIncome)}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.totalPill,
              {
                backgroundColor: colors.errorSoft,
                borderColor: colors.error,
              },
            ]}
          >
            <ArrowUpRight size={14} color={colors.error} />
            <View>
              <Text style={[styles.totalHint, { color: colors.error }]}>
                Gastos
              </Text>
              <Text style={[styles.totalValue, { color: colors.error }]}>
                {formatCOP(report.totalExpenses)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.quickActionsRow}>
          <Pressable
            onPress={() => openCreateTransaction('ingreso')}
            accessibilityRole="button"
            accessibilityLabel="Registrar ingreso"
            style={({ pressed }) => [
              styles.quickActionBtn,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Plus size={17} color="#FFFFFF" strokeWidth={2.6} />
            <Text style={styles.quickActionPrimaryText}>Ingreso</Text>
          </Pressable>

          <Pressable
            onPress={() => openCreateTransaction('gasto')}
            accessibilityRole="button"
            accessibilityLabel="Registrar gasto"
            style={({ pressed }) => [
              styles.quickActionBtn,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <ArrowUpRight size={17} color={colors.error} strokeWidth={2.4} />
            <Text style={[styles.quickActionSecText, { color: colors.text }]}>
              Gasto
            </Text>
          </Pressable>
        </View>
      </RevealBlock>

      <BudgetProgressCard
        hasBudget={summary.budgetStatus.hasBudget}
        alertLevel={summary.budgetStatus.alertLevel}
        spentInPeriod={summary.budgetStatus.spentInPeriod}
        limitAmount={summary.budgetStatus.limitAmount}
        remainingAmount={summary.budgetStatus.remainingAmount}
        usagePercent={summary.budgetStatus.usagePercent}
        periodLabel={summary.budgetStatus.periodLabel}
        period={
          summary.budgetStatus.hasBudget
            ? summary.budgetStatus.period
            : undefined
        }
        onPressConfigure={openBudgetModal}
      />

      <Pressable
        onPress={openReports}
        accessibilityRole="button"
        accessibilityLabel="Ver estadísticas y reportes"
        style={({ pressed }) => [
          styles.reportsBanner,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.reportsIconBox,
            { backgroundColor: colors.accentSoft },
          ]}
        >
          <PieChart size={20} color={colors.primary} />
        </View>
        <View style={styles.reportsCopy}>
          <Text style={[styles.reportsTitle, { color: colors.text }]}>
            Estadísticas y reportes
          </Text>
          <Text style={[styles.reportsSub, { color: colors.textSecondary }]}>
            Consulta gastos por categoría y periodo
          </Text>
        </View>
        <ChevronRight size={18} color={colors.textMuted} />
      </Pressable>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Movimientos
        </Text>
        <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
          {filteredTransactions.length}
        </Text>
      </View>

      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Search size={17} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar por descripción..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
          returnKeyType="search"
        />
        {searchQuery ? (
          <Pressable
            onPress={() => setSearchQuery('')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
          >
            <X size={17} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View
        style={[
          styles.segmentedBar,
          {
            backgroundColor: colors.surfaceSecondary,
            borderColor: colors.border,
          },
        ]}
      >
        {TYPE_OPTIONS.map((opt) => {
          const active = typeFilter === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setTypeFilter(opt.value);
                setCategoryFilter('todas');
              }}
              style={[
                styles.segmentedItem,
                active ? { backgroundColor: colors.surface } : undefined,
              ]}
            >
              <Text
                style={[
                  styles.segmentedText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {availableCategories.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryChipsRow}
        >
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setCategoryFilter('todas');
            }}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  categoryFilter === 'todas'
                    ? colors.accentSoft
                    : colors.surface,
                borderColor:
                  categoryFilter === 'todas' ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                {
                  color:
                    categoryFilter === 'todas'
                      ? colors.primary
                      : colors.textSecondary,
                },
              ]}
            >
              Todas las categorías
            </Text>
          </Pressable>

          {availableCategories.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setCategoryFilter(active ? 'todas' : cat.id);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? colors.accentSoft
                      : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={styles.chipEmoji}>{cat.emoji}</Text>
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AnimatedWaveHeader height={116} variant="compact" />
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top + SPACING.md },
        ]}
      >
        <View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>
            CONTROL FINANCIERO
          </Text>
          <Text style={[styles.screenTitle, { color: colors.text }]}>
            Mis Finanzas
          </Text>
        </View>

        <Pressable
          onPress={() => openCreateTransaction('gasto')}
          accessibilityRole="button"
          accessibilityLabel="Nuevo movimiento"
          style={({ pressed }) => [
            styles.addPill,
            {
              backgroundColor: colors.primary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Plus size={17} color="#FFFFFF" strokeWidth={2.5} />
          <Text style={styles.addPillText}>Registrar</Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredTransactions}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyAcademicState
            icon={<Wallet size={26} color={colors.primary} />}
            title={
              transactions.length === 0
                ? 'Sin movimientos registrados'
                : 'Sin resultados para este filtro'
            }
            subtitle={
              transactions.length === 0
                ? 'Registra tu primer ingreso o gasto y clasifícalo por categoría para controlar tu saldo.'
                : 'Prueba seleccionar otra categoría o limpiar el buscador.'
            }
            actionLabel={
              transactions.length === 0 ? 'Registrar primer ingreso' : 'Nuevo gasto'
            }
            onAction={() =>
              openCreateTransaction(
                transactions.length === 0 ? 'ingreso' : 'gasto'
              )
            }
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 42,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
  },
  addPillText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxl,
    flexGrow: 1,
  },
  listHeaderWrap: {
    gap: SPACING.md,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.md,
  },
  heroCard: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.md,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabel: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  walletBadge: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  totalsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  totalPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  totalHint: {
    fontSize: 11,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: 2,
  },
  quickActionBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  quickActionPrimaryText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  quickActionSecText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  reportsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  reportsIconBox: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportsCopy: {
    flex: 1,
    gap: 2,
  },
  reportsTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  reportsSub: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '800',
  },
  sectionCount: {
    fontSize: 13.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  searchBox: {
    minHeight: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 10,
  },
  segmentedBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 4,
  },
  segmentedItem: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedText: {
    fontSize: 13,
    fontWeight: '700',
  },
  categoryChipsRow: {
    gap: SPACING.sm,
    paddingRight: SPACING.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  chipEmoji: {
    fontSize: 13,
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  separator: {
    height: SPACING.sm + 2,
  },
});
