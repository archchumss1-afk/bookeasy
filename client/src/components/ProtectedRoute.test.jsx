import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProtectedRoute from './ProtectedRoute.jsx';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../context/AuthContext.jsx', () => ({ useAuth: vi.fn() }));

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/" element={<p>Home page</p>} />
        <Route element={<ProtectedRoute roles={['provider']} />}>
          <Route path="/provider" element={<p>Provider area</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('sends a guest to the login page', () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    renderAt('/provider');
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('sends a user with the wrong role back to their own home', () => {
    useAuth.mockReturnValue({ user: { role: 'customer' }, loading: false });
    renderAt('/provider');
    expect(screen.getByText('Home page')).toBeInTheDocument();
    expect(screen.queryByText('Provider area')).not.toBeInTheDocument();
  });

  it('lets a user with the right role in', () => {
    useAuth.mockReturnValue({ user: { role: 'provider' }, loading: false });
    renderAt('/provider');
    expect(screen.getByText('Provider area')).toBeInTheDocument();
  });

  it('waits while the saved login is being checked', () => {
    useAuth.mockReturnValue({ user: null, loading: true });
    renderAt('/provider');
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });
});
