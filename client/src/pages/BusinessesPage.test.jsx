import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BusinessesPage from './BusinessesPage.jsx';
import { listBusinesses } from '../services/businessService.js';

vi.mock('../services/businessService.js', () => ({ listBusinesses: vi.fn(), getBusiness: vi.fn() }));

const sample = {
  businesses: [
    { _id: '1', name: 'Glow Beauty Salon', type: 'salon', city: 'Colombo', address: '45 Galle Road', description: 'Hair and nails' },
    { _id: '2', name: 'CareFirst Clinic', type: 'clinic', city: 'Kandy', address: '12 Peradeniya Road', description: '' },
  ],
  pagination: { page: 1, limit: 8, total: 2, pages: 1 },
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <BusinessesPage />
    </MemoryRouter>
  );

describe('BusinessesPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the businesses returned by the API', async () => {
    listBusinesses.mockResolvedValue(sample);
    renderPage();
    expect(await screen.findByText('Glow Beauty Salon')).toBeInTheDocument();
    expect(screen.getByText('CareFirst Clinic')).toBeInTheDocument();
    expect(screen.getByText('2 businesses to choose from')).toBeInTheDocument();
  });

  it('asks the API for only salons when the Salons filter is chosen', async () => {
    listBusinesses.mockResolvedValue(sample);
    renderPage();
    await screen.findByText('Glow Beauty Salon');

    await userEvent.click(screen.getByRole('button', { name: 'Salons' }));

    await waitFor(() =>
      expect(listBusinesses).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'salon' }), expect.anything())
    );
  });

  it('explains what to do when nothing matches', async () => {
    listBusinesses.mockResolvedValue({ businesses: [], pagination: { page: 1, limit: 8, total: 0, pages: 0 } });
    renderPage();
    expect(await screen.findByText('No businesses have joined yet.')).toBeInTheDocument();
  });

  it('shows an error with a retry button when the API is unreachable', async () => {
    listBusinesses.mockRejectedValueOnce({ message: 'Network Error' }); // no response = network failure
    listBusinesses.mockResolvedValueOnce(sample);
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Glow Beauty Salon')).toBeInTheDocument();
  });
});
