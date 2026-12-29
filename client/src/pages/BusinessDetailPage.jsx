import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getBusiness } from '../services/businessService.js';
import { getErrorMessage } from '../utils/errors.js';
import { BUSINESS_TYPE_LABELS } from '../utils/constants.js';
import ErrorMessage from '../components/ErrorMessage.jsx';

export default function BusinessDetailPage() {
  const { id } = useParams();
  const [state, setState] = useState({ status: 'loading', business: null, error: '' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', business: null, error: '' });
    getBusiness(id, controller.signal)
      .then(({ business }) => setState({ status: 'success', business, error: '' }))
      .catch((err) => {
        if (err?.code === 'ERR_CANCELED') return;
        const notFound = err?.response?.status === 404 || err?.response?.status === 400;
        setState({
          status: 'error',
          business: null,
          error: notFound ? 'We could not find that business.' : getErrorMessage(err),
        });
      });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/" className="text-sm font-medium text-pine underline underline-offset-2">
        Back to all businesses
      </Link>

      {state.status === 'loading' && <p role="status" className="mt-8 text-ink-soft">Loading business...</p>}
      {state.status === 'error' && (
        <div className="mt-6">
          <ErrorMessage>{state.error}</ErrorMessage>
        </div>
      )}

      {state.status === 'success' && (
        <article className="mt-6">
          <h1 className="font-display text-3xl font-bold tracking-tight">{state.business.name}</h1>
          <p className="mt-1 text-ink-soft">
            {BUSINESS_TYPE_LABELS[state.business.type]} in {state.business.city}
          </p>
          <p className="mt-4">{state.business.address}</p>
          {state.business.phone && <p className="text-ink-soft">{state.business.phone}</p>}
          {state.business.description && <p className="mt-4 max-w-prose">{state.business.description}</p>}
          <p className="mt-8 rounded-md border border-dashed border-line bg-white px-4 py-3 text-ink-soft">
            Choosing a time and booking online is coming soon.
          </p>
        </article>
      )}
    </div>
  );
}
