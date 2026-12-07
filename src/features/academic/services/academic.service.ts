import { supabase } from '@/shared/lib/supabase';
import {
  AcademicEvent,
  CreateAcademicEventInput,
  UpdateAcademicEventInput,
} from '../types/academic.types';

const ACADEMIC_COLUMNS =
  'id, user_id, title, description, subject, event_type, priority, due_date, is_completed, reminder_enabled, reminder_offset_minutes, notification_id, created_at, updated_at';

function mapAcademicSupabaseError(error: unknown, fallback: string): Error {
  const err = error as { code?: string; message?: string } | null;
  const code = err?.code ?? '';
  const msg = (err?.message ?? '').toLowerCase();

  if (code === '42P01' || code === 'PGRST205' || msg.includes('academic_events')) {
    return new Error(
      'Falta crear la tabla academic_events en Supabase. Ejecuta la migración del Sprint 2 en el SQL Editor.'
    );
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return new Error('Sin conexión con el servidor. Verifica tu internet.');
  }
  if (err?.message) {
    return new Error(err.message);
  }
  return new Error(fallback);
}

export async function listAcademicEvents(
  userId: string
): Promise<AcademicEvent[]> {
  const { data, error } = await supabase
    .from('academic_events')
    .select(ACADEMIC_COLUMNS)
    .eq('user_id', userId)
    .order('due_date', { ascending: true });

  if (error) {
    throw mapAcademicSupabaseError(
      error,
      'No se pudieron cargar tus actividades académicas.'
    );
  }

  return (data ?? []) as AcademicEvent[];
}

export async function createAcademicEvent(
  userId: string,
  input: CreateAcademicEventInput
): Promise<AcademicEvent> {
  const { data, error } = await supabase
    .from('academic_events')
    .insert({
      user_id: userId,
      title: input.title.trim(),
      description: input.description?.trim() ? input.description.trim() : null,
      subject: input.subject?.trim() ? input.subject.trim() : null,
      event_type: input.event_type,
      priority: input.priority,
      due_date: input.due_date,
      is_completed: false,
      reminder_enabled: input.reminder_enabled,
      reminder_offset_minutes: input.reminder_offset_minutes,
      notification_id: input.notification_id ?? null,
    })
    .select(ACADEMIC_COLUMNS)
    .single();

  if (error) {
    throw mapAcademicSupabaseError(
      error,
      'No se pudo guardar la actividad académica.'
    );
  }

  return data as AcademicEvent;
}

export async function updateAcademicEvent(
  userId: string,
  eventId: string,
  input: UpdateAcademicEventInput
): Promise<AcademicEvent> {
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.description !== undefined) {
    payload.description = input.description?.trim()
      ? input.description.trim()
      : null;
  }
  if (input.subject !== undefined) {
    payload.subject = input.subject?.trim() ? input.subject.trim() : null;
  }
  if (input.event_type !== undefined) payload.event_type = input.event_type;
  if (input.priority !== undefined) payload.priority = input.priority;
  if (input.due_date !== undefined) payload.due_date = input.due_date;
  if (input.is_completed !== undefined) payload.is_completed = input.is_completed;
  if (input.reminder_enabled !== undefined) {
    payload.reminder_enabled = input.reminder_enabled;
  }
  if (input.reminder_offset_minutes !== undefined) {
    payload.reminder_offset_minutes = input.reminder_offset_minutes;
  }
  if (input.notification_id !== undefined) {
    payload.notification_id = input.notification_id;
  }

  const { data, error } = await supabase
    .from('academic_events')
    .update(payload)
    .eq('id', eventId)
    .eq('user_id', userId)
    .select(ACADEMIC_COLUMNS)
    .single();

  if (error) {
    throw mapAcademicSupabaseError(
      error,
      'No se pudo actualizar la actividad académica.'
    );
  }

  return data as AcademicEvent;
}

export async function toggleAcademicEventCompletion(
  userId: string,
  eventId: string,
  isCompleted: boolean,
  notificationId: string | null
): Promise<AcademicEvent> {
  return updateAcademicEvent(userId, eventId, {
    is_completed: isCompleted,
    notification_id: notificationId,
  });
}

export async function deleteAcademicEvent(
  userId: string,
  eventId: string
): Promise<void> {
  const { error } = await supabase
    .from('academic_events')
    .delete()
    .eq('id', eventId)
    .eq('user_id', userId);

  if (error) {
    throw mapAcademicSupabaseError(
      error,
      'No se pudo eliminar la actividad académica.'
    );
  }
}
