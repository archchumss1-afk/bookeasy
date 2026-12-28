import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="font-display text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 text-ink-soft">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="mt-6 inline-block font-semibold text-pine underline underline-offset-2">
        Find a business
      </Link>
    </div>
  );
}
