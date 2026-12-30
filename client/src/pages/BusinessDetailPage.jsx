import { BusinessImage } from '../components/BusinessRow.jsx';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBusiness } from '../services/businessService.js';
import { getErrorMessage } from '../utils/errors.js';
import { BUSINESS_TYPE_LABELS } from '../utils/constants.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import HoursList from '../components/HoursList.jsx';
import BookingPanel from '../components/booking/BookingPanel.jsx';

export default function BusinessDetailPage() {
  const { id } = useParams();
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: '' });
    getBusiness(id, controller.signal)
      .then((data) => setState({ status: 'success', data, error: '' }))
      .catch((err) => {
        if (err?.code === 'ERR_CANCELED') return;
        const notFound = err?.response?.status === 404 || err?.response?.status === 400;
        setState({
          status: 'error',
          data: null,
          error: notFound ? 'We could not find that business.' : getErrorMessage(err),
        });
      });
    return () => controller.abort();
  }, [id]);

  return (
    <div>
      <Link to="/" className="text-sm font-medium text-pine underline underline-offset-2">
        Back to all businesses
      </Link>

      {state.status === 'loading' && (
        <p role="status" className="mt-8 text-ink-soft">
          Loading business...
        </p>
      )}
      {state.status === 'error' && (
        <div className="mt-6 max-w-xl">
          <ErrorMessage>{state.error}</ErrorMessage>
        </div>
      )}

      {state.status === 'success' && (
        <article className="mt-6">
          <header className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{state.data.business.name}</h1>
            <p className="mt-1 text-ink-soft">
              {BUSINESS_TYPE_LABELS[state.data.business.type]} in {state.data.business.city}
            </p>
            {state.data.business.description && <p className="mt-4 max-w-prose">{state.data.business.description}</p>}
          </header>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <aside className="space-y-6">
              <BusinessImage business={state.data.business} />
              <section aria-labelledby="visit-heading">
                <h2 id="visit-heading" className="font-display text-lg font-semibold">
                  Visit
                </h2>
                <p className="mt-1">{state.data.business.address}</p>
                {state.data.business.phone && <p className="text-ink-soft">{state.data.business.phone}</p>}
              </section>
              <section aria-labelledby="hours-heading">
                <h2 id="hours-heading" className="mb-2 font-display text-lg font-semibold">
                  Opening hours
                </h2>
                <HoursList availability={state.data.availability} />
              </section>
            </aside>

            <section aria-labelledby="book-heading">
              <h2 id="book-heading" className="mb-3 font-display text-lg font-semibold">
                Book an appointment
              </h2>
              <BookingPanel
                business={state.data.business}
                services={state.data.services}
                availability={state.data.availability}
              />
            </section>
          </div>
        </article>
      )}
    </div>
  );
}
