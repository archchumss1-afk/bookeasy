import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MyBookingsPage from './MyBookingsPage.jsx';
import { cancelBooking, listMyBookings } from '../services/bookingService.js';
import { addDays, getNow } from '../utils/date.js';

vi.mock('../services/bookingService.js', () => ({ listMyBookings: vi.fn(), cancelBooking: vi.fn() }));

const today = getNow().date;
const business = { _id: 'b1', name: 'Glow Beauty Salon', city: 'Colombo' };
const make = (id, over) => ({
  _id: id,
  business,
  serviceName: 'Haircut',
  price: 2500,
  startTime: '10:00',
  endTime: '10:45',
  status: 'confirmed',
  ...over,
});

const upcoming = make('u1', { date: addDays(today, 2), serviceName: 'Upcoming Haircut' });
const past = make('p1', { date: addDays(today, -3), serviceName: 'Old Manicure' });
const cancelled = make('c1', { date: addDays(today, 4), status: 'cancelled', serviceName: 'Cancelled Facial' });

const renderPage = () =>
  render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>
  );

describe('MyBookingsPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('splits bookings into upcoming and past or cancelled', async () => {
    listMyBookings.mockResolvedValue({ bookings: [cancelled, upcoming, past] });
    renderPage();

    const upcomingList = within((await screen.findByRole('heading', { name: 'Upcoming' })).closest('section'));
    expect(upcomingList.getByText('Upcoming Haircut')).toBeInTheDocument();
    expect(upcomingList.queryByText('Old Manicure')).not.toBeInTheDocument();

    const otherList = within(screen.getByRole('heading', { name: 'Past and cancelled' }).closest('section'));
    expect(otherList.getByText('Old Manicure')).toBeInTheDocument();
    expect(otherList.getByText('Cancelled Facial')).toBeInTheDocument();
  });

  it('only offers cancel on upcoming bookings', async () => {
    listMyBookings.mockResolvedValue({ bookings: [upcoming, past, cancelled] });
    renderPage();
    await screen.findByText('Upcoming Haircut');
    expect(screen.getAllByRole('button', { name: 'Cancel booking' })).toHaveLength(1);
  });

  it('cancels after confirmation and reloads the list', async () => {
    listMyBookings.mockResolvedValueOnce({ bookings: [upcoming] });
    listMyBookings.mockResolvedValueOnce({ bookings: [{ ...upcoming, status: 'cancelled' }] });
    cancelBooking.mockResolvedValue({ booking: {} });
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    expect(cancelBooking).not.toHaveBeenCalled(); // one click is not enough
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel it' }));

    expect(cancelBooking).toHaveBeenCalledWith('u1');
    await waitFor(() => expect(listMyBookings).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
  });

  it('keeps the booking when the user changes their mind', async () => {
    listMyBookings.mockResolvedValue({ bookings: [upcoming] });
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }));
    expect(cancelBooking).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument();
  });

  it('shows the server message when cancelling fails', async () => {
    listMyBookings.mockResolvedValue({ bookings: [upcoming] });
    cancelBooking.mockRejectedValue({ response: { status: 400, data: { message: 'This booking has already started or passed and cannot be cancelled' } } });
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel it' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('already started');
  });

  it('shows a friendly empty state', async () => {
    listMyBookings.mockResolvedValue({ bookings: [] });
    renderPage();
    expect(await screen.findByText('You have no bookings yet.')).toBeInTheDocument();
  });
});
