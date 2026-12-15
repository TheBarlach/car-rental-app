import { searchCars } from '../../../data/searchCars';
import { filterCars, getMissingDataLabels } from '../carFilter';

describe('carFilter', () => {
  it('applies all search filters to local cars', () => {
    const result = filterCars(
      searchCars,
      {
        minPrice: 500,
        maxPrice: 3000,
        capacity: '4 persons',
        gearType: 'Manual',
        carType: 'Station Car',
        fuelType: 'Gas',
        insurance: 'No cover',
      },
      'local'
    );

    expect(result.map((car) => car.name)).toEqual(['VW Polo']);
  });

  it('only applies price to GitHub cars', () => {
    const result = filterCars(
      searchCars,
      { minPrice: 1000, maxPrice: 1500, fuelType: 'Electric' },
      'github'
    );

    expect(result.map((car) => car.name)).toEqual(['Peugeot e-208']);
  });

  it('reports missing data for filters the GitHub source does not have', () => {
    expect(
      getMissingDataLabels(
        { capacity: '5 persons', gearType: 'Manual', minPrice: 100 },
        'github'
      )
    ).toEqual(['kapacitet', 'gear']);
  });

  it('does not report dates missing because internal bookings support both sources', () => {
    const params = {
      pickupDate: '2026-12-01T09:00:00.000Z',
      returnDate: '2026-12-07T09:00:00.000Z',
    };

    expect(getMissingDataLabels(params, 'local')).toEqual([]);
    expect(getMissingDataLabels(params, 'github')).toEqual([]);
  });

  it('hides cars booked in the selected period for the matching source', () => {
    const booking = {
      id: 'DOTG1',
      source: 'local' as const,
      carId: '1',
      vehicleName: 'VW Golf',
      dailyRate: 100,
      startDate: '2026-12-02T09:00:00.000Z',
      endDate: '2026-12-04T09:00:00.000Z',
      duration: '2 days',
      status: 'Confirmed' as const,
      statusColor: '#000000',
      total: 350,
      registrationNumber: 'AA 12345',
      seats: '5 persons',
      transmission: 'Manual',
      fuel: 'Gas',
      assistance: 'No lane assist',
      description: 'Test booking',
    };
    const params = {
      pickupDate: '2026-12-03T09:00:00.000Z',
      returnDate: '2026-12-05T09:00:00.000Z',
    };

    const localResults = filterCars(searchCars, params, 'local', [booking]);
    const githubResults = filterCars(searchCars, params, 'github', [booking]);

    expect(localResults.some((car) => car.id === '1')).toBe(false);
    expect(githubResults.some((car) => car.id === '1')).toBe(true);
  });
});
