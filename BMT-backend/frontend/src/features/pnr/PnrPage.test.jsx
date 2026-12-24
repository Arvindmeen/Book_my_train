import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { jsonResponse, renderWithProviders } from '@/test/render';
import PnrPage from './PnrPage';

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

const PNR = {
  pnr: '4102938475',
  status: 'CONFIRMED',
  trainName: 'Howrah Rajdhani',
  trainNumber: '12302',
  travelClass: '2A',
  departureDate: '2027-01-03T00:00:00.000Z',
  from: 'NDLS',
  to: 'HWH',
  chartStatus: 'CHART NOT PREPARED',
  passengers: [{ name: 'Asha Verma', age: 30, gender: 'MALE', bookingStatus: 'CNF/A1/12', currentStatus: 'CNF/A1/12', coach: 'A1', seat: 12, berth: 'LOWER' }],
};

describe('PnrPage', () => {
  it('explains a PNR that is too short, without calling the server', async () => {
    renderWithProviders(<PnrPage />, { route: '/pnr' });
    await userEvent.type(screen.getByLabelText('PNR number'), '41029');
    await userEvent.click(screen.getByRole('button', { name: /check/i }));

    expect(screen.getByText(/A PNR has 10 digits — you've entered 5/)).toBeInTheDocument();
    expect(screen.getByLabelText('PNR number')).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows the booking status, never passenger names', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: PNR }));
    renderWithProviders(<PnrPage />, { route: '/pnr' });
    await userEvent.type(screen.getByLabelText('PNR number'), 'PNR 410-293-8475');
    await userEvent.click(screen.getByRole('button', { name: /check/i }));

    expect(await screen.findByText('Howrah Rajdhani', { exact: false })).toBeInTheDocument();
    expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe('/api/bookings/pnr/4102938475');
    expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0);
    // Even if the API ever sends a name again, a public PNR lookup must not show it.
    expect(screen.queryByText(/Asha Verma/)).not.toBeInTheDocument();
  });

  it('says so when no booking has that PNR', async () => {
    fetchMock.mockResolvedValue(jsonResponse(404, { message: 'No ticket reservation record found' }));
    renderWithProviders(<PnrPage />, { route: '/pnr?pnr=0000000000' });

    expect(await screen.findByText('No booking with this PNR')).toBeInTheDocument();
  });
});
