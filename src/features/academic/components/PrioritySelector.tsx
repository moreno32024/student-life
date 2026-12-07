import * as Haptics from 'expo-haptics';
import { Flag } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { AcademicPriority, PRIORITY_META } from '../types/academic.types';

interface PrioritySelectorProps {
  value: AcademicPriority;
  onChange: (priority: AcademicPriority) => void;
}

const PRIORITIES: AcademicPriority[] = ['alta', 'media', 'baja'];

export function PrioritySelector({ value, onChange }: PrioritySelectorProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.text }]}>Prioridad</Text>
      <View style={styles.row}>
        {PRIORITIES.map((priority) => {
          const selected = value === priority;
          const palette =
            priority === 'alta'
              ? { fg: colors.error, bg: colors.errorSoft }
              : priority === 'media'
                ? { fg: colors.warning, bg: colors.warningSoft }
                : { fg: colors.success, bg: colors.successSoft };

          return (
            <Pressable
              key={priority}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onChange(priority);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`Prioridad ${PRIORITY_META[priority].label}`}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: selected ? palette.bg : colors.surface,
                  borderColor: selected ? palette.fg : colors.border,
                  borderWidth: selected ? 1.5 : 1,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Flag
                size={15}
                color={selected ? palette.fg : colors.textSecondary}
              />
              <Text
                style={[
                  styles.optionText,
                  { color: selected ? palette.fg : colors.textSecondary },
                ]}
              >
                {PRIORITY_META[priority].label}
              </Text>
            </Pressable>
          );
        })}
      </View>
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
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  option: {
    flex: 1,
    minHeight: 46,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  optionText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
});
