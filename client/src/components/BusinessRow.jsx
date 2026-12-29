import { Link } from 'react-router-dom';
import { BUSINESS_TYPE_LABELS } from '../utils/constants.js';

// The coloured bar on the left carries information: green = clinic, yellow = salon
const TYPE_STYLES = {
  clinic: { bar: 'bg-pine', badge: 'bg-pine-tint text-pine-dark' },
  salon: { bar: 'bg-turmeric', badge: 'bg-turmeric-tint text-ink' },
};

export default function BusinessRow({ business }) {
  const style = TYPE_STYLES[business.type] || TYPE_STYLES.clinic;
  return (
    <li>
      <Link
        to={`/businesses/${business._id}`}
        className="group flex items-stretch gap-4 bg-white px-4 py-4 hover:bg-pine-tint/50 sm:px-5"
      >
        <span aria-hidden="true" className={`w-1.5 shrink-0 rounded-full ${style.bar}`} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display text-lg font-semibold text-ink">{business.name}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${style.badge}`}>
              {BUSINESS_TYPE_LABELS[business.type] || business.type}
            </span>
          </span>
          <span className="mt-0.5 block text-sm text-ink-soft">
            {business.address}, {business.city}
          </span>
          {business.description && (
            <span className="mt-1 line-clamp-2 block max-w-prose text-sm text-ink">{business.description}</span>
          )}
        </span>
        <span className="hidden shrink-0 items-center self-center rounded-md border border-line px-3 py-2 text-sm font-semibold text-pine group-hover:border-pine sm:inline-flex">
          View times
        </span>
      </Link>
    </li>
  );
}
