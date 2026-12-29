export default function ErrorMessage({ children, onRetry }) {
  return (
    <div role="alert" className="rounded-md border border-danger/30 bg-danger-tint px-4 py-3 text-sm text-danger">
      <p>{children}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 font-semibold underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}
