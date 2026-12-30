import { useState } from 'react';
import { Link } from 'react-router-dom';
import { dayNumber, formatDateShort, formatMonthShort, formatPrice, formatTime } from '../utils/date.js';
import { getErrorMessage } from '../utils/errors.js';

const STATUS_BADGE = {
  upcoming: { label: 'Confirmed', className: 'bg-pine-tint text-pine-dark' },
  past: { label: 'Completed', className: 'bg-mist text-ink-soft' },
  cancelled: { label: 'Cancelled', className: 'bg-danger-tint text-danger' },
};

// `kind` is "upcoming", "past" or "cancelled"; only upcoming bookings can be cancelled
export default function BookingRow({ booking, kind, onCancel }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const badge = STATUS_BADGE[kind];

  async function handleCancel() {
    setBusy(true);
    setError('');
    try {
      await onCancel(booking);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not cancel this booking.'));
      setConfirming(false);
      setBusy(false);
    }
  }

  return (
    <li className="flex flex-wrap items-start gap-x-5 gap-y-3 bg-surface px-4 py-4 sm:px-5">
      {/* Date "stub" */}
      <div aria-hidden="true" className={`w-14 shrink-0 text-center ${kind === 'upcoming' ? '' : 'opacity-60'}`}>
        <p className="font-display text-3xl font-bold leading-none tabular-nums">{dayNumber(booking.date)}</p>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-ink-soft">{formatMonthShort(booking.date)}</p>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className={`font-display text-lg font-semibold ${kind === 'cancelled' ? 'line-through' : ''}`}>
            {booking.serviceName}
          </p>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}>{badge.label}</span>
        </div>
        <p className="text-sm">
          {booking.business?._id ? (
            <Link to={`/businesses/${booking.business._id}`} className="font-medium text-pine underline underline-offset-2">
              {booking.business.name}
            </Link>
          ) : (
            <span className="font-medium">{booking.business?.name}</span>
          )}
          {booking.business?.city && <span className="text-ink-soft">, {booking.business.city}</span>}
        </p>
        <p className="text-sm text-ink-soft tabular-nums">
          {formatDateShort(booking.date)}, {formatTime(booking.startTime)} to {formatTime(booking.endTime)}, {formatPrice(booking.price)}
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </div>

      {kind === 'upcoming' && (
        <div className="flex flex-wrap items-center gap-2 self-center max-sm:w-full">
          {confirming ? (
            <>
              <span className="text-sm text-ink-soft max-sm:w-full">Cancel this booking?</span>
              <button
                type="button"
                onClick={handleCancel}
                disabled={busy}
                className="rounded-md bg-danger px-3 py-2 text-sm font-semibold text-mist disabled:opacity-60"
              >
                {busy ? 'Cancelling...' : 'Yes, cancel it'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-md border border-line px-3 py-2 text-sm font-semibold hover:bg-pine-tint"
              >
                Keep it
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-md border border-line px-3 py-2 text-sm font-semibold text-danger hover:bg-danger-tint"
            >
              Cancel booking
            </button>
          )}
        </div>
      )}
    </li>
  );
}
