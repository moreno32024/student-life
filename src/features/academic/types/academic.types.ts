export type AcademicEventType = 'tarea' | 'clase' | 'examen';

export type AcademicPriority = 'alta' | 'media' | 'baja';

export type ReminderOffsetMinutes = 0 | 15 | 60 | 1440;

export type AcademicStatusFilter = 'todas' | 'pendientes' | 'completadas';

export interface AcademicEvent {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  subject: string | null;
  event_type: AcademicEventType;
  priority: AcademicPriority;
  due_date: string;
  is_completed: boolean;
  reminder_enabled: boolean;
  reminder_offset_minutes: ReminderOffsetMinutes;
  notification_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateAcademicEventInput {
  title: string;
  description?: string | null;
  subject?: string | null;
  event_type: AcademicEventType;
  priority: AcademicPriority;
  due_date: string;
  reminder_enabled: boolean;
  reminder_offset_minutes: ReminderOffsetMinutes;
  notification_id?: string | null;
}

export interface UpdateAcademicEventInput {
  title?: string;
  description?: string | null;
  subject?: string | null;
  event_type?: AcademicEventType;
  priority?: AcademicPriority;
  due_date?: string;
  is_completed?: boolean;
  reminder_enabled?: boolean;
  reminder_offset_minutes?: ReminderOffsetMinutes;
  notification_id?: string | null;
}

export const EVENT_TYPE_META: Record<
  AcademicEventType,
  { label: string; pluralLabel: string; dotColor: string; darkDotColor: string }
> = {
  tarea: {
    label: 'Tarea',
    pluralLabel: 'Tareas',
    dotColor: '#2563EB',
    darkDotColor: '#3B82F6',
  },
  clase: {
    label: 'Clase',
    pluralLabel: 'Clases',
    dotColor: '#0EA5E9',
    darkDotColor: '#38BDF8',
  },
  examen: {
    label: 'Examen',
    pluralLabel: 'Exámenes',
    dotColor: '#EF4444',
    darkDotColor: '#F87171',
  },
};

export const PRIORITY_META: Record<
  AcademicPriority,
  { label: string; color: string; darkColor: string }
> = {
  alta: {
    label: 'Alta',
    color: '#EF4444',
    darkColor: '#F87171',
  },
  media: {
    label: 'Media',
    color: '#F59E0B',
    darkColor: '#FBBF24',
  },
  baja: {
    label: 'Baja',
    color: '#10B981',
    darkColor: '#34D399',
  },
};

export const REMINDER_OPTIONS: Array<{
  minutes: ReminderOffsetMinutes;
  label: string;
  shortLabel: string;
}> = [
  { minutes: 0, label: 'A la hora exacta', shortLabel: 'Hora exacta' },
  { minutes: 15, label: '15 minutos antes', shortLabel: '15 min antes' },
  { minutes: 60, label: '1 hora antes', shortLabel: '1 hora antes' },
  { minutes: 1440, label: '1 día antes', shortLabel: '1 día antes' },
];

export const COMMON_SUBJECTS: string[] = [
  'Gestión de Proyectos',
  'Ingeniería de Software',
  'Bases de Datos',
  'Cálculo',
  'Física',
  'Inglés',
];
