import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BookingPanel from './BookingPanel.jsx';
import { createBooking, getSlots } from '../../services/bookingService.js';
import { useAuth } from '../../context/AuthContext.jsx';

vi.mock('../../services/bookingService.js', () => ({ getSlots: vi.fn(), createBooking: vi.fn() }));
vi.mock('../../context/AuthContext.jsx', () => ({ useAuth: vi.fn() }));

const business = { _id: 'b1', name: 'Glow Beauty Salon' };
const services = [
  { _id: 's1', name: 'Haircut', durationMinutes: 45, price: 2500 },
  { _id: 's2', name: 'Manicure', durationMinutes: 30, price: 1800 },
];
const everyDay = [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({ dayOfWeek, startTime: '09:00', endTime: '17:00' }));
const slots = [
  { startTime: '09:00', endTime: '09:45' },
  { startTime: '09:45', endTime: '10:30' },
];

const renderPanel = (props = {}) =>
  render(
    <MemoryRouter>
      <BookingPanel business={business} services={services} availability={everyDay} {...props} />
    </MemoryRouter>
  );

// Walks the first three steps and returns the date that was picked
async function chooseServiceDayAndTime(container) {
  await userEvent.click(screen.getByRole('radio', { name: /Haircut/ }));
  const day = container.querySelector('[data-date]:not([disabled])');
  await userEvent.click(day);
  await userEvent.click(await screen.findByRole('button', { name: '9:00 am' }));
  return day.dataset.date;
}

describe('BookingPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSlots.mockResolvedValue({ slots });
    useAuth.mockReturnValue({ user: { role: 'customer' }, loading: false });
  });

  it('books the chosen service, day and time', async () => {
    createBooking.mockResolvedValue({
      booking: { date: '2026-12-21', startTime: '09:00', endTime: '09:45', serviceName: 'Haircut', price: 2500 },
    });
    const { container } = renderPanel();
    const date = await chooseServiceDayAndTime(container);

    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(createBooking).toHaveBeenCalledWith({ businessId: 'b1', serviceId: 's1', date, startTime: '09:00' });
    expect(await screen.findByText(/You're booked at Glow Beauty Salon/)).toBeInTheDocument();
  });

  it('does not ask for times until a service and a day are chosen', async () => {
    renderPanel();
    expect(getSlots).not.toHaveBeenCalled();
    expect(screen.getByText('Choose a service and a day to see the free times.')).toBeInTheDocument();
  });

  it('greys out days the business is closed', async () => {
    const mondayOnly = [{ dayOfWeek: 1, startTime: '09:00', endTime: '12:00' }];
    const { container } = renderPanel({ availability: mondayOnly });
    expect(container.querySelectorAll('[data-date]:not([disabled])')).toHaveLength(0); // locked until a service is chosen
    await userEvent.click(screen.getByRole('radio', { name: /Haircut/ }));
    const enabled = [...container.querySelectorAll('[data-date]:not([disabled])')];
    expect(enabled.length).toBeGreaterThan(0);
    expect(enabled.length).toBeLessThanOrEqual(3); // three Mondays in three weeks
    expect(container.querySelectorAll('[data-date][disabled]').length).toBeGreaterThan(15);
  });

  it('asks a guest to log in instead of showing the confirm button', async () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    const { container } = renderPanel();
    await chooseServiceDayAndTime(container);
    expect(screen.getByRole('link', { name: 'Log in to book' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm booking' })).not.toBeInTheDocument();
  });

  it('explains that providers cannot book', async () => {
    useAuth.mockReturnValue({ user: { role: 'provider' }, loading: false });
    const { container } = renderPanel();
    await chooseServiceDayAndTime(container);
    expect(screen.getByText(/only available on customer accounts/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm booking' })).not.toBeInTheDocument();
  });

  it('reloads the free times when someone else grabbed the slot first', async () => {
    createBooking.mockRejectedValue({
      response: { status: 409, data: { message: 'Sorry, this slot was just booked by someone else. Please pick another time.' } },
    });
    const { container } = renderPanel();
    await chooseServiceDayAndTime(container);
    expect(getSlots).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('just booked by someone else');
    await waitFor(() => expect(getSlots).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('button', { name: 'Confirm booking' })).not.toBeInTheDocument(); // selection was cleared
  });

  it('tells the user when a day has no free times', async () => {
    getSlots.mockResolvedValue({ slots: [] });
    const { container } = renderPanel();
    await userEvent.click(screen.getByRole('radio', { name: /Haircut/ }));
    await userEvent.click(container.querySelector('[data-date]:not([disabled])'));
    expect(await screen.findByText('No free times on this day. Try another date.')).toBeInTheDocument();
  });

  it('explains when a business has no services', () => {
    renderPanel({ services: [] });
    expect(screen.getByText(/has not added any services yet/)).toBeInTheDocument();
  });
});
