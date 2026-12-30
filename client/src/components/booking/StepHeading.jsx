// The booking flow really is a sequence, so the numbers carry meaning here
export default function StepHeading({ number, title, active }) {
  return (
    <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold">
      <span
        aria-hidden="true"
        className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold ${
          active ? 'bg-pine text-white' : 'bg-line text-ink-soft'
        }`}
      >
        {number}
      </span>
      {title}
    </h3>
  );
}
