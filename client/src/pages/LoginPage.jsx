import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import TextField from '../components/TextField.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { btnPrimary } from '../components/ui.js';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      // GuestOnly notices the new user and redirects, so nothing else to do here
    } catch (err) {
      setError(getErrorMessage(err, 'Could not log you in.'));
      setFieldErrors(getFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Log in</h1>
      <p className="mt-2 text-ink-soft">Welcome back. Log in to see and manage your appointments.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={update('email')}
          error={fieldErrors.email}
        />
        <TextField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={update('password')}
          error={fieldErrors.password}
        />
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink-soft">
        New to BookEasy?{' '}
        <Link to="/register" className="font-semibold text-pine underline underline-offset-2">
          Create an account
        </Link>
      </p>
    </div>
  );
}
