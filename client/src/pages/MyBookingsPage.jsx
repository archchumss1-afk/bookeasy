import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, listMyBookings } from '../services/bookingService.js';
import { getErrorMessage } from '../utils/errors.js';
import { getNow, toMinutes } from '../utils/date.js';
import BookingRow from '../components/BookingRow.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

function classify(booking, now) {
  if (booking.status === 'cancelled') return 'cancelled';
  const future = booking.date > now.date || (booking.date === now.date && toMinutes(booking.startTime) > now.minutes);
  return future ? 'upcoming' : 'past';
}

function Section({ title, bookings, kind, onCancel }) {
  if (bookings.length === 0) return null;
  return (
    <section aria-labelledby={`${kind}-heading`} className="mt-8">
      <h2 id={`${kind}-heading`} className="mb-3 font-display text-xl font-semibold">
        {title}
      </h2>
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
        {bookings.map((b) => (
          <BookingRow key={b._id} booking={b} kind={b.kind || kind} onCancel={onCancel} />
        ))}
      </ul>
    </section>
  );
}

export default function MyBookingsPage() {
  const [state, setState] = useState({ status: 'loading', bookings: [], error: '' });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, status: 'loading' }));
    listMyBookings(controller.signal)
      .then(({ bookings }) => setState({ status: 'success', bookings, error: '' }))
      .catch((err) => {
        if (err?.code === 'ERR_CANCELED') return;
        setState({ status: 'error', bookings: [], error: getErrorMessage(err, 'We could not load your bookings.') });
      });
    return () => controller.abort();
  }, [retryKey]);

  async function handleCancel(booking) {
    await cancelBooking(booking._id);
    // Reload the list quietly so the row moves to "Past and cancelled"
    const { bookings } = await listMyBookings();
    setState({ status: 'success', bookings, error: '' });
  }

  const now = getNow();
  const grouped = { upcoming: [], other: [] };
  for (const booking of state.bookings) {
    const kind = classify(booking, now);
    (kind === 'upcoming' ? grouped.upcoming : grouped.other).push({ ...booking, kind });
  }
  // Soonest first for upcoming, most recent first for the rest (the API sends newest first)
  grouped.upcoming.reverse();

  return (
    <div className="mx-auto max-w-3xl py-4">
      <h1 className="font-display text-3xl font-bold tracking-tight">My bookings</h1>

      {state.status === 'loading' && (
        <p role="status" className="mt-6 text-ink-soft">
          Loading your bookings...
        </p>
      )}

      {state.status === 'error' && (
        <div className="mt-6">
          <ErrorMessage onRetry={() => setRetryKey((k) => k + 1)}>{state.error}</ErrorMessage>
        </div>
      )}

      {state.status === 'success' && state.bookings.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-display text-lg font-semibold">You have no bookings yet.</p>
          <p className="mt-1 text-ink-soft">Find a clinic or salon and pick a time that suits you.</p>
          <Link to="/" className="mt-4 inline-block font-semibold text-pine underline underline-offset-2">
            Find a business
          </Link>
        </div>
      )}

      {state.status === 'success' && state.bookings.length > 0 && (
        <>
          {grouped.upcoming.length === 0 && (
            <p className="mt-6 text-ink-soft">
              Nothing coming up.{' '}
              <Link to="/" className="font-semibold text-pine underline underline-offset-2">
                Book an appointment
              </Link>
            </p>
          )}
          <Section title="Upcoming" kind="upcoming" bookings={grouped.upcoming} onCancel={handleCancel} />
          <Section title="Past and cancelled" kind="past" bookings={grouped.other} onCancel={handleCancel} />
        </>
      )}
    </div>
  );
}
