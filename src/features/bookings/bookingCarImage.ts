import type { ImageSourcePropType } from 'react-native';

import { searchCars } from '../../data/searchCars';
import type { Booking } from './types';

// Local mock cars have bundled images. The GitHub cars.json source has no
// image field, so its bookings use the shared placeholder instead.
export function getBookingCarImage(
  booking: Pick<Booking, 'source' | 'carId'>
): ImageSourcePropType | null {
  if (booking.source !== 'local') return null;
  return searchCars.find((car) => car.id === booking.carId)?.image ?? null;
}
