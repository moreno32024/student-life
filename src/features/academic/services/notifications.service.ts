import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  AcademicEventType,
  EVENT_TYPE_META,
  REMINDER_OPTIONS,
  ReminderOffsetMinutes,
} from '../types/academic.types';

const ANDROID_CHANNEL_ID = 'academic-reminders';

let handlerInitialized = false;

export function initNotificationsHandler(): void {
  if (Platform.OS === 'web' || handlerInitialized) {
    return;
  }
  handlerInitialized = true;

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Ignore in environments where native notifications module is unavailable
  }
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'Recordatorios Académicos',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2563EB',
        sound: 'default',
      });
    }

    const current = await Notifications.getPermissionsAsync();
    if (current.granted || current.status === 'granted') {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync();
    return Boolean(requested.granted || requested.status === 'granted');
  } catch {
    return false;
  }
}

export async function getNotificationPermissionStatus(): Promise<
  'granted' | 'denied' | 'undetermined' | 'unsupported'
> {
  if (Platform.OS === 'web') {
    return 'unsupported';
  }
  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.granted || perms.status === 'granted') return 'granted';
    if (perms.status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'unsupported';
  }
}

export interface ScheduleReminderParams {
  title: string;
  subject?: string | null;
  eventType: AcademicEventType;
  dueDate: string;
  offsetMinutes: ReminderOffsetMinutes;
}

export interface ScheduleReminderResult {
  notificationId: string | null;
  permissionDenied?: boolean;
  skippedPastTrigger?: boolean;
}

export async function scheduleAcademicReminder(
  params: ScheduleReminderParams
): Promise<ScheduleReminderResult> {
  if (Platform.OS === 'web') {
    return { notificationId: null };
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return { notificationId: null, permissionDenied: true };
  }

  const dueTs = new Date(params.dueDate).getTime();
  if (Number.isNaN(dueTs)) {
    return { notificationId: null, skippedPastTrigger: true };
  }

  const triggerTs = dueTs - params.offsetMinutes * 60_000;
  if (triggerTs <= Date.now() + 5_000) {
    return { notificationId: null, skippedPastTrigger: true };
  }

  const typeLabel = EVENT_TYPE_META[params.eventType].label;
  const offsetOption = REMINDER_OPTIONS.find(
    (opt) => opt.minutes === params.offsetMinutes
  );
  const offsetText = offsetOption ? offsetOption.label.toLowerCase() : 'pronto';
  const subjectPrefix = params.subject?.trim()
    ? `${params.subject.trim()} · `
    : '';

  try {
    initNotificationsHandler();
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${typeLabel}: ${params.title.trim()}`,
        body: `${subjectPrefix}Programado (${offsetText})`,
        sound: true,
        data: {
          eventType: params.eventType,
          dueDate: params.dueDate,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(triggerTs),
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
      },
    });

    return { notificationId: id };
  } catch {
    return { notificationId: null };
  }
}

export async function cancelAcademicReminder(
  notificationId?: string | null
): Promise<void> {
  if (Platform.OS === 'web' || !notificationId) {
    return;
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore if already delivered or removed by OS
  }
}
