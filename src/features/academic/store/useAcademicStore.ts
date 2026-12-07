import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import {
  createAcademicEvent,
  deleteAcademicEvent,
  listAcademicEvents,
  toggleAcademicEventCompletion,
  updateAcademicEvent,
} from '../services/academic.service';
import {
  cancelAcademicReminder,
  scheduleAcademicReminder,
} from '../services/notifications.service';
import {
  AcademicEvent,
  CreateAcademicEventInput,
  UpdateAcademicEventInput,
} from '../types/academic.types';

export interface SaveAcademicResult {
  ok: boolean;
  event?: AcademicEvent;
  error?: string;
  permissionDenied?: boolean;
  skippedPastTrigger?: boolean;
}

interface AcademicState {
  events: AcademicEvent[];
  loadedUserId: string | null;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  fetchEvents: (userId: string, force?: boolean) => Promise<void>;
  addEvent: (
    userId: string,
    input: Omit<CreateAcademicEventInput, 'notification_id'>
  ) => Promise<SaveAcademicResult>;
  editEvent: (
    userId: string,
    existing: AcademicEvent,
    input: Required<
      Pick<
        UpdateAcademicEventInput,
        | 'title'
        | 'event_type'
        | 'priority'
        | 'due_date'
        | 'reminder_enabled'
        | 'reminder_offset_minutes'
      >
    > &
      Pick<UpdateAcademicEventInput, 'description' | 'subject'>
  ) => Promise<SaveAcademicResult>;
  toggleComplete: (
    userId: string,
    event: AcademicEvent
  ) => Promise<{ ok: boolean; error?: string }>;
  removeEvent: (
    userId: string,
    event: AcademicEvent
  ) => Promise<{ ok: boolean; error?: string }>;
  reset: () => void;
}

function sortEventsByDueDate(items: AcademicEvent[]): AcademicEvent[] {
  return [...items].sort(
    (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  );
}

export const useAcademicStore = create<AcademicState>((set, get) => ({
  events: [],
  loadedUserId: null,
  isLoading: false,
  isSubmitting: false,
  error: null,

  fetchEvents: async (userId, force = false) => {
    if (!userId) return;
    if (!force && get().loadedUserId === userId && get().isLoading) return;

    set({ isLoading: true, error: null });
    try {
      const items = await listAcademicEvents(userId);
      set({
        events: sortEventsByDueDate(items),
        loadedUserId: userId,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudieron cargar las actividades.',
      });
    }
  },

  addEvent: async (userId, input) => {
    set({ isSubmitting: true, error: null });
    let notificationId: string | null = null;
    let permissionDenied = false;
    let skippedPastTrigger = false;

    try {
      if (input.reminder_enabled) {
        const scheduleRes = await scheduleAcademicReminder({
          title: input.title,
          subject: input.subject,
          eventType: input.event_type,
          dueDate: input.due_date,
          offsetMinutes: input.reminder_offset_minutes,
        });
        notificationId = scheduleRes.notificationId;
        permissionDenied = Boolean(scheduleRes.permissionDenied);
        skippedPastTrigger = Boolean(scheduleRes.skippedPastTrigger);
      }

      const created = await createAcademicEvent(userId, {
        ...input,
        notification_id: notificationId,
      });

      set((state) => ({
        events: sortEventsByDueDate([...state.events, created]),
        loadedUserId: userId,
      }));

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );

      return {
        ok: true,
        event: created,
        permissionDenied,
        skippedPastTrigger,
      };
    } catch (err) {
      if (notificationId) {
        await cancelAcademicReminder(notificationId);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo crear la actividad.',
      };
    } finally {
      set({ isSubmitting: false });
    }
  },

  editEvent: async (userId, existing, input) => {
    set({ isSubmitting: true, error: null });
    let nextNotificationId: string | null = null;
    let permissionDenied = false;
    let skippedPastTrigger = false;

    try {
      if (existing.notification_id) {
        await cancelAcademicReminder(existing.notification_id);
      }

      if (input.reminder_enabled && !existing.is_completed) {
        const scheduleRes = await scheduleAcademicReminder({
          title: input.title,
          subject: input.subject,
          eventType: input.event_type,
          dueDate: input.due_date,
          offsetMinutes: input.reminder_offset_minutes,
        });
        nextNotificationId = scheduleRes.notificationId;
        permissionDenied = Boolean(scheduleRes.permissionDenied);
        skippedPastTrigger = Boolean(scheduleRes.skippedPastTrigger);
      }

      const updated = await updateAcademicEvent(userId, existing.id, {
        ...input,
        notification_id: nextNotificationId,
      });

      set((state) => ({
        events: sortEventsByDueDate(
          state.events.map((item) => (item.id === existing.id ? updated : item))
        ),
      }));

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );

      return {
        ok: true,
        event: updated,
        permissionDenied,
        skippedPastTrigger,
      };
    } catch (err) {
      if (nextNotificationId) {
        await cancelAcademicReminder(nextNotificationId);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo actualizar la actividad.',
      };
    } finally {
      set({ isSubmitting: false });
    }
  },

  toggleComplete: async (userId, event) => {
    const nextCompleted = !event.is_completed;
    let nextNotificationId: string | null = event.notification_id;

    // Optimistic UI update
    const previousEvents = get().events;
    set({
      events: previousEvents.map((item) =>
        item.id === event.id ? { ...item, is_completed: nextCompleted } : item
      ),
    });

    if (nextCompleted) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      if (event.notification_id) {
        await cancelAcademicReminder(event.notification_id);
        nextNotificationId = null;
      }
    } else {
      Haptics.selectionAsync().catch(() => {});
      if (event.reminder_enabled) {
        const scheduleRes = await scheduleAcademicReminder({
          title: event.title,
          subject: event.subject,
          eventType: event.event_type,
          dueDate: event.due_date,
          offsetMinutes: event.reminder_offset_minutes,
        });
        nextNotificationId = scheduleRes.notificationId;
      }
    }

    try {
      const updated = await toggleAcademicEventCompletion(
        userId,
        event.id,
        nextCompleted,
        nextNotificationId
      );
      set((state) => ({
        events: state.events.map((item) =>
          item.id === event.id ? updated : item
        ),
      }));
      return { ok: true };
    } catch (err) {
      // Rollback optimistic change on failure
      set({ events: previousEvents });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo cambiar el estado de la tarea.',
      };
    }
  },

  removeEvent: async (userId, event) => {
    set({ isSubmitting: true, error: null });
    try {
      if (event.notification_id) {
        await cancelAcademicReminder(event.notification_id);
      }
      await deleteAcademicEvent(userId, event.id);
      set((state) => ({
        events: state.events.filter((item) => item.id !== event.id),
      }));
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo eliminar la actividad.',
      };
    } finally {
      set({ isSubmitting: false });
    }
  },

  reset: () => {
    set({
      events: [],
      loadedUserId: null,
      isLoading: false,
      isSubmitting: false,
      error: null,
    });
  },
}));
