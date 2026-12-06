import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

interface SemesterPickerProps {
  value: number;
  onChange: (semester: number) => void;
  error?: string;
}

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function SemesterPicker({ value, onChange, error }: SemesterPickerProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <Text style={[styles.label, { color: colors.text }]}>Semestre actual</Text>
        <Text style={[styles.badge, { color: colors.primary }]}>
          Semestre {value}
        </Text>
      </View>
      <View style={styles.grid}>
        {SEMESTERS.map((item) => {
          const selected = item === value;
          return (
            <Pressable
              key={item}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onChange(item);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Semestre ${item}`}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: selected ? colors.primary : colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: selected ? '#FFFFFF' : colors.text },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error && (
        <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  badge: {
    fontSize: 13,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    width: '18%',
    minWidth: 48,
    minHeight: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 15,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
