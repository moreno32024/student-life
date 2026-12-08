import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatFriendlyDateTime } from '@/features/academic/utils/date-format';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import {
  FinancialTransaction,
  getCategoryMeta,
} from '../types/finance.types';
import { formatCOP } from '../utils/currency-format';

interface TransactionCardProps {
  transaction: FinancialTransaction;
  onPress: (transaction: FinancialTransaction) => void;
}

function TransactionCardInner({ transaction, onPress }: TransactionCardProps) {
  const colors = useThemeStore((s) => s.colors);
  const category = getCategoryMeta(transaction.category);
  const isIncome = transaction.type === 'ingreso';
  const amountColor = isIncome ? colors.success : colors.error;

  return (
    <Pressable
      onPress={() => onPress(transaction)}
      accessibilityRole="button"
      accessibilityLabel={`${isIncome ? 'Ingreso' : 'Gasto'}: ${transaction.description}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: isIncome ? colors.successSoft : colors.surfaceSecondary,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={styles.emoji}>{category.emoji}</Text>
      </View>

      <View style={styles.centerCol}>
        <Text
          style={[styles.description, { color: colors.text }]}
          numberOfLines={1}
        >
          {transaction.description}
        </Text>
        <View style={styles.metaRow}>
          <View
            style={[
              styles.categoryPill,
              {
                backgroundColor: colors.surfaceSecondary,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[styles.categoryText, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {category.label}
            </Text>
          </View>
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {formatFriendlyDateTime(transaction.transaction_date)}
          </Text>
        </View>
      </View>

      <View style={styles.amountCol}>
        <View style={styles.amountRow}>
          {isIncome ? (
            <ArrowDownLeft size={14} color={amountColor} />
          ) : (
            <ArrowUpRight size={14} color={amountColor} />
          )}
          <Text style={[styles.amountText, { color: amountColor }]}>
            {isIncome
              ? formatCOP(transaction.amount, true)
              : `-${formatCOP(transaction.amount)}`}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export const TransactionCard = React.memo(TransactionCardInner);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 20,
  },
  centerCol: {
    flex: 1,
    gap: 4,
  },
  description: {
    fontSize: 15,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    flexWrap: 'wrap',
  },
  categoryPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  amountText: {
    fontSize: 14.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
