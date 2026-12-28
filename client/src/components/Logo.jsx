// Four time-slot chips: the shape of the thing this app is about
export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-ink ${className}`}>
      <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
        <rect x="0" y="0" width="12" height="9" rx="3" fill="#0E6B58" />
        <rect x="14" y="0" width="14" height="9" rx="3" fill="#E8A317" />
        <rect x="0" y="11" width="14" height="9" rx="3" fill="#D8E2DE" />
        <rect x="16" y="11" width="12" height="9" rx="3" fill="#0E6B58" />
      </svg>
      BookEasy
    </span>
  );
}
