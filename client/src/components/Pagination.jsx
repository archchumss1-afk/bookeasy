import { btnSecondary } from './ui.js';

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-4">
      <button type="button" className={btnSecondary} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <p className="text-sm text-ink-soft" aria-live="polite">
        Page {page} of {pages}
      </p>
      <button type="button" className={btnSecondary} disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
