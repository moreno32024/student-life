import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { useAcademicStore } from '../store/useAcademicStore';
import {
  AcademicEvent,
  AcademicEventType,
  AcademicPriority,
  AcademicStatusFilter,
} from '../types/academic.types';
import { isDueWithinHours, toLocalDateKey } from '../utils/date-format';

export function useAcademicEvents() {
  const userId = useAuthStore((s) => s.user?.id ?? null);

  const events = useAcademicStore((s) => s.events);
  const loadedUserId = useAcademicStore((s) => s.loadedUserId);
  const isLoading = useAcademicStore((s) => s.isLoading);
  const isSubmitting = useAcademicStore((s) => s.isSubmitting);
  const error = useAcademicStore((s) => s.error);
  const fetchEvents = useAcademicStore((s) => s.fetchEvents);
  const toggleComplete = useAcademicStore((s) => s.toggleComplete);
  const reset = useAcademicStore((s) => s.reset);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<AcademicStatusFilter>('pendientes');
  const [priorityFilter, setPriorityFilter] = useState<AcademicPriority | 'todas'>(
    'todas'
  );
  const [typeFilter, setTypeFilter] = useState<AcademicEventType | 'todos'>(
    'todos'
  );

  useEffect(() => {
    if (!userId) {
      if (loadedUserId !== null) {
        reset();
      }
      return;
    }

    if (loadedUserId !== userId) {
      fetchEvents(userId, true);
    }
  }, [userId, loadedUserId, fetchEvents, reset]);

  const refresh = useCallback(async () => {
    if (!userId) return;
    await fetchEvents(userId, true);
  }, [userId, fetchEvents]);

  const handleToggleComplete = useCallback(
    async (event: AcademicEvent) => {
      if (!userId) return { ok: false, error: 'Sesión no disponible.' };
      return toggleComplete(userId, event);
    },
    [userId, toggleComplete]
  );

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return events.filter((item) => {
      if (statusFilter === 'pendientes' && item.is_completed) return false;
      if (statusFilter === 'completadas' && !item.is_completed) return false;
      if (priorityFilter !== 'todas' && item.priority !== priorityFilter) {
        return false;
      }
      if (typeFilter !== 'todos' && item.event_type !== typeFilter) {
        return false;
      }

      if (query) {
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesSubject = (item.subject ?? '').toLowerCase().includes(query);
        const matchesDesc = (item.description ?? '')
          .toLowerCase()
          .includes(query);
        if (!matchesTitle && !matchesSubject && !matchesDesc) {
          return false;
        }
      }

      return true;
    });
  }, [events, searchQuery, statusFilter, priorityFilter, typeFilter]);

  const eventsByDateKey = useMemo(() => {
    const map: Record<string, AcademicEvent[]> = {};
    for (const item of events) {
      const key = toLocalDateKey(item.due_date);
      if (!map[key]) {
        map[key] = [];
      }
      map[key].push(item);
    }
    return map;
  }, [events]);

  const metrics = useMemo(() => {
    const todayKey = toLocalDateKey(new Date());
    const todayEvents = eventsByDateKey[todayKey] ?? [];
    const todayPendingCount = todayEvents.filter((e) => !e.is_completed).length;
    const todayCompletedCount = todayEvents.filter((e) => e.is_completed).length;
    const todayTotalCount = todayEvents.length;

    const totalCount = events.length;
    const completedCount = events.filter((e) => e.is_completed).length;
    const pendingCount = totalCount - completedCount;
    const overallCompletionPercent =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const examsSoonCount = events.filter(
      (e) =>
        e.event_type === 'examen' &&
        !e.is_completed &&
        isDueWithinHours(e.due_date, 24 * 7)
    ).length;

    const urgentUpcomingEvents = events
      .filter((e) => !e.is_completed)
      .slice(0, 5);

    return {
      todayKey,
      todayPendingCount,
      todayCompletedCount,
      todayTotalCount,
      totalCount,
      completedCount,
      pendingCount,
      overallCompletionPercent,
      examsSoonCount,
      urgentUpcomingEvents,
    };
  }, [events, eventsByDateKey]);

  return {
    userId,
    events,
    filteredEvents,
    eventsByDateKey,
    metrics,
    isLoading,
    isSubmitting,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    typeFilter,
    setTypeFilter,
    refresh,
    toggleComplete: handleToggleComplete,
  };
}
