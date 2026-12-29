import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from './LoginPage.jsx';
import { useAuth } from '../context/AuthContext.jsx';

vi.mock('../context/AuthContext.jsx', () => ({ useAuth: vi.fn() }));

const renderPage = () =>
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  );

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Email'), '  customer@example.com ');
  await userEvent.type(screen.getByLabelText('Password'), 'password123');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
}

describe('LoginPage', () => {
  let login;
  beforeEach(() => {
    login = vi.fn();
    useAuth.mockReturnValue({ login });
  });

  it('sends the trimmed email and the password to login', async () => {
    login.mockResolvedValue({ role: 'customer' });
    renderPage();
    await fillAndSubmit();
    expect(login).toHaveBeenCalledWith({ email: 'customer@example.com', password: 'password123' });
  });

  it("shows the server's message when the credentials are wrong", async () => {
    login.mockRejectedValue({ response: { status: 401, data: { success: false, message: 'Invalid email or password' } } });
    renderPage();
    await fillAndSubmit();
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});
