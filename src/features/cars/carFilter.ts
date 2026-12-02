import type { Car } from '../../data/mockCars';
import { hasBookingConflict } from '../bookings/availability';
import type { Booking } from '../bookings/types';

export type CarFilterParams = {
  minPrice?: number;
  maxPrice?: number;
  capacity?: string;
  gearType?: string;
  carType?: string;
  fuelType?: string;
  insurance?: string;
  pickupDate?: string;
  returnDate?: string;
};

export type CarDataSource = 'github' | 'local';

// cars.json only contains make, model, year, color, price and availability.
const apiMissingFields = {
  capacity: 'kapacitet',
  gearType: 'gear',
  carType: 'biltype',
  fuelType: 'brændstof',
  insurance: 'forsikring',
} as const;

export function getMissingDataLabels(
  params: CarFilterParams,
  source: CarDataSource
): string[] {
  const labels: string[] = [];

  if (source === 'github') {
    for (const [key, label] of Object.entries(apiMissingFields)) {
      if (params[key as keyof typeof apiMissingFields]) labels.push(label);
    }
  }
  return labels;
}

export function filterCars(
  cars: Car[],
  params: CarFilterParams,
  source: CarDataSource,
  bookings: Booking[] = []
): Car[] {
  const minPrice = params.minPrice ?? 0;
  const maxPrice = params.maxPrice ?? Infinity;
  const useAllFilters = source === 'local';

  return cars.filter((car) => {
    if (car.status !== 'active') return false;
    if (car.pricePerDay < minPrice || car.pricePerDay > maxPrice) return false;
    if (
      params.pickupDate &&
      params.returnDate &&
      hasBookingConflict(
        bookings,
        source,
        car.id,
        params.pickupDate,
        params.returnDate
      )
    ) {
      return false;
    }
    if (!useAllFilters) return true;

    if (params.capacity && car.capacity !== params.capacity) return false;
    if (params.gearType && car.gearType !== params.gearType) return false;
    if (params.carType && car.carType !== params.carType) return false;
    if (params.fuelType && car.fuelType !== params.fuelType) return false;
    if (params.insurance && car.insurance !== params.insurance) return false;
    return true;
  });
}
