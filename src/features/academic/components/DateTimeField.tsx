import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { Calendar, Clock } from 'lucide-react-native';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import {
  addDays,
  formatShortDate,
  formatTime12h,
  toLocalDateKey,
} from '../utils/date-format';

interface DateTimeFieldProps {
  value: Date;
  onChange: (next: Date) => void;
  error?: string;
}

const QUICK_DAY_OFFSETS: Array<{ label: string; days: number }> = [
  { label: 'Hoy', days: 0 },
  { label: 'Mañana', days: 1 },
  { label: 'En 3 días', days: 3 },
  { label: 'Próx. semana', days: 7 },
];

const QUICK_HOURS: Array<{ label: string; hour: number; minute: number }> = [
  { label: '8:00 AM', hour: 8, minute: 0 },
  { label: '2:00 PM', hour: 14, minute: 0 },
  { label: '6:00 PM', hour: 18, minute: 0 },
  { label: '11:59 PM', hour: 23, minute: 59 },
];

export function DateTimeField({ value, onChange, error }: DateTimeFieldProps) {
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const [activePicker, setActivePicker] = useState<'date' | 'time' | null>(
    null
  );

  const selectedDateKey = toLocalDateKey(value);

  const applyDayOffset = (days: number) => {
    Haptics.selectionAsync().catch(() => {});
    const targetDay = addDays(new Date(), days);
    const updated = new Date(value.getTime());
    updated.setFullYear(
      targetDay.getFullYear(),
      targetDay.getMonth(),
      targetDay.getDate()
    );
    onChange(updated);
  };

  const applyTimePreset = (hour: number, minute: number) => {
    Haptics.selectionAsync().catch(() => {});
    const updated = new Date(value.getTime());
    updated.setHours(hour, minute, 0, 0);
    onChange(updated);
  };

  const handleNativeChange = (
    pickerMode: 'date' | 'time',
    event: DateTimePickerEvent,
    selectedDate?: Date
  ) => {
    if (Platform.OS === 'android') {
      // Unmount immediately on Android to prevent double-firing
      setActivePicker(null);
    }

    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    const merged = new Date(value.getTime());
    if (pickerMode === 'date') {
      merged.setFullYear(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate()
      );
    } else {
      merged.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
    }
    onChange(merged);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.text }]}>Fecha y hora</Text>

      <View style={styles.pickersRow}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setActivePicker((prev) => (prev === 'date' ? null : 'date'));
          }}
          accessibilityRole="button"
          accessibilityLabel="Seleccionar fecha"
          style={({ pressed }) => [
            styles.pickerButton,
            {
              backgroundColor: colors.surface,
              borderColor:
                error
                  ? colors.error
                  : activePicker === 'date'
                    ? colors.primary
                    : colors.border,
              borderWidth: activePicker === 'date' || error ? 1.5 : 1,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Calendar size={18} color={colors.primary} />
          <View style={styles.pickerTextCol}>
            <Text style={[styles.pickerHint, { color: colors.textMuted }]}>
              Fecha
            </Text>
            <Text style={[styles.pickerValue, { color: colors.text }]}>
              {formatShortDate(value)}
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setActivePicker((prev) => (prev === 'time' ? null : 'time'));
          }}
          accessibilityRole="button"
          accessibilityLabel="Seleccionar hora"
          style={({ pressed }) => [
            styles.pickerButton,
            {
              backgroundColor: colors.surface,
              borderColor:
                error
                  ? colors.error
                  : activePicker === 'time'
                    ? colors.primary
                    : colors.border,
              borderWidth: activePicker === 'time' || error ? 1.5 : 1,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Clock size={18} color={colors.secondary} />
          <View style={styles.pickerTextCol}>
            <Text style={[styles.pickerHint, { color: colors.textMuted }]}>
              Hora
            </Text>
            <Text style={[styles.pickerValue, { color: colors.text }]}>
              {formatTime12h(value)}
            </Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.quickRow}>
        {QUICK_DAY_OFFSETS.map((preset) => {
          const presetKey = toLocalDateKey(addDays(new Date(), preset.days));
          const active = selectedDateKey === presetKey;
          return (
            <Pressable
              key={preset.label}
              onPress={() => applyDayOffset(preset.days)}
              style={[
                styles.quickChip,
                {
                  backgroundColor: active
                    ? colors.accentSoft
                    : colors.surfaceSecondary,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.quickChipText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}
              >
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.quickRow}>
        {QUICK_HOURS.map((preset) => {
          const active =
            value.getHours() === preset.hour &&
            value.getMinutes() === preset.minute;
          return (
            <Pressable
              key={preset.label}
              onPress={() => applyTimePreset(preset.hour, preset.minute)}
              style={[
                styles.quickChip,
                {
                  backgroundColor: active
                    ? colors.infoSoft
                    : colors.surfaceSecondary,
                  borderColor: active ? colors.info : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.quickChipText,
                  { color: active ? colors.info : colors.textSecondary },
                ]}
              >
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {Platform.OS === 'android' && activePicker !== null ? (
        <DateTimePicker
          value={value}
          mode={activePicker}
          is24Hour={false}
          display="default"
          onChange={(e, d) => handleNativeChange(activePicker, e, d)}
        />
      ) : null}

      {Platform.OS === 'ios' && activePicker !== null ? (
        <View
          style={[
            styles.iosPickerPanel,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.iosPickerHeader}>
            <Text style={[styles.iosPickerTitle, { color: colors.text }]}>
              {activePicker === 'date'
                ? 'Selecciona la fecha'
                : 'Selecciona la hora'}
            </Text>
            <Pressable
              onPress={() => setActivePicker(null)}
              hitSlop={10}
              accessibilityRole="button"
            >
              <Text style={[styles.iosDoneText, { color: colors.primary }]}>
                Listo
              </Text>
            </Pressable>
          </View>
          <DateTimePicker
            value={value}
            mode={activePicker}
            display="spinner"
            themeVariant={mode}
            locale="es-CO"
            onChange={(e, d) => handleNativeChange(activePicker, e, d)}
          />
        </View>
      ) : null}

      {Platform.OS === 'web' && activePicker !== null ? (
        <View
          style={[
            styles.webFallbackBanner,
            { backgroundColor: colors.infoSoft, borderColor: colors.info },
          ]}
        >
          <Text style={[styles.webFallbackText, { color: colors.info }]}>
            En navegador puedes ajustar fecha y hora con los accesos rápidos de
            arriba; en Expo Go (iOS/Android) se abre el selector nativo.
          </Text>
        </View>
      ) : null}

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
  pickersRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  pickerButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  pickerTextCol: {
    flex: 1,
  },
  pickerHint: {
    fontSize: 11,
    fontWeight: '600',
  },
  pickerValue: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  quickChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  iosPickerPanel: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginTop: 4,
  },
  iosPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  iosPickerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  iosDoneText: {
    fontSize: 15,
    fontWeight: '700',
  },
  webFallbackBanner: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  webFallbackText: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
