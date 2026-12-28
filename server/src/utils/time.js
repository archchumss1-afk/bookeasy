// All dates are plain "YYYY-MM-DD" strings and all times are "HH:mm" strings in the
// business's local timezone. That avoids timezone bugs when comparing and storing them.

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const toHHmm = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// 0 = Sunday ... 6 = Saturday (same as the Availability model)
export const dayOfWeekFor = (dateStr) => new Date(`${dateStr}T00:00:00Z`).getUTCDay();

export const addDays = (dateStr, days) => {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

// Rejects things like 2026-02-31 that match the pattern but are not real dates
export const isRealDate = (dateStr) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  try {
    return new Date(`${dateStr}T00:00:00Z`).toISOString().slice(0, 10) === dateStr;
  } catch {
    return false;
  }
};

// "Right now" as seen on the business's wall clock
export function getLocalNow(timeZone = process.env.TIMEZONE || 'Asia/Colombo', now = new Date()) {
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
