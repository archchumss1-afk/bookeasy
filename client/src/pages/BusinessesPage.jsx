import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listBusinesses } from '../services/businessService.js';
import { getErrorMessage } from '../utils/errors.js';
import BusinessRow, { Pin } from '../components/BusinessRow.jsx';
import Pagination from '../components/Pagination.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

const PAGE_SIZE = 8;
const TYPE_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'clinic', label: 'Clinics' },
  { value: 'salon', label: 'Salons' },
];

export default function BusinessesPage() {
  // The URL is the source of truth for filters, so results can be bookmarked and shared
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const type = params.get('type') ?? '';
  const city = params.get('city') ?? '';
  const page = Number(params.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(search);
  const [cityInput, setCityInput] = useState(city);

  const [status, setStatus] = useState('loading'); // loading | success | error
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  const updateParams = useCallback(
    (changes) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, String(value));
            else next.delete(key);
          }
          if (!('page' in changes)) next.delete('page'); // any filter change goes back to page 1
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  // Update both filters together so typing and clearing never compete.
  useEffect(() => {
    if (searchInput.trim() === search && cityInput.trim() === city) return;
    const timer = setTimeout(() => {
      updateParams({ search: searchInput.trim(), city: cityInput.trim() });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, cityInput, search, city, updateParams]);

  // Fetch whenever the URL filters change. Cancel the old request if a new one starts.
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    listBusinesses({ search, type, city, page, limit: PAGE_SIZE }, controller.signal)
      .then((result) => {
        setData(result);
        setStatus('success');
      })
      .catch((err) => {
        if (err?.code === 'ERR_CANCELED') return;
        setError(getErrorMessage(err, 'We could not load businesses.'));
        setStatus('error');
      });
    return () => controller.abort();
  }, [search, type, city, page, retryKey]);

  const hasFilters = Boolean(search || type || city);
  const total = data?.pagination?.total ?? 0;

  function clearFilters() {
    setSearchInput('');
    setCityInput('');
    setParams({}, { replace: true });
  }

  return (
    <div>
      <section className="hero">
        <div className="wrap">
          <h1>Book a clinic<br />or salon <em>online.</em></h1>
          <p>Choose a service and see available times.</p>
          <form role="search" className="finder" onSubmit={(event) => {
            event.preventDefault();
            updateParams({ search: searchInput.trim(), city: cityInput.trim() });
            const heading = document.getElementById('results-heading');
            heading?.focus();
            heading?.scrollIntoView?.({ block: 'start' });
          }}>
            <label>
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="10" cy="10" r="7.5" /><path d="m16 16 6 6" />
              </svg>
              <input aria-label="Search businesses" type="search" value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)} placeholder="Search businesses" />
            </label>
            <label>
              <Pin />
              <input aria-label="City" value={cityInput} onChange={(e) => setCityInput(e.target.value)} placeholder="Any city" />
            </label>
            <button type="submit">Search</button>
          </form>
        </div>
      </section>
      <section aria-labelledby="results-heading" className="wrap results">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="results-heading" tabIndex={-1}>Explore {city || 'businesses'}</h2>
          <div role="group" aria-label="Business type" className="filters">
            {TYPE_OPTIONS.map((option) => (
              <button key={option.value} type="button" aria-pressed={type === option.value}
                onClick={() => updateParams({ search: searchInput.trim(), city: cityInput.trim(), type: option.value })}>
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-2 mb-5 flex items-baseline justify-between gap-2 text-sm text-ink-soft">
          <p role="status">
            {status === 'success' && (hasFilters
              ? `${total} ${total === 1 ? 'match' : 'matches'}`
              : `${total} ${total === 1 ? 'business' : 'businesses'} to choose from`)}
          </p>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="text-sm font-medium text-pine underline underline-offset-2">
              Clear filters
            </button>
          )}
        </div>

        {status === 'error' && <ErrorMessage onRetry={() => setRetryKey((k) => k + 1)}>{error}</ErrorMessage>}

        {status === 'loading' && (
          <ul aria-busy="true" aria-label="Loading businesses" className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="flex animate-pulse gap-4 px-5 py-5">
                <span className="w-1.5 rounded-full bg-line" />
                <span className="flex-1 space-y-2">
                  <span className="block h-5 w-1/3 rounded bg-line" />
                  <span className="block h-4 w-1/2 rounded bg-line/70" />
                </span>
              </li>
            ))}
          </ul>
        )}

        {status === 'success' && total === 0 && (
          <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold">
              {hasFilters ? 'No businesses match those filters.' : 'No businesses have joined yet.'}
            </p>
            <p className="mt-1 text-ink-soft">
              {hasFilters
                ? 'Try a shorter search, another city, or clear the filters.'
                : 'Own a clinic or salon? Create an account to list it.'}
            </p>
            {!hasFilters && (
              <Link to="/register" className="mt-4 inline-block font-semibold text-pine underline underline-offset-2">
                Create an account
              </Link>
            )}
          </div>
        )}

        {status === 'success' && total > 0 && (
          <>
            <ul className="cards">
              {data.businesses.map((business) => (
                <BusinessRow key={business._id} business={business} />
              ))}
            </ul>
            <Pagination
              page={data.pagination.page}
              pages={data.pagination.pages}
              onChange={(nextPage) => {
                updateParams({ search, city, type, page: nextPage });
                window.scrollTo?.({ top: 0 });
              }}
            />
          </>
        )}
      </section>
    </div>
  );
}
