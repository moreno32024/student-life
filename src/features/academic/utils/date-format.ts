const MONTHS_SHORT = [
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
] as const;

const MONTHS_FULL = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

const WEEKDAYS_FULL = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
] as const;

const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'] as const;

/**
 * Formats a Date or ISO string into local YYYY-MM-DD without UTC day-shift bugs.
 */
export function toLocalDateKey(input: Date | string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map((n) => Number(n));
  return new Date(y, (m || 1) - 1, d || 1, 9, 0, 0, 0);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function formatTime12h(input: Date | string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${hours}:${minutes} ${suffix}`;
}

export function formatFriendlyDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const tomorrowKey = toLocalDateKey(addDays(now, 1));
  const yesterdayKey = toLocalDateKey(addDays(now, -1));
  const targetKey = toLocalDateKey(date);
  const timeStr = formatTime12h(date);

  if (targetKey === todayKey) return `Hoy, ${timeStr}`;
  if (targetKey === tomorrowKey) return `Mañana, ${timeStr}`;
  if (targetKey === yesterdayKey) return `Ayer, ${timeStr}`;

  const day = date.getDate();
  const month = MONTHS_SHORT[date.getMonth()];
  return `${day} ${month}, ${timeStr}`;
}

export function formatShortDate(input: Date | string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatFullSpanishDate(dateKey: string): string {
  const date = parseLocalDateKey(dateKey);
  const weekday = WEEKDAYS_FULL[date.getDay()];
  const month = MONTHS_FULL[date.getMonth()];
  return `${weekday}, ${date.getDate()} de ${month}`;
}

export function getWeekDaysForDateKey(dateKey: string): Array<{
  dateKey: string;
  weekdayShort: string;
  dayNumber: number;
}> {
  const center = parseLocalDateKey(dateKey);
  // Start week on Monday (ISO-style for university schedule)
  const dayOfWeek = center.getDay(); // 0 = Sun, 1 = Mon ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = addDays(center, diffToMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const d = addDays(monday, index);
    return {
      dateKey: toLocalDateKey(d),
      weekdayShort: WEEKDAYS_SHORT[d.getDay()],
      dayNumber: d.getDate(),
    };
  });
}

export function isOverdue(iso: string, isCompleted: boolean): boolean {
  if (isCompleted) return false;
  const ts = new Date(iso).getTime();
  return !Number.isNaN(ts) && ts < Date.now();
}

export function isDueWithinHours(iso: string, hours: number): boolean {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return false;
  const now = Date.now();
  return ts >= now && ts <= now + hours * 3600_000;
}
