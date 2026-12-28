import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import TextField from '../components/TextField.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { btnPrimary } from '../components/ui.js';

const ROLE_OPTIONS = [
  { value: 'customer', title: 'I want to book appointments', detail: 'Find clinics and salons and reserve a time.' },
  { value: 'provider', title: 'I own a clinic or salon', detail: 'List your services and manage your bookings.' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Quick checks so people get instant feedback; the server repeats them because it must never trust the browser
    const problems = {};
    if (form.name.trim().length < 2) problems.name = 'Enter your name (at least 2 characters).';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) problems.email = 'Enter a valid email address.';
    if (form.password.length < 8) problems.password = 'Use at least 8 characters.';
    setFieldErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setSubmitting(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account.'));
      setFieldErrors(getFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-ink-soft">It takes less than a minute.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {error && <ErrorMessage>{error}</ErrorMessage>}

        <fieldset>
          <legend className="text-sm font-medium">How will you use BookEasy?</legend>
          <div className="mt-2 space-y-2">
            {ROLE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-start gap-3 rounded-md border border-line bg-white p-3 has-[:checked]:border-pine has-[:checked]:bg-pine-tint"
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={form.role === option.value}
                  onChange={update('role')}
                  className="mt-1 accent-pine"
                />
                <span>
                  <span className="block font-medium">{option.title}</span>
                  <span className="block text-sm text-ink-soft">{option.detail}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <TextField id="name" label="Full name" autoComplete="name" required value={form.name} onChange={update('name')} error={fieldErrors.name} />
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
          autoComplete="new-password"
          required
          value={form.password}
          onChange={update('password')}
          error={fieldErrors.password}
          hint="At least 8 characters."
        />
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink-soft">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-pine underline underline-offset-2">
          Log in
        </Link>
      </p>
    </div>
  );
}
