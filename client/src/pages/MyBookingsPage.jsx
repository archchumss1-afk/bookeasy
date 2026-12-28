import { useAuth } from '../context/AuthContext.jsx';

export default function MyBookingsPage() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-3xl py-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">My bookings</h1>
      <p className="mt-2 text-ink-soft">Hi {user.name}. Your upcoming and past appointments will appear here.</p>
      <p className="mt-6 rounded-md border border-dashed border-line bg-white px-4 py-3 text-ink-soft">
        Online booking is coming soon, so there is nothing to show yet.
      </p>
    </div>
  );
}
