import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { createBooking, getSlots } from '../../services/bookingService.js';
import { getErrorMessage } from '../../utils/errors.js';
import { formatDateLong, formatDuration, formatPrice, formatTime, getNow } from '../../utils/date.js';
import ErrorMessage from '../ErrorMessage.jsx';
import { btnPrimary, btnSecondary } from '../ui.js';
import StepHeading from './StepHeading.jsx';
import ServicePicker from './ServicePicker.jsx';
import DatePicker from './DatePicker.jsx';
import SlotPicker from './SlotPicker.jsx';

export default function BookingPanel({ business, services, availability }) {
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();

  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [slotStart, setSlotStart] = useState('');
  const [slotsState, setSlotsState] = useState({ status: 'idle', slots: [], error: '' });
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const today = useMemo(() => getNow().date, []);
  const openDays = useMemo(() => new Set(availability.map((a) => a.dayOfWeek)), [availability]);
  const service = services.find((s) => s._id === serviceId);
  const slot = slotsState.slots.find((s) => s.startTime === slotStart);

  // Whenever the service or the day changes, ask the server which times are free
  useEffect(() => {
    if (!serviceId || !date) {
      setSlotsState({ status: 'idle', slots: [], error: '' });
      return undefined;
    }
    const controller = new AbortController();
    setSlotsState({ status: 'loading', slots: [], error: '' });
    getSlots(business._id, { date, serviceId }, controller.signal)
      .then(({ slots }) => setSlotsState({ status: 'success', slots, error: '' }))
      .catch((err) => {
        if (err?.code === 'ERR_CANCELED') return;
        setSlotsState({ status: 'error', slots: [], error: getErrorMessage(err, 'Could not load the free times.') });
      });
    return () => controller.abort();
  }, [business._id, serviceId, date, reloadKey]);

  function chooseService(id) {
    setServiceId(id);
    setSlotStart('');
    setError('');
  }

  function chooseDate(value) {
    setDate(value);
    setSlotStart('');
    setError('');
  }

  async function handleConfirm() {
    setSubmitting(true);
    setError('');
    try {
      const { booking } = await createBooking({ businessId: business._id, serviceId, date, startTime: slot.startTime });
      setConfirmed(booking);
    } catch (err) {
      setError(getErrorMessage(err, 'We could not complete your booking.'));
      if (err?.response?.status === 409) {
        // Someone else got there first: refresh the list so the taken time disappears
        setSlotStart('');
        setReloadKey((k) => k + 1);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function startOver() {
    setConfirmed(null);
    setServiceId('');
    setDate('');
    setSlotStart('');
    setError('');
  }

  if (services.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-line bg-surface px-5 py-6 text-ink-soft">
        This business has not added any services yet, so online booking is not available.
      </p>
    );
  }

  if (confirmed) {
    return (
      <div role="status" className="rounded-xl border border-pine bg-pine-tint p-6">
        <h3 className="font-display text-2xl font-bold">You're booked at {business.name}</h3>
        <dl className="mt-4 space-y-1">
          <div className="flex gap-2">
            <dt className="text-ink-soft">Service</dt>
            <dd className="font-medium">{confirmed.serviceName}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-ink-soft">When</dt>
            <dd className="font-medium">
              {formatDateLong(confirmed.date)}, {formatTime(confirmed.startTime)} to {formatTime(confirmed.endTime)}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="text-ink-soft">Price</dt>
            <dd className="font-medium">{formatPrice(confirmed.price)}, paid at the business</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/my-bookings" className={btnPrimary}>
            View my bookings
          </Link>
          <button type="button" onClick={startOver} className={btnSecondary}>
            Book another time
          </button>
        </div>
      </div>
    );
  }

  const closedAllWeek = openDays.size === 0;

  return (
    <div className="space-y-8 rounded-xl border border-line bg-surface p-5 sm:p-6">
      <section aria-labelledby="step-service" className="space-y-3">
        <div id="step-service">
          <StepHeading number={1} title="Choose a service" active />
        </div>
        <ServicePicker services={services} value={serviceId} onChange={chooseService} />
      </section>

      <section aria-labelledby="step-day" className="space-y-3">
        <div id="step-day">
          <StepHeading number={2} title="Choose a day" active={Boolean(serviceId)} />
        </div>
        {closedAllWeek ? (
          <p className="text-sm text-ink-soft">This business has not set its working hours yet.</p>
        ) : (
          <DatePicker today={today} openDays={openDays} value={date} onChange={chooseDate} disabled={!serviceId} />
        )}
        {!serviceId && !closedAllWeek && <p className="text-sm text-ink-soft">Choose a service first.</p>}
      </section>

      <section aria-labelledby="step-time" className="space-y-3">
        <div id="step-time">
          <StepHeading number={3} title="Choose a time" active={Boolean(serviceId && date)} />
        </div>
        {serviceId && date ? (
          <SlotPicker
            state={slotsState}
            value={slotStart}
            onChange={setSlotStart}
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        ) : (
          <p className="text-sm text-ink-soft">Choose a service and a day to see the free times.</p>
        )}
      </section>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      {slot && service && (
        <section aria-label="Confirm booking" className="rounded-md bg-mist p-4">
          <p className="font-medium">
            {service.name}, {formatDateLong(date)}
          </p>
          <p className="text-ink-soft">
            {formatTime(slot.startTime)} to {formatTime(slot.endTime)} ({formatDuration(service.durationMinutes)}),{' '}
            {formatPrice(service.price)}
          </p>

          <div className="mt-4">
            {authLoading ? null : !user ? (
              <div className="flex flex-wrap items-center gap-3">
                <Link to="/login" state={{ from: location }} className={btnPrimary}>
                  Log in to book
                </Link>
                <Link to="/register" className="text-sm font-semibold text-pine underline underline-offset-2">
                  Create an account
                </Link>
              </div>
            ) : user.role !== 'customer' ? (
              <p className="text-sm text-ink-soft">Booking is only available on customer accounts. Log in with a customer account to book.</p>
            ) : (
              <button type="button" onClick={handleConfirm} disabled={submitting} className={btnPrimary}>
                {submitting ? 'Booking...' : 'Confirm booking'}
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
