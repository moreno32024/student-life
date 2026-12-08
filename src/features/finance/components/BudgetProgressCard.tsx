import { AlertTriangle, ShieldAlert, SlidersHorizontal, Target } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { BudgetAlertLevel } from '../hooks/useFinance';
import { BudgetPeriod } from '../types/finance.types';
import { formatCOP } from '../utils/currency-format';

interface BudgetProgressCardProps {
  hasBudget: boolean;
  alertLevel: BudgetAlertLevel;
  spentInPeriod: number;
  limitAmount: number;
  remainingAmount: number;
  usagePercent: number;
  periodLabel: string;
  period?: BudgetPeriod;
  onPressConfigure: () => void;
}

export function BudgetProgressCard({
  hasBudget,
  alertLevel,
  spentInPeriod,
  limitAmount,
  remainingAmount,
  usagePercent,
  periodLabel,
  period,
  onPressConfigure,
}: BudgetProgressCardProps) {
  const colors = useThemeStore((s) => s.colors);

  if (!hasBudget) {
    return (
      <Pressable
        onPress={onPressConfigure}
        accessibilityRole="button"
        accessibilityLabel="Establecer presupuesto"
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.emptyRow}>
          <View
            style={[
              styles.emptyIconBox,
              { backgroundColor: colors.accentSoft },
            ]}
          >
            <Target size={20} color={colors.primary} />
          </View>
          <View style={styles.emptyCopy}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Sin presupuesto definido
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Fija un límite semanal, quincenal o mensual para recibir alertas
              antes de pasarte.
            </Text>
          </View>
          <View
            style={[
              styles.configPill,
              { backgroundColor: colors.accentSoft, borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.configPillText, { color: colors.primary }]}>
              Definir
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  const barColor =
    alertLevel === 'exceeded'
      ? colors.error
      : alertLevel === 'warning'
        ? colors.warning
        : colors.primary;

  const alertPalette =
    alertLevel === 'exceeded'
      ? {
          bg: colors.errorSoft,
          fg: colors.error,
          text: `Superaste tu presupuesto por ${formatCOP(Math.abs(remainingAmount))}.`,
          Icon: ShieldAlert,
        }
      : alertLevel === 'warning'
        ? {
            bg: colors.warningSoft,
            fg: colors.warning,
            text: `Te acercas al límite (${usagePercent}% usado). Te quedan ${formatCOP(remainingAmount)}.`,
            Icon: AlertTriangle,
          }
        : null;

  const clampedWidth = Math.min(100, Math.max(4, usagePercent));

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor:
            alertLevel === 'exceeded'
              ? colors.error
              : alertLevel === 'warning'
                ? colors.warning
                : colors.border,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>
            PRESUPUESTO {period?.toUpperCase()} · {periodLabel.toUpperCase()}
          </Text>
          <Text style={[styles.amountLine, { color: colors.text }]}>
            {formatCOP(spentInPeriod)}{' '}
            <Text style={[styles.limitLine, { color: colors.textSecondary }]}>
              / {formatCOP(limitAmount)}
            </Text>
          </Text>
        </View>

        <Pressable
          onPress={onPressConfigure}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Editar presupuesto"
          style={[
            styles.editBtn,
            {
              backgroundColor: colors.surfaceSecondary,
              borderColor: colors.border,
            },
          ]}
        >
          <SlidersHorizontal size={15} color={colors.text} />
        </Pressable>
      </View>

      <View
        style={[
          styles.track,
          { backgroundColor: colors.surfaceSecondary },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              backgroundColor: barColor,
              width: `${clampedWidth}%`,
            },
          ]}
        />
      </View>

      <View style={styles.metaFooter}>
        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
          {remainingAmount >= 0
            ? `Disponible en el periodo: ${formatCOP(remainingAmount)}`
            : `Excedido en ${formatCOP(Math.abs(remainingAmount))}`}
        </Text>
        <Text style={[styles.percentText, { color: barColor }]}>
          {usagePercent}%
        </Text>
      </View>

      {alertPalette ? (
        <View
          style={[
            styles.alertBox,
            { backgroundColor: alertPalette.bg, borderColor: alertPalette.fg },
          ]}
        >
          <alertPalette.Icon size={16} color={alertPalette.fg} />
          <Text style={[styles.alertText, { color: alertPalette.fg }]}>
            {alertPalette.text}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.md,
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  emptyIconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCopy: {
    flex: 1,
    gap: 2,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  configPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  configPillText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleCol: {
    flex: 1,
    gap: 3,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  amountLine: {
    fontSize: 19,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  limitLine: {
    fontSize: 14,
    fontWeight: '600',
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    height: 10,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  metaFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  percentText: {
    fontSize: 13.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  alertText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 17,
  },
});
