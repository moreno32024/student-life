import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { AcademicPriority, PRIORITY_META } from '../types/academic.types';

interface PriorityBadgeProps {
  priority: AcademicPriority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const colors = useThemeStore((s) => s.colors);
  const meta = PRIORITY_META[priority];

  const palette =
    priority === 'alta'
      ? { fg: colors.error, bg: colors.errorSoft }
      : priority === 'media'
        ? { fg: colors.warning, bg: colors.warningSoft }
        : { fg: colors.success, bg: colors.successSoft };

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: palette.bg,
          borderColor: palette.fg,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: palette.fg }]} />
      <Text style={[styles.text, { color: palette.fg }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.full,
  },
  text: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
