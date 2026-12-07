export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function formatRelativeTime(isoString: string, now: Date = new Date()): string {
  const then = new Date(isoString);
  const diffMs = Math.max(0, now.getTime() - then.getTime());
  const diffMinutes = Math.floor(diffMs / 60_000);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 30) return `${diffDays} days ago`;

  return then.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function getLastSevenDayKeys(now: Date = new Date()): Array<{ dateKey: string; shortDay: string; fullDay: string }> {
  // Ordered Monday -> Sunday for the current week or trailing 7 days anchored to Mon..Sun
  // Using trailing 7 days ending today, or current Mon-Sun week:
  const currentDay = now.getDay(); // 0 Sun .. 6 Sat
  const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = addDays(now, mondayOffset);

  const dayNames = [
    { short: 'Mon', full: 'Monday' },
    { short: 'Tue', full: 'Tuesday' },
    { short: 'Wed', full: 'Wednesday' },
    { short: 'Thu', full: 'Thursday' },
    { short: 'Fri', full: 'Friday' },
    { short: 'Sat', full: 'Saturday' },
    { short: 'Sun', full: 'Sunday' },
  ];

  return dayNames.map((d, idx) => ({
    dateKey: toDateKey(addDays(monday, idx)),
    shortDay: d.short,
    fullDay: d.full,
  }));
}
