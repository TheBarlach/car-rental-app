import { datesOverlap, hasBookingConflict } from '../availability';
import type { Booking } from '../types';

const booking: Booking = {
  id: 'DOTG1',
  source: 'local',
  carId: 'car-1',
  vehicleName: 'Test car',
  dailyRate: 100,
  startDate: '2026-07-10T09:00:00.000Z',
  endDate: '2026-07-12T09:00:00.000Z',
  duration: '2 days',
  status: 'Confirmed',
  statusColor: '#000000',
  total: 350,
  registrationNumber: 'AA 12345',
  seats: '4 persons',
  transmission: 'Manual',
  fuel: 'Gas',
  assistance: 'No lane assist',
  description: 'Test car',
};

describe('booking availability', () => {
  it('detects overlapping periods but permits back-to-back rentals', () => {
    expect(
      datesOverlap(
        '2026-07-11T09:00:00.000Z',
        '2026-07-13T09:00:00.000Z',
        booking.startDate,
        booking.endDate
      )
    ).toBe(true);
    expect(
      datesOverlap(
        booking.endDate,
        '2026-07-14T09:00:00.000Z',
        booking.startDate,
        booking.endDate
      )
    ).toBe(false);
  });

  it('matches conflicts by both data source and car id', () => {
    const period: [string, string] = [
      '2026-07-11T09:00:00.000Z',
      '2026-07-13T09:00:00.000Z',
    ];

    expect(hasBookingConflict([booking], 'local', 'car-1', ...period)).toBe(true);
    expect(hasBookingConflict([booking], 'github', 'car-1', ...period)).toBe(false);
    expect(hasBookingConflict([booking], 'local', 'another-car', ...period)).toBe(false);
  });
});
