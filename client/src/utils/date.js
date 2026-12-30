// Dates are "YYYY-MM-DD" strings and times are "HH:mm" strings in the BUSINESS's timezone.
// This matches how the API stores them, so there is no timezone conversion to get wrong.
export const BUSINESS_TIMEZONE = import.meta.env.VITE_TIMEZONE || 'Asia/Colombo';

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// "Right now" on the business's wall clock
export function getNow(timeZone = BUSINESS_TIMEZONE, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export const addDays = (dateStr, days) => {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

// 0 = Sunday ... 6 = Saturday (same numbering as the API)
export const dayOfWeekOf = (dateStr) => new Date(`${dateStr}T00:00:00Z`).getUTCDay();

const formatter = (options) => (dateStr) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(`${dateStr}T00:00:00Z`));

export const formatDateShort = formatter({ weekday: 'short', day: 'numeric', month: 'short' }); // Mon 21 Dec
export const formatDateLong = formatter({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const formatMonthShort = formatter({ month: 'short' });
export const dayNumber = (dateStr) => Number(dateStr.slice(8));

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`;
}

export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export const formatPrice = (amount) => `LKR ${Number(amount).toLocaleString('en-US')}`;

// A 3-week calendar starting today. `null` cells line the first day up under its weekday.
export function buildCalendar(today, weeks = 3) {
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(today, i));
  return [...Array(dayOfWeekOf(today)).fill(null), ...days];
}
