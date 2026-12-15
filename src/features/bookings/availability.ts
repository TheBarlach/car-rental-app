import type { CarDataSource } from '../cars/carFilter';
import type { Booking } from './types';

export function datesOverlap(
  firstStart: string,
  firstEnd: string,
  secondStart: string,
  secondEnd: string
): boolean {
  const firstStartTime = new Date(firstStart).getTime();
  const firstEndTime = new Date(firstEnd).getTime();
  const secondStartTime = new Date(secondStart).getTime();
  const secondEndTime = new Date(secondEnd).getTime();

  if (
    !Number.isFinite(firstStartTime) ||
    !Number.isFinite(firstEndTime) ||
    !Number.isFinite(secondStartTime) ||
    !Number.isFinite(secondEndTime)
  ) {
    return false;
  }

  // Rental intervals are end-exclusive: a car can be rented again at the
  // exact time the previous booking ends.
  return firstStartTime < secondEndTime && firstEndTime > secondStartTime;
}

export function hasBookingConflict(
  bookings: Booking[],
  source: CarDataSource,
  carId: string,
  startDate: string,
  endDate: string
): boolean {
  return bookings.some(
    (booking) =>
      booking.source === source &&
      booking.carId === carId &&
      booking.status !== 'Cancelled' &&
      datesOverlap(startDate, endDate, booking.startDate, booking.endDate)
  );
}
