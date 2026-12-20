import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AcademicEventCard } from '@/features/academic/components/AcademicEventCard';
import { EmptyAcademicState } from '@/features/academic/components/EmptyAcademicState';
import { useAcademicEvents } from '@/features/academic/hooks/useAcademicEvents';
import {
  AcademicEvent,
  AcademicEventType,
  EVENT_TYPE_META,
} from '@/features/academic/types/academic.types';
import {
  addDays,
  formatFullSpanishDate,
  getWeekDaysForDateKey,
  parseLocalDateKey,
  toLocalDateKey,
} from '@/features/academic/utils/date-format';
import { AnimatedWaveHeader } from '@/shared/components/AnimatedWaveHeader';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

LocaleConfig.locales.es = {
  monthNames: [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ],
  monthNamesShort: [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ],
  dayNames: [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
  ],
  dayNamesShort: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  today: 'Hoy',
};
LocaleConfig.defaultLocale = 'es';

type CalendarViewMode = 'month' | 'week';

export default function CalendarScreen() {
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    eventsByDateKey,
    isLoading,
    error,
    refresh,
    toggleComplete,
  } = useAcademicEvents();

  const todayKey = toLocalDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');

  const isDark = mode === 'dark';

  const markedDates = useMemo(() => {
    const marks: Record<
      string,
      {
        dots: Array<{ key: string; color: string; selectedDotColor?: string }>;
        selected?: boolean;
        selectedColor?: string;
        selectedTextColor?: string;
      }
    > = {};

    for (const [dateKey, dayEvents] of Object.entries(eventsByDateKey)) {
      const seenTypes = new Set<AcademicEventType>();
      const dots: Array<{ key: string; color: string; selectedDotColor?: string }> = [];

      for (const ev of dayEvents) {
        if (seenTypes.has(ev.event_type)) continue;
        seenTypes.add(ev.event_type);
        const meta = EVENT_TYPE_META[ev.event_type];
        const dotColor = isDark ? meta.darkDotColor : meta.dotColor;
        dots.push({
          key: ev.event_type,
          color: dotColor,
          selectedDotColor: '#FFFFFF',
        });
      }

      marks[dateKey] = { dots };
    }

    marks[selectedDate] = {
      ...(marks[selectedDate] ?? { dots: [] }),
      selected: true,
      selectedColor: colors.primary,
      selectedTextColor: '#FFFFFF',
    };

    return marks;
  }, [eventsByDateKey, selectedDate, isDark, colors.primary]);

  const selectedDayEvents = eventsByDateKey[selectedDate] ?? [];
  const weekDays = useMemo(
    () => getWeekDaysForDateKey(selectedDate),
    [selectedDate]
  );

  const handleOpenCreateForDate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push({
      pathname: '/(app)/activity-form',
      params: { date: selectedDate },
    });
  };

  const handleOpenEvent = (event: AcademicEvent) => {
    router.push({
      pathname: '/(app)/activity-form',
      params: { id: event.id },
    });
  };

  const shiftWeek = (deltaDays: number) => {
    Haptics.selectionAsync().catch(() => {});
    const current = parseLocalDateKey(selectedDate);
    setSelectedDate(toLocalDateKey(addDays(current, deltaDays)));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AnimatedWaveHeader height={116} variant="compact" />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: SPACING.xxl,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              AGENDA UNIVERSITARIA
            </Text>
            <Text style={[styles.screenTitle, { color: colors.text }]}>
              Calendario
            </Text>
          </View>

          <View style={styles.topRight}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedDate(todayKey);
              }}
              style={[
                styles.todayPill,
                { backgroundColor: colors.accentSoft, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.todayPillText, { color: colors.primary }]}>
                Hoy
              </Text>
            </Pressable>

            <View
              style={[
                styles.modeToggle,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setViewMode('month');
                }}
                style={[
                  styles.modeBtn,
                  viewMode === 'month'
                    ? { backgroundColor: colors.surface }
                    : undefined,
                ]}
              >
                <Text
                  style={[
                    styles.modeText,
                    {
                      color:
                        viewMode === 'month'
                          ? colors.primary
                          : colors.textSecondary,
                    },
                  ]}
                >
                  Mes
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setViewMode('week');
                }}
                style={[
                  styles.modeBtn,
                  viewMode === 'week'
                    ? { backgroundColor: colors.surface }
                    : undefined,
                ]}
              >
                <Text
                  style={[
                    styles.modeText,
                    {
                      color:
                        viewMode === 'week'
                          ? colors.primary
                          : colors.textSecondary,
                    },
                  ]}
                >
                  Semana
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {error ? <FeedbackBanner type="error" message={error} /> : null}

        <View
          style={[
            styles.calendarCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {viewMode === 'month' ? (
            <Calendar
              key={`cal-${mode}`}
              current={selectedDate}
              firstDay={1}
              markingType="multi-dot"
              markedDates={markedDates}
              onDayPress={(day) => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedDate(day.dateString);
              }}
              enableSwipeMonths
              theme={{
                backgroundColor: colors.surface,
                calendarBackground: colors.surface,
                textSectionTitleColor: colors.textMuted,
                selectedDayBackgroundColor: colors.primary,
                selectedDayTextColor: '#FFFFFF',
                todayTextColor: colors.primary,
                dayTextColor: colors.text,
                textDisabledColor: colors.textMuted,
                arrowColor: colors.primary,
                monthTextColor: colors.text,
                textDayFontWeight: '600',
                textMonthFontWeight: '800',
                textDayHeaderFontWeight: '700',
                textDayFontSize: 14,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 12,
              }}
            />
          ) : (
            <View style={styles.weekContainer}>
              <View style={styles.weekNavRow}>
                <Pressable
                  onPress={() => shiftWeek(-7)}
                  hitSlop={10}
                  style={[
                    styles.weekArrow,
                    { backgroundColor: colors.surfaceSecondary },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Semana anterior"
                >
                  <ChevronLeft size={18} color={colors.text} />
                </Pressable>
                <Text style={[styles.weekTitle, { color: colors.text }]}>
                  Vista semanal
                </Text>
                <Pressable
                  onPress={() => shiftWeek(7)}
                  hitSlop={10}
                  style={[
                    styles.weekArrow,
                    { backgroundColor: colors.surfaceSecondary },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Semana siguiente"
                >
                  <ChevronRight size={18} color={colors.text} />
                </Pressable>
              </View>

              <View style={styles.weekDaysRow}>
                {weekDays.map((d) => {
                  const selected = d.dateKey === selectedDate;
                  const isToday = d.dateKey === todayKey;
                  const dots = markedDates[d.dateKey]?.dots ?? [];
                  return (
                    <Pressable
                      key={d.dateKey}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setSelectedDate(d.dateKey);
                      }}
                      style={[
                        styles.weekDayCell,
                        {
                          backgroundColor: selected
                            ? colors.primary
                            : isToday
                              ? colors.accentSoft
                              : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.weekDayLabel,
                          {
                            color: selected ? '#FFFFFF' : colors.textMuted,
                          },
                        ]}
                      >
                        {d.weekdayShort}
                      </Text>
                      <Text
                        style={[
                          styles.weekDayNum,
                          {
                            color: selected
                              ? '#FFFFFF'
                              : isToday
                                ? colors.primary
                                : colors.text,
                          },
                        ]}
                      >
                        {d.dayNumber}
                      </Text>
                      <View style={styles.weekDotsRow}>
                        {dots.slice(0, 3).map((dot) => (
                          <View
                            key={dot.key}
                            style={[
                              styles.weekDot,
                              {
                                backgroundColor: selected
                                  ? '#FFFFFF'
                                  : dot.color,
                              },
                            ]}
                          />
                        ))}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          <View
            style={[
              styles.legendRow,
              { borderTopColor: colors.border },
            ]}
          >
            {(['tarea', 'clase', 'examen'] as AcademicEventType[]).map(
              (type) => {
                const meta = EVENT_TYPE_META[type];
                const dotColor = isDark ? meta.darkDotColor : meta.dotColor;
                return (
                  <View key={type} style={styles.legendItem}>
                    <View
                      style={[styles.legendDot, { backgroundColor: dotColor }]}
                    />
                    <Text
                      style={[
                        styles.legendText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {meta.label}
                    </Text>
                  </View>
                );
              }
            )}
          </View>
        </View>

        <Animated.View
          key={selectedDate}
          entering={FadeInDown.duration(220)}
          style={styles.agendaSection}
        >
          <View style={styles.agendaHeader}>
            <View style={styles.agendaTitleCol}>
              <Text style={[styles.agendaDateText, { color: colors.text }]}>
                {formatFullSpanishDate(selectedDate)}
              </Text>
              <Text
                style={[styles.agendaCountText, { color: colors.textSecondary }]}
              >
                {selectedDayEvents.length === 0
                  ? 'Sin actividades programadas'
                  : `${selectedDayEvents.length} ${selectedDayEvents.length === 1 ? 'actividad' : 'actividades'}`}
              </Text>
            </View>

            <Pressable
              onPress={handleOpenCreateForDate}
              accessibilityRole="button"
              accessibilityLabel="Agregar evento en esta fecha"
              style={({ pressed }) => [
                styles.addDateBtn,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.primary,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Plus size={15} color={colors.primary} strokeWidth={2.5} />
              <Text style={[styles.addDateBtnText, { color: colors.primary }]}>
                Agregar
              </Text>
            </Pressable>
          </View>

          {selectedDayEvents.length > 0 ? (
            <View style={styles.eventsList}>
              {selectedDayEvents.map((ev) => (
                <AcademicEventCard
                  key={ev.id}
                  event={ev}
                  onToggleComplete={toggleComplete}
                  onPress={handleOpenEvent}
                />
              ))}
            </View>
          ) : (
            <EmptyAcademicState
              icon={<CalendarDays size={26} color={colors.primary} />}
              title="Día libre de entregas"
              subtitle="No tienes tareas, clases ni exámenes registrados para esta fecha."
              actionLabel="Agregar en esta fecha"
              onAction={handleOpenCreateForDate}
            />
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  todayPill: {
    paddingHorizontal: SPACING.md,
    minHeight: 36,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayPillText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  modeToggle: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    gap: 2,
  },
  modeBtn: {
    paddingHorizontal: SPACING.md,
    minHeight: 32,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  calendarCard: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
    paddingTop: SPACING.sm,
  },
  weekContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.md,
  },
  weekNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekArrow: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  weekDayCell: {
    flex: 1,
    minHeight: 68,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  weekDayLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  weekDayNum: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  weekDotsRow: {
    flexDirection: 'row',
    gap: 3,
    height: 6,
    alignItems: 'center',
  },
  weekDot: {
    width: 5,
    height: 5,
    borderRadius: RADIUS.full,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderTopWidth: 1,
    marginTop: SPACING.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  agendaSection: {
    gap: SPACING.md,
  },
  agendaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  agendaTitleCol: {
    flex: 1,
    gap: 2,
  },
  agendaDateText: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  agendaCountText: {
    fontSize: 13,
    fontWeight: '500',
  },
  addDateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  addDateBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  eventsList: {
    gap: SPACING.md,
  },
});
