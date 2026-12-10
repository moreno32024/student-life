import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { formatCOP } from '../utils/currency-format';
import { CategoryBreakdownItem } from '../utils/reports';

interface CategoryBreakdownListProps {
  items: CategoryBreakdownItem[];
}

export function CategoryBreakdownList({ items }: CategoryBreakdownListProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <View style={styles.list}>
      {items.map((item) => {
        const clampedPct = Math.min(100, Math.max(4, item.percentage));
        return (
          <View
            key={item.categoryId}
            style={[
              styles.rowCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.topRow}>
              <View
                style={[
                  styles.emojiBox,
                  {
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>

              <View style={styles.labelCol}>
                <Text style={[styles.catName, { color: colors.text }]}>
                  {item.label}
                </Text>
                <Text style={[styles.countText, { color: colors.textMuted }]}>
                  {item.count}{' '}
                  {item.count === 1 ? 'movimiento' : 'movimientos'}
                </Text>
              </View>

              <View style={styles.amountCol}>
                <Text style={[styles.amountText, { color: colors.text }]}>
                  {formatCOP(item.totalAmount)}
                </Text>
                <View
                  style={[
                    styles.pctPill,
                    { backgroundColor: colors.surfaceSecondary },
                  ]}
                >
                  <Text style={[styles.pctText, { color: item.color }]}>
                    {item.percentage}%
                  </Text>
                </View>
              </View>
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
                    backgroundColor: item.color,
                    width: `${clampedPct}%`,
                  },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: SPACING.sm + 2,
  },
  rowCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  emojiBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 18,
  },
  labelCol: {
    flex: 1,
    gap: 1,
  },
  catName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
  },
  amountCol: {
    alignItems: 'flex-end',
    gap: 3,
  },
  amountText: {
    fontSize: 14.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  pctPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 1,
    borderRadius: RADIUS.full,
  },
  pctText: {
    fontSize: 11.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 7,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
});
