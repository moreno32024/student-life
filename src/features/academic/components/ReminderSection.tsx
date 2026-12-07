import * as Haptics from 'expo-haptics';
import { Bell, BellOff, Info } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import {
  REMINDER_OPTIONS,
  ReminderOffsetMinutes,
} from '../types/academic.types';

interface ReminderSectionProps {
  enabled: boolean;
  offsetMinutes: ReminderOffsetMinutes;
  onToggleEnabled: (next: boolean) => void;
  onChangeOffset: (minutes: ReminderOffsetMinutes) => void;
  permissionNotice?: string | null;
}

export function ReminderSection({
  enabled,
  offsetMinutes,
  onToggleEnabled,
  onChangeOffset,
  permissionNotice,
}: ReminderSectionProps) {
  const colors = useThemeStore((s) => s.colors);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceSecondary,
          borderColor: enabled ? colors.primary : colors.border,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: enabled ? colors.accentSoft : colors.surface,
              },
            ]}
          >
            {enabled ? (
              <Bell size={18} color={colors.primary} />
            ) : (
              <BellOff size={18} color={colors.textSecondary} />
            )}
          </View>
          <View style={styles.copyCol}>
            <Text style={[styles.title, { color: colors.text }]}>
              Recordatorio local
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Recibe una alerta en tu celular antes de la entrega
            </Text>
          </View>
        </View>

        <Switch
          value={enabled}
          onValueChange={(val) => {
            Haptics.selectionAsync().catch(() => {});
            onToggleEnabled(val);
          }}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor="#FFFFFF"
          accessibilityLabel="Activar recordatorio local"
        />
      </View>

      {enabled ? (
        <Animated.View
          entering={FadeInDown.duration(180)}
          style={styles.optionsGrid}
        >
          {REMINDER_OPTIONS.map((option) => {
            const selected = offsetMinutes === option.minutes;
            return (
              <Pressable
                key={option.minutes}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  onChangeOffset(option.minutes);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[
                  styles.optionChip,
                  {
                    backgroundColor: selected
                      ? colors.primary
                      : colors.surface,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: selected ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>
      ) : null}

      {permissionNotice ? (
        <View
          style={[
            styles.noticeBox,
            { backgroundColor: colors.warningSoft, borderColor: colors.warning },
          ]}
        >
          <Info size={15} color={colors.warning} />
          <Text style={[styles.noticeText, { color: colors.warning }]}>
            {permissionNotice}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  optionChip: {
    width: '48%',
    minHeight: 42,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  optionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
});
