import AsyncStorage from '@react-native-async-storage/async-storage';

import { mockBookings } from '../../../data/mockBookings';
import { searchCars } from '../../../data/searchCars';
import {
  createConfirmedBooking,
  getBookingById,
  getSavedBookings,
} from '../bookingService';

describe('bookingService', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  const input = {
    idempotencyKey: 'checkout-session-1',
    source: 'local' as const,
    car: searchCars[0],
    startDate: '2026-07-10T09:00:00.000Z',
    endDate: '2026-07-11T09:00:00.000Z',
    insuranceName: 'Liability Insurance',
    insurancePricePerDay: 75,
  };

  it('saves a confirmed booking locally with the insurance in its total', async () => {
    const booking = await createConfirmedBooking(input);

    expect(booking.status).toBe('Confirmed');
    expect(booking.total).toBe((input.car.pricePerDay + 75) + 150);
    expect(await getSavedBookings()).toEqual([booking]);
    expect(await getBookingById(booking.id)).toEqual(booking);
  });

  it('returns the same booking for a repeated confirmation request', async () => {
    const first = await createConfirmedBooking(input);
    const retry = await createConfirmedBooking(input);

    expect(retry.id).toBe(first.id);
    expect(await getSavedBookings()).toHaveLength(1);
  });

  it('does not save duplicate bookings for concurrent payment retries', async () => {
    const [first, retry] = await Promise.all([
      createConfirmedBooking(input),
      createConfirmedBooking(input),
    ]);

    expect(retry.id).toBe(first.id);
    expect(await getSavedBookings()).toHaveLength(1);
  });

  it('rejects a different booking that overlaps an existing reservation', async () => {
    await createConfirmedBooking(input);

    await expect(
      createConfirmedBooking({
        ...input,
        idempotencyKey: 'checkout-session-2',
        startDate: '2026-07-10T12:00:00.000Z',
        endDate: '2026-07-11T12:00:00.000Z',
      })
    ).rejects.toThrow('no longer available');
  });

  it('includes pre-existing local mock bookings in availability checks', async () => {
    const alreadyBooked = mockBookings.find((booking) => booking.id === 'booking-vw-golf');
    expect(alreadyBooked).toBeDefined();

    await expect(
      createConfirmedBooking({
        ...input,
        idempotencyKey: 'overlap-seeded-booking',
        startDate: alreadyBooked!.startDate,
        endDate: alreadyBooked!.endDate,
      })
    ).rejects.toThrow('no longer available');
  });

  it('keeps same-numbered cars from different sources separate', async () => {
    await createConfirmedBooking(input);

    const githubBooking = await createConfirmedBooking({
      ...input,
      source: 'github',
      idempotencyKey: 'github-checkout',
    });

    expect(githubBooking.source).toBe('github');
    expect(await getSavedBookings()).toHaveLength(2);
  });
});
