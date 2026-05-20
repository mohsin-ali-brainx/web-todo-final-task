import {
  differenceInHours,
  format,
  formatDistanceToNow,
  isPast,
  parseISO,
} from 'date-fns';

export type DueDateUrgency = 'overdue' | 'soon' | 'normal';

export function formatDate(dateString: string | null): string {
  if (!dateString) {
    return '';
  }
  return format(parseISO(dateString), 'MMM d, yyyy');
}

export function formatDateTime(dateString: string | null): string {
  if (!dateString) {
    return '';
  }
  return format(parseISO(dateString), 'MMM d, yyyy h:mm a');
}

export function formatRelative(dateString: string): string {
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
}

export function isOverdue(dateString: string | null, completed: boolean): boolean {
  if (!dateString || completed) {
    return false;
  }
  return isPast(parseISO(dateString));
}

export function getDueDateUrgency(
  dateString: string | null,
  completed: boolean,
): DueDateUrgency {
  if (!dateString || completed) {
    return 'normal';
  }
  const date = parseISO(dateString);
  if (isPast(date)) {
    return 'overdue';
  }
  if (differenceInHours(date, new Date()) < 24) {
    return 'soon';
  }
  return 'normal';
}
