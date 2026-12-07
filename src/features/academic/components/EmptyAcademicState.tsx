import { CalendarCheck2, Plus } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

interface EmptyAcademicStateProps {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyAcademicState({
  title,
  subtitle,
  actionLabel,
  onAction,
  icon,
}: EmptyAcademicStateProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: colors.accentSoft, borderColor: colors.border },
        ]}
      >
        {icon ?? <CalendarCheck2 size={28} color={colors.primary} />}
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {subtitle}
      </Text>
      {actionLabel && onAction ? (
        <View style={styles.actionWrap}>
          <PrimaryButton
            title={actionLabel}
            onPress={onAction}
            icon={<Plus size={18} color="#FFFFFF" />}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 290,
  },
  actionWrap: {
    marginTop: SPACING.sm,
    width: '100%',
  },
});
