import { addDays, format, parseISO, startOfWeek, subDays } from 'date-fns';

/** Local calendar date as YYYY-MM-DD (avoids UTC day-shift bugs). */
export function toDateKey(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseDateKey(dateKey: string): Date {
  return parseISO(dateKey);
}

export function formatDisplayDate(dateKey: string): string {
  return format(parseDateKey(dateKey), 'EEE, MMM d');
}

export function formatLongDate(dateKey: string): string {
  return format(parseDateKey(dateKey), 'EEEE, MMMM d, yyyy');
}

export function shiftDateKey(dateKey: string, days: number): string {
  return toDateKey(addDays(parseDateKey(dateKey), days));
}

export function greetingForNow(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function lastNDateKeys(n: number, end: Date = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => toDateKey(subDays(end, n - 1 - i)));
}

export function weekDateKeys(reference: Date = new Date()): string[] {
  const start = startOfWeek(reference, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => toDateKey(addDays(start, i)));
}
