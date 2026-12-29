import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listBusinesses } from '../services/businessService.js';
import useDebouncedValue from '../hooks/useDebouncedValue.js';
import { getErrorMessage } from '../utils/errors.js';
import BusinessRow from '../components/BusinessRow.jsx';
import SlotStrip from '../components/SlotStrip.jsx';
import Pagination from '../components/Pagination.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { inputClass } from '../components/ui.js';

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
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const debouncedCity = useDebouncedValue(cityInput, 400);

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

  // Push the typed text into the URL once typing pauses
  useEffect(() => {
    if (debouncedSearch.trim() !== search) updateParams({ search: debouncedSearch.trim() });
  }, [debouncedSearch, search, updateParams]);

  useEffect(() => {
    if (debouncedCity.trim() !== city) updateParams({ city: debouncedCity.trim() });
  }, [debouncedCity, city, updateParams]);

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
      <section className="grid items-center gap-10 pb-10 pt-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <h1 className="max-w-xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Book a clinic or salon without the phone calls.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-ink-soft">
            Pick a service, see the times that are actually free, and confirm your appointment in a few taps.
          </p>

          <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 max-w-xl space-y-4">
            <div>
              <label htmlFor="search" className="block text-sm font-medium">
                Search by name or service
              </label>
              <input
                id="search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Try &quot;dental&quot; or &quot;haircut&quot;"
                className={inputClass}
              />
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <div className="min-w-40 flex-1">
                <label htmlFor="city" className="block text-sm font-medium">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="Colombo"
                  className={inputClass}
                />
              </div>
              <div role="group" aria-label="Business type" className="flex rounded-md border border-line bg-white p-1">
                {TYPE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={type === option.value}
                    onClick={() => updateParams({ search, city, type: option.value })}
                    className={`rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
                      type === option.value ? 'bg-pine text-white' : 'text-ink hover:bg-pine-tint'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
        <div className="hidden lg:block">
          <SlotStrip />
        </div>
      </section>

      <section aria-labelledby="results-heading">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="results-heading" className="font-display text-xl font-semibold">
            {status === 'success'
              ? hasFilters
                ? `${total} ${total === 1 ? 'match' : 'matches'}`
                : `${total} ${total === 1 ? 'business' : 'businesses'} to choose from`
              : 'Businesses'}
          </h2>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="text-sm font-medium text-pine underline underline-offset-2">
              Clear filters
            </button>
          )}
        </div>

        {status === 'error' && <ErrorMessage onRetry={() => setRetryKey((k) => k + 1)}>{error}</ErrorMessage>}

        {status === 'loading' && (
          <ul aria-busy="true" aria-label="Loading businesses" className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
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
          <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center">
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
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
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
