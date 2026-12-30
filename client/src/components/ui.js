// Shared Tailwind class strings so every button and field looks the same
const button =
  'inline-flex items-center justify-center rounded-md px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

export const btnPrimary = `${button} bg-pine text-mist hover:bg-pine-dark`;
export const btnSecondary = `${button} border border-line bg-surface text-ink hover:bg-pine-tint`;
export const inputClass =
  'mt-1 block w-full rounded-md border border-line bg-surface px-3 py-2.5 text-base text-ink placeholder:text-ink-soft/70 aria-[invalid=true]:border-danger';
