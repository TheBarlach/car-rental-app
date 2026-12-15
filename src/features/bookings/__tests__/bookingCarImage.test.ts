import { searchCars } from '../../../data/searchCars';
import { getBookingCarImage } from '../bookingCarImage';

describe('getBookingCarImage', () => {
  it('resolves bundled photos for local search cars', () => {
    expect(
      getBookingCarImage({ source: 'local', carId: searchCars[0].id })
    ).toBe(searchCars[0].image);
  });

  it('returns no photo when the car has no local photo', () => {
    expect(
      getBookingCarImage({ source: 'local', carId: '3' })
    ).toBeNull();
  });

  it('uses the visible fallback for GitHub cars without API images', () => {
    expect(
      getBookingCarImage({ source: 'github', carId: '1' })
    ).toBeNull();
  });
});
