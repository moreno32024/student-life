import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TransactionType,
} from '../types/finance.types';

interface CategoryPickerProps {
  type: TransactionType;
  value: string;
  onChange: (categoryId: string) => void;
  error?: string;
}

export function CategoryPicker({
  type,
  value,
  onChange,
  error,
}: CategoryPickerProps) {
  const colors = useThemeStore((s) => s.colors);
  const categories =
    type === 'ingreso' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.text }]}>Categoría</Text>
      <View style={styles.grid}>
        {categories.map((cat) => {
          const selected = value === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onChange(cat.id);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[
                styles.chip,
                {
                  backgroundColor: selected
                    ? colors.accentSoft
                    : colors.surfaceSecondary,
                  borderColor: selected ? colors.primary : colors.border,
                  borderWidth: selected ? 1.5 : 1,
                },
              ]}
            >
              <Text style={styles.emoji}>{cat.emoji}</Text>
              <Text
                style={[
                  styles.chipText,
                  { color: selected ? colors.primary : colors.textSecondary },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    minHeight: 40,
    borderRadius: RADIUS.full,
  },
  emoji: {
    fontSize: 15,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
