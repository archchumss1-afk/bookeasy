import { Link } from 'react-router-dom';
import { BUSINESS_TYPE_LABELS } from '../utils/constants.js';

export function Pin() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function BusinessImage({ business }) {
  const category = business.type === 'clinic' ? 'clinic' : /\b(spa|massage)\b/i.test(business.name) ? 'spa' : 'salon';
  return <img className="cover" src={`/images/${category}.webp`} alt="" loading="lazy" />;
}

export default function BusinessRow({ business }) {
  return (
    <li>
      <Link to={`/businesses/${business._id}`} className="listing">
        <div className="overflow-hidden"><BusinessImage business={business} /></div>
        <div className="p-5">
          <span className="category">{BUSINESS_TYPE_LABELS[business.type] || business.type}</span>
          <h3>{business.name}</h3>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-ink-soft"><Pin />{business.city}</span>
            <span className="font-semibold text-pine">View times <span aria-hidden="true">→</span></span>
          </div>
        </div>
      </Link>
    </li>
  );
}
