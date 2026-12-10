import { useRouter } from 'expo-router';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  PieChart,
} from 'lucide-react-native';
import React from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyAcademicState } from '@/features/academic/components/EmptyAcademicState';
import { CategoryBreakdownList } from '@/features/finance/components/CategoryBreakdownList';
import { CategoryDonutChart } from '@/features/finance/components/CategoryDonutChart';
import { PeriodSelector } from '@/features/finance/components/PeriodSelector';
import { useFinance } from '@/features/finance/hooks/useFinance';
import { useFinanceReports } from '@/features/finance/hooks/useFinanceReports';
import { formatCOP } from '@/features/finance/utils/currency-format';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

export default function FinanceReportsScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { refresh, isLoading } = useFinance();
  const { period, setPeriod, report } = useFinanceReports('mes');

  const balanceColor = report.balance < 0 ? colors.error : colors.text;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.xl,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>
          <View style={styles.titleCol}>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              RESUMEN E INTEGRACIÓN
            </Text>
            <Text style={[styles.screenTitle, { color: colors.text }]}>
              Estadísticas y Reportes
            </Text>
          </View>
        </View>

        <PeriodSelector value={period} onChange={setPeriod} />

        <Animated.View
          entering={FadeInDown.duration(260)}
          style={[
            styles.summaryCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.periodTag, { color: colors.primary }]}>
            {report.periodLabel.toUpperCase()}
          </Text>
          <Text style={[styles.balanceHint, { color: colors.textSecondary }]}>
            Saldo disponible del periodo (Ingresos - Gastos)
          </Text>
          <Text style={[styles.balanceValue, { color: balanceColor }]}>
            {formatCOP(report.balance)}
          </Text>

          <View style={styles.totalsRow}>
            <View
              style={[
                styles.totalBox,
                {
                  backgroundColor: colors.successSoft,
                  borderColor: colors.success,
                },
              ]}
            >
              <View style={styles.totalTop}>
                <ArrowDownLeft size={14} color={colors.success} />
                <Text style={[styles.totalLabel, { color: colors.success }]}>
                  Ingresos ({report.incomeCount})
                </Text>
              </View>
              <Text style={[styles.totalNum, { color: colors.success }]}>
                {formatCOP(report.totalIncome)}
              </Text>
            </View>

            <View
              style={[
                styles.totalBox,
                {
                  backgroundColor: colors.errorSoft,
                  borderColor: colors.error,
                },
              ]}
            >
              <View style={styles.totalTop}>
                <ArrowUpRight size={14} color={colors.error} />
                <Text style={[styles.totalLabel, { color: colors.error }]}>
                  Gastos ({report.expenseCount})
                </Text>
              </View>
              <Text style={[styles.totalNum, { color: colors.error }]}>
                {formatCOP(report.totalExpenses)}
              </Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Gastos por categoría
          </Text>
          <Text style={[styles.sectionSub, { color: colors.textSecondary }]}>
            {report.expensesByCategory.length}{' '}
            {report.expensesByCategory.length === 1 ? 'categoría' : 'categorías'}
          </Text>
        </View>

        {report.expensesByCategory.length > 0 ? (
          <View style={styles.chartsBlock}>
            <View
              style={[
                styles.chartCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <CategoryDonutChart
                items={report.expensesByCategory}
                totalAmount={report.totalExpenses}
                centerLabel="Total gastos"
              />
            </View>
            <CategoryBreakdownList items={report.expensesByCategory} />
          </View>
        ) : (
          <EmptyAcademicState
            icon={<PieChart size={26} color={colors.primary} />}
            title="Sin gastos en este periodo"
            subtitle="Cuando registres gastos en este rango, verás aquí la distribución exacta por categoría."
          />
        )}

        {report.incomesByCategory.length > 0 ? (
          <View style={styles.incomesSection}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Ingresos por categoría
              </Text>
              <Text
                style={[styles.sectionSub, { color: colors.textSecondary }]}
              >
                {formatCOP(report.totalIncome)}
              </Text>
            </View>
            <CategoryBreakdownList items={report.incomesByCategory} />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  summaryCard: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  periodTag: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  balanceHint: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  balanceValue: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.7,
    fontVariant: ['tabular-nums'],
    marginBottom: SPACING.xs,
  },
  totalsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  totalBox: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 4,
  },
  totalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  totalLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  totalNum: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '800',
  },
  sectionSub: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  chartsBlock: {
    gap: SPACING.md,
  },
  chartCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    alignItems: 'center',
  },
  incomesSection: {
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
});
