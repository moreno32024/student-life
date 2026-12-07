import {
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  FileText,
  GraduationCap,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';
import { AcademicEvent, EVENT_TYPE_META } from '../types/academic.types';
import { formatFriendlyDateTime, isOverdue } from '../utils/date-format';
import { AnimatedCheckbox } from './AnimatedCheckbox';
import { PriorityBadge } from './PriorityBadge';

interface AcademicEventCardProps {
  event: AcademicEvent;
  onToggleComplete: (event: AcademicEvent) => void;
  onPress: (event: AcademicEvent) => void;
}

function AcademicEventCardInner({
  event,
  onToggleComplete,
  onPress,
}: AcademicEventCardProps) {
  const colors = useThemeStore((s) => s.colors);

  const overdue = isOverdue(event.due_date, event.is_completed);
  const typeMeta = EVENT_TYPE_META[event.event_type];

  const typePalette =
    event.event_type === 'examen'
      ? { fg: colors.error, bg: colors.errorSoft }
      : event.event_type === 'clase'
        ? { fg: colors.info, bg: colors.infoSoft }
        : { fg: colors.primary, bg: colors.accentSoft };

  const TypeIcon =
    event.event_type === 'examen'
      ? GraduationCap
      : event.event_type === 'clase'
        ? BookOpen
        : FileText;

  return (
    <Pressable
      onPress={() => onPress(event)}
      accessibilityRole="button"
      accessibilityLabel={`Actividad ${event.title}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: overdue && !event.is_completed ? colors.error : colors.border,
          opacity: pressed ? 0.9 : event.is_completed ? 0.72 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.accentBar,
          {
            backgroundColor: event.is_completed
              ? colors.success
              : typePalette.fg,
          },
        ]}
      />

      <View style={styles.checkboxCol}>
        <AnimatedCheckbox
          checked={event.is_completed}
          onToggle={() => onToggleComplete(event)}
          accentColor={colors.success}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.metaTopRow}>
          <View
            style={[
              styles.typeChip,
              { backgroundColor: typePalette.bg },
            ]}
          >
            <TypeIcon size={12} color={typePalette.fg} />
            <Text style={[styles.typeText, { color: typePalette.fg }]}>
              {typeMeta.label}
            </Text>
          </View>

          {event.subject ? (
            <View
              style={[
                styles.subjectChip,
                {
                  backgroundColor: colors.surfaceSecondary,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[styles.subjectText, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {event.subject}
              </Text>
            </View>
          ) : null}

          <View style={styles.spacer} />

          {event.is_completed ? (
            <View
              style={[
                styles.completedChip,
                {
                  backgroundColor: colors.successSoft,
                  borderColor: colors.success,
                },
              ]}
            >
              <CheckCircle2 size={11} color={colors.success} />
              <Text style={[styles.completedText, { color: colors.success }]}>
                Completada
              </Text>
            </View>
          ) : (
            <PriorityBadge priority={event.priority} />
          )}
        </View>

        <Text
          style={[
            styles.title,
            {
              color: event.is_completed ? colors.textMuted : colors.text,
              textDecorationLine: event.is_completed ? 'line-through' : 'none',
            },
          ]}
          numberOfLines={2}
        >
          {event.title}
        </Text>

        {event.description ? (
          <Text
            style={[styles.description, { color: colors.textSecondary }]}
            numberOfLines={2}
          >
            {event.description}
          </Text>
        ) : null}

        <View style={styles.footerRow}>
          <View style={styles.dateRow}>
            <CalendarClock
              size={13}
              color={overdue ? colors.error : colors.textSecondary}
            />
            <Text
              style={[
                styles.dateText,
                {
                  color: overdue ? colors.error : colors.textSecondary,
                },
              ]}
            >
              {overdue ? 'Vencida · ' : ''}
              {formatFriendlyDateTime(event.due_date)}
            </Text>
          </View>

          {event.reminder_enabled && !event.is_completed ? (
            <View
              style={[
                styles.reminderPill,
                { backgroundColor: colors.accentSoft },
              ]}
            >
              <Bell size={11} color={colors.primary} />
              <Text style={[styles.reminderText, { color: colors.primary }]}>
                Aviso
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export const AcademicEventCard = React.memo(AcademicEventCardInner);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
    paddingVertical: SPACING.md,
    paddingRight: SPACING.md,
    paddingLeft: 4,
    alignItems: 'flex-start',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  checkboxCol: {
    paddingTop: 2,
    paddingLeft: 2,
  },
  body: {
    flex: 1,
    gap: 6,
    paddingLeft: 2,
  },
  metaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  typeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  subjectChip: {
    maxWidth: 140,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  subjectText: {
    fontSize: 11,
    fontWeight: '600',
  },
  spacer: {
    flex: 1,
  },
  completedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  completedText: {
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
    lineHeight: 21,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    gap: SPACING.sm,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dateText: {
    fontSize: 12.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  reminderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  reminderText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
