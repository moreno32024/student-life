import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  FileText,
  GraduationCap,
  Trash2,
  Type,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DateTimeField } from '@/features/academic/components/DateTimeField';
import { PrioritySelector } from '@/features/academic/components/PrioritySelector';
import { ReminderSection } from '@/features/academic/components/ReminderSection';
import { useAcademicStore } from '@/features/academic/store/useAcademicStore';
import {
  AcademicEventType,
  AcademicPriority,
  COMMON_SUBJECTS,
  EVENT_TYPE_META,
  ReminderOffsetMinutes,
} from '@/features/academic/types/academic.types';
import { parseLocalDateKey } from '@/features/academic/utils/date-format';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { FeedbackBanner } from '@/shared/components/FeedbackBanner';
import { FormField } from '@/shared/components/FormField';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { RADIUS, SPACING } from '@/shared/theme/colors';
import { useThemeStore } from '@/shared/theme/useThemeStore';

const EVENT_TYPES: AcademicEventType[] = ['tarea', 'clase', 'examen'];

function buildInitialDate(dateParam?: string): Date {
  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    const d = parseLocalDateKey(dateParam);
    d.setHours(18, 0, 0, 0);
    return d;
  }
  const next = new Date();
  next.setHours(next.getHours() + 2, 0, 0, 0);
  return next;
}

export default function ActivityFormScreen() {
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; date?: string }>();

  const userId = useAuthStore((s) => s.user?.id ?? null);
  const events = useAcademicStore((s) => s.events);
  const isSubmitting = useAcademicStore((s) => s.isSubmitting);
  const addEvent = useAcademicStore((s) => s.addEvent);
  const editEvent = useAcademicStore((s) => s.editEvent);
  const removeEvent = useAcademicStore((s) => s.removeEvent);

  const editingEvent = useMemo(
    () => (params.id ? events.find((e) => e.id === params.id) : undefined),
    [events, params.id]
  );
  const isEditing = Boolean(editingEvent);

  const [eventType, setEventType] = useState<AcademicEventType>(
    editingEvent?.event_type ?? 'tarea'
  );
  const [title, setTitle] = useState(editingEvent?.title ?? '');
  const [subject, setSubject] = useState(editingEvent?.subject ?? '');
  const [description, setDescription] = useState(
    editingEvent?.description ?? ''
  );
  const [dueDate, setDueDate] = useState<Date>(() =>
    editingEvent
      ? new Date(editingEvent.due_date)
      : buildInitialDate(params.date)
  );
  const [priority, setPriority] = useState<AcademicPriority>(
    editingEvent?.priority ?? 'media'
  );
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(
    editingEvent?.reminder_enabled ?? false
  );
  const [reminderOffset, setReminderOffset] = useState<ReminderOffsetMinutes>(
    editingEvent?.reminder_offset_minutes ?? 60
  );

  const [titleError, setTitleError] = useState<string | undefined>(undefined);
  const [dateError, setDateError] = useState<string | undefined>(undefined);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [permissionNotice, setPermissionNotice] = useState<string | null>(null);

  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
      () => {}
    );
    shakeX.value = withSequence(
      withTiming(-8, { duration: 55 }),
      withTiming(8, { duration: 55 }),
      withTiming(-6, { duration: 55 }),
      withTiming(6, { duration: 55 }),
      withTiming(0, { duration: 55 })
    );
  };

  const validateTitle = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return 'El título es obligatorio.';
    if (trimmed.length < 3) return 'Debe tener al menos 3 caracteres.';
    return undefined;
  };

  const handleSave = async () => {
    setBanner(null);
    setPermissionNotice(null);

    const nextTitleErr = validateTitle(title);
    const nextDateErr = Number.isNaN(dueDate.getTime())
      ? 'Selecciona una fecha y hora válidas.'
      : undefined;

    if (nextTitleErr || nextDateErr) {
      setTitleError(nextTitleErr);
      setDateError(nextDateErr);
      setBanner({
        type: 'error',
        message: 'Revisa los campos obligatorios antes de guardar.',
      });
      triggerShake();
      return;
    }

    if (!userId) {
      setBanner({
        type: 'error',
        message: 'Debes tener una sesión activa para guardar.',
      });
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      subject: subject.trim() || null,
      event_type: eventType,
      priority,
      due_date: dueDate.toISOString(),
      reminder_enabled: reminderEnabled,
      reminder_offset_minutes: reminderOffset,
    };

    const res = editingEvent
      ? await editEvent(userId, editingEvent, payload)
      : await addEvent(userId, payload);

    if (!res.ok) {
      setBanner({
        type: 'error',
        message: res.error ?? 'No se pudo guardar la actividad.',
      });
      triggerShake();
      return;
    }

    if (res.permissionDenied) {
      if (Platform.OS === 'web') {
        router.back();
        return;
      }
      Alert.alert(
        'Actividad guardada',
        'Tu actividad se guardó correctamente, pero los permisos de notificación están desactivados en tu dispositivo. Puedes activarlos luego en Ajustes.',
        [{ text: 'Entendido', onPress: () => router.back() }]
      );
      return;
    }

    if (res.skippedPastTrigger && reminderEnabled) {
      if (Platform.OS === 'web') {
        router.back();
        return;
      }
      Alert.alert(
        'Actividad guardada',
        'La actividad se guardó en tu agenda. El recordatorio no se programó porque la hora de aviso elegida ya pasó.',
        [{ text: 'Entendido', onPress: () => router.back() }]
      );
      return;
    }

    router.back();
  };

  const handleDelete = () => {
    if (!userId || !editingEvent) return;

    const performDelete = async () => {
      const res = await removeEvent(userId, editingEvent);
      if (!res.ok) {
        setBanner({
          type: 'error',
          message: res.error ?? 'No se pudo eliminar la actividad.',
        });
        return;
      }
      router.back();
    };

    if (Platform.OS === 'web') {
      performDelete();
      return;
    }

    Alert.alert(
      'Eliminar actividad',
      `¿Seguro que deseas eliminar "${editingEvent.title}"? También se cancelará su recordatorio.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: performDelete },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.xl,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              {isEditing ? 'EDITAR ACTIVIDAD' : 'NUEVA ACTIVIDAD'}
            </Text>
            <Text style={[styles.screenTitle, { color: colors.text }]}>
              {isEditing ? 'Actualizar registro' : 'Organizar entrega'}
            </Text>
          </View>

          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Cerrar formulario"
            style={[
              styles.closeBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <X size={20} color={colors.text} />
          </Pressable>
        </View>

        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shakeStyle,
          ]}
        >
          {banner ? (
            <FeedbackBanner type={banner.type} message={banner.message} />
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.text }]}>
              Tipo de actividad
            </Text>
            <View style={styles.typeRow}>
              {EVENT_TYPES.map((type) => {
                const selected = eventType === type;
                const Icon =
                  type === 'examen'
                    ? GraduationCap
                    : type === 'clase'
                      ? BookOpen
                      : FileText;
                const accent =
                  type === 'examen'
                    ? colors.error
                    : type === 'clase'
                      ? colors.info
                      : colors.primary;
                const softBg =
                  type === 'examen'
                    ? colors.errorSoft
                    : type === 'clase'
                      ? colors.infoSoft
                      : colors.accentSoft;

                return (
                  <Pressable
                    key={type}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setEventType(type);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[
                      styles.typeBtn,
                      {
                        backgroundColor: selected ? softBg : colors.surface,
                        borderColor: selected ? accent : colors.border,
                        borderWidth: selected ? 1.5 : 1,
                      },
                    ]}
                  >
                    <Icon
                      size={16}
                      color={selected ? accent : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.typeBtnText,
                        { color: selected ? accent : colors.textSecondary },
                      ]}
                    >
                      {EVENT_TYPE_META[type].label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <FormField
            label="Título"
            placeholder="Ej. Parcial de Ingeniería de Software"
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              setTitleError(validateTitle(value));
            }}
            error={titleError}
            leftIcon={<Type size={18} color={colors.textSecondary} />}
          />

          <View style={styles.fieldGroup}>
            <FormField
              label="Materia / Asignatura (opcional)"
              placeholder="Ej. Gestión de Proyectos"
              value={subject}
              onChangeText={setSubject}
              leftIcon={<BookOpen size={18} color={colors.textSecondary} />}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subjectChipsRow}
            >
              {COMMON_SUBJECTS.map((item) => {
                const active =
                  subject.trim().toLowerCase() === item.toLowerCase();
                return (
                  <Pressable
                    key={item}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setSubject(item);
                    }}
                    style={[
                      styles.subjectChip,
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
                        styles.subjectChipText,
                        {
                          color: active ? colors.primary : colors.textSecondary,
                        },
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.text }]}>
              Descripción o notas (opcional)
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Temas a repasar, salón o enlaces clave..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
            />
          </View>

          <DateTimeField
            value={dueDate}
            onChange={(next) => {
              setDueDate(next);
              setDateError(undefined);
            }}
            error={dateError}
          />

          <PrioritySelector value={priority} onChange={setPriority} />

          <ReminderSection
            enabled={reminderEnabled}
            offsetMinutes={reminderOffset}
            onToggleEnabled={(val) => {
              setReminderEnabled(val);
              setPermissionNotice(null);
            }}
            onChangeOffset={setReminderOffset}
            permissionNotice={permissionNotice}
          />
        </Animated.View>

        <View style={styles.actions}>
          <PrimaryButton
            title={isEditing ? 'Guardar cambios' : 'Guardar actividad'}
            onPress={handleSave}
            loading={isSubmitting}
          />

          {isEditing ? (
            <PrimaryButton
              title="Eliminar actividad"
              variant="danger"
              onPress={handleDelete}
              disabled={isSubmitting}
              icon={<Trash2 size={18} color={colors.error} />}
            />
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    gap: SPACING.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    padding: SPACING.xl,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    gap: SPACING.lg,
  },
  fieldGroup: {
    gap: SPACING.sm,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  typeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  typeBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  typeBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  subjectChipsRow: {
    gap: SPACING.xs + 2,
    paddingRight: SPACING.sm,
  },
  subjectChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  subjectChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 84,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    fontSize: 14.5,
    lineHeight: 20,
  },
  actions: {
    gap: SPACING.md,
  },
});
