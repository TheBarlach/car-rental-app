import type { Booking } from '../features/bookings/types';
import { colors } from '../theme/colors';
import { searchCars } from './searchCars';
import type { CarDataSource } from '../features/cars/carFilter';

// Same fixed fee as on the payment page.
const serviceFee = 150;

type BookingInput = Pick<Booking, 'id' | 'carId' | 'startDate' | 'endDate' | 'status' | 'statusColor'> & {
  source: CarDataSource;
  days: number;
};

function createBooking({ days, ...booking }: BookingInput): Booking {
  const car = searchCars.find((item) => item.id === booking.carId);
  if (!car) {
    throw new Error(`Mock booking ${booking.id} refers to unknown search car ${booking.carId}`);
  }

  return {
    ...booking,
    vehicleName: car.name,
    dailyRate: car.pricePerDay,
    duration: `${days} days`,
    total: car.pricePerDay * days + serviceFee,
    registrationNumber: car.registrationNumber,
    seats: car.capacity,
    transmission: car.gearType,
    fuel: car.fuelType,
    assistance: car.laneAssist ? 'Lane assist' : 'No lane assist',
    description: car.description,
  };
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString();
}

const todayAtNine = new Date();
todayAtNine.setHours(9, 0, 0, 0);
const firstPickup = new Date(todayAtNine);
firstPickup.setDate(firstPickup.getDate() + 1);
const firstReturn = addDays(firstPickup, 6);
const secondPickup = addDays(todayAtNine, -2);
const secondReturn = addDays(todayAtNine, 4);

// These sample local bookings are also used by search to demonstrate date
// availability before the user creates their own reservations.
export const mockBookings: Booking[] = [
  createBooking({
    id: 'booking-vw-golf',
    carId: '1',
    source: 'local',
    startDate: firstPickup.toISOString(),
    endDate: firstReturn,
    days: 6,
    status: 'Waiting for pick-up',
    statusColor: colors.bookingStatusWaiting,
  }),
  createBooking({
    id: 'booking-bmw-320d',
    carId: '3',
    source: 'local',
    startDate: secondPickup,
    endDate: secondReturn,
    days: 6,
    status: 'Driving',
    statusColor: colors.bookingStatusDriving,
  }),
];
