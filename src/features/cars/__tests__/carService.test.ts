import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  clearCars,
  fetchCars,
  getCarsWithSource,
  toCar,
  type ApiCar,
} from '../carService';

const cars: ApiCar[] = [
  {
    id: 1,
    make: 'Tesla',
    model: 'Model S',
    year: 2020,
    color: 'Red',
    pricePerDay: 100,
    isAvailable: true,
  },
];

const originalFetch = globalThis.fetch;

function mockFetch() {
  const response = {
    ok: true,
    status: 200,
    json: jest.fn().mockResolvedValue(cars),
  };
  globalThis.fetch = jest.fn().mockResolvedValue(response) as unknown as typeof fetch;
}

describe('carService', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    mockFetch();
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it('fetches and caches the cars when nothing is stored', async () => {
    // when
    const result = await getCarsWithSource();

    // then
    expect(result).toEqual({ cars, source: 'api' });
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('cars', JSON.stringify(cars));
  });

  it('loads stored cars without calling the API', async () => {
    // given
    await AsyncStorage.setItem('cars', JSON.stringify(cars));

    // when
    const result = await getCarsWithSource();

    // then
    expect(result).toEqual({ cars, source: 'cache' });
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('falls back to the API when the stored data is corrupt', async () => {
    // given
    await AsyncStorage.setItem('cars', 'not json');

    // when
    const result = await getCarsWithSource();

    // then
    expect(result).toEqual({ cars, source: 'api' });
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('removes the stored cars', async () => {
    // given
    await AsyncStorage.setItem('cars', JSON.stringify(cars));

    // when
    await clearCars();

    // then
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('cars');
    expect(await AsyncStorage.getItem('cars')).toBeNull();
  });

  it('maps an API car into the app car model', () => {
    // when
    const result = toCar(cars[0]);

    // then
    expect(result).toMatchObject({
      id: '1',
      name: 'Tesla Model S',
      pricePerDay: 100,
      status: 'active',
      year: 2020,
    });
    expect(toCar({ ...cars[0], isAvailable: false }).status).toBe('not-active');
  });

  it('reports a failed API response', async () => {
    // given
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;

    // when / then
    await expect(fetchCars()).rejects.toThrow('Could not fetch cars (500)');
  });
});
