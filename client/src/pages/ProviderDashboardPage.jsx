import { useAuth } from '../context/AuthContext.jsx';

export default function ProviderDashboardPage() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-3xl py-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">My business</h1>
      <p className="mt-2 text-ink-soft">Hi {user.name}. This is where you will manage your services, working hours and bookings.</p>
      <p className="mt-6 rounded-md border border-dashed border-line bg-surface px-4 py-3 text-ink-soft">
        The provider dashboard is coming soon.
      </p>
    </div>
  );
}
