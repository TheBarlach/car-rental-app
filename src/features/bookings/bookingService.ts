import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors } from '../../theme/colors';
import type { Car } from '../../data/mockCars';
import { mockBookings } from '../../data/mockBookings';
import type { CarDataSource } from '../cars/carFilter';
import { hasBookingConflict } from './availability';
import { calculateBookingTotal, getRentalDays } from './pricing';
import type { Booking } from './types';

const bookingsStorageKey = '@drive-on-the-go/confirmed-bookings';
const inFlightBookings = new Map<string, Promise<Booking>>();

export type CreateBookingInput = {
  idempotencyKey: string;
  source: CarDataSource;
  car: Car;
  startDate: string;
  endDate: string;
  insuranceName?: string;
  insurancePricePerDay?: number;
};

async function readStoredBookings(): Promise<Booking[]> {
  const raw = await AsyncStorage.getItem(bookingsStorageKey);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Booking[]) : [];
  } catch {
    return [];
  }
}

export async function getSavedBookings(source?: CarDataSource): Promise<Booking[]> {
  const saved = await readStoredBookings();
  if (!source) return saved;

  const sampleBookings = mockBookings.filter((booking) => booking.source === source);
  return [...sampleBookings, ...saved.filter((booking) => booking.source === source)];
}

export async function getBookings(source?: CarDataSource): Promise<Booking[]> {
  const saved = await readStoredBookings();
  const sampleBookings = source
    ? mockBookings.filter((booking) => booking.source === source)
    : mockBookings;
  return [...saved, ...sampleBookings];
}

export async function getBookingById(bookingId: string): Promise<Booking | undefined> {
  const saved = await readStoredBookings();
  return saved.find((booking) => booking.id === bookingId)
    ?? mockBookings.find((booking) => booking.id === bookingId);
}

export function createConfirmedBooking(input: CreateBookingInput): Promise<Booking> {
  const inFlight = inFlightBookings.get(input.idempotencyKey);
  if (inFlight) return inFlight;

  const request = persistConfirmedBooking(input).finally(() => {
    inFlightBookings.delete(input.idempotencyKey);
  });
  inFlightBookings.set(input.idempotencyKey, request);
  return request;
}

async function persistConfirmedBooking(input: CreateBookingInput): Promise<Booking> {
  const bookings = await readStoredBookings();
  const previousAttempt = bookings.find(
    (booking) => booking.idempotencyKey === input.idempotencyKey
  );
  if (previousAttempt) return previousAttempt;

  if (input.car.status !== 'active') {
    throw new Error('This car is not currently available.');
  }

  if (
    hasBookingConflict(
      [
        ...mockBookings.filter((booking) => booking.source === input.source),
        ...bookings,
      ],
      input.source,
      input.car.id,
      input.startDate,
      input.endDate
    )
  ) {
    throw new Error('This car is no longer available for the selected period.');
  }

  const rentalDays = getRentalDays(input.startDate, input.endDate);
  const insurancePricePerDay = input.insurancePricePerDay ?? 0;
  const booking: Booking = {
    id: `DOTG${Date.now()}${Math.floor(Math.random() * 1000)}`,
    idempotencyKey: input.idempotencyKey,
    source: input.source,
    carId: input.car.id,
    vehicleName: input.car.name,
    dailyRate: input.car.pricePerDay,
    startDate: input.startDate,
    endDate: input.endDate,
    duration: `${rentalDays} ${rentalDays === 1 ? 'day' : 'days'}`,
    status: 'Confirmed',
    statusColor: colors.primary,
    total: calculateBookingTotal(
      input.car.pricePerDay,
      rentalDays,
      insurancePricePerDay
    ),
    registrationNumber: input.car.registrationNumber,
    seats: input.car.capacity || 'Not specified',
    transmission: input.car.gearType || 'Not specified',
    fuel: input.car.fuelType || 'Not specified',
    assistance: input.car.laneAssist ? 'Lane assist' : 'No lane assist',
    description: input.car.description,
    insuranceName: input.insuranceName ?? 'No cover',
    insurancePricePerDay,
  };

  await AsyncStorage.setItem(
    bookingsStorageKey,
    JSON.stringify([...bookings, booking])
  );
  return booking;
}
