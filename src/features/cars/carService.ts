import AsyncStorage from '@react-native-async-storage/async-storage';
import { findMockCar, mockCars } from '../../data/mockCars';
import type { Car } from '../../data/mockCars';

export type { Car };

// Reads from the shared mock data until there is a real backend.

// Get all cars for the car overview.
export async function getCars(): Promise<Car[]> {
  return mockCars;
}

// Get one car for CarDetailsScreen.
export async function getCarById(id: string): Promise<Car | null> {
  return findMockCar(id) ?? null;
}

// Data returned by the Exercise 4 API (cars.json).
export type ApiCar = {
  id: number;
  make: string;
  model: string;
  year: number;
  color: string;
  pricePerDay: number;
  isAvailable: boolean;
};

// The API has fewer fields than the app's Car model, so fill the gap here.
export function toCar(item: ApiCar): Car {
  return {
    id: String(item.id),
    name: `${item.make} ${item.model}`,
    registrationNumber: '—',
    pricePerDay: item.pricePerDay,
    status: item.isAvailable ? 'active' : 'not-active',
    carType: '',
    gearType: '',
    capacity: '',
    fuelType: '',
    description: `${item.year} · ${item.color}`,
    year: item.year,
  };
}

const CARS_URL =
  'https://raw.githubusercontent.com/OthelloEngineer/mobile-software-development-exercises/refs/heads/main/cars.json';
const CARS_CACHE_KEY = 'cars';

export async function fetchCars(): Promise<ApiCar[]> {
  const response = await fetch(CARS_URL);
  if (!response.ok) {
    throw new Error(`Could not fetch cars (${response.status})`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Unexpected car data from API');
  }
  return data as ApiCar[];
}

export async function getCachedCars(): Promise<ApiCar[] | null> {
  const raw = await AsyncStorage.getItem(CARS_CACHE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? (data as ApiCar[]) : null;
  } catch {
    return null;
  }
}

export async function saveCars(cars: ApiCar[]): Promise<void> {
  await AsyncStorage.setItem(CARS_CACHE_KEY, JSON.stringify(cars));
}

export async function clearCars(): Promise<void> {
  await AsyncStorage.removeItem(CARS_CACHE_KEY);
}

// Cached cars are the source of truth once they exist: reopening the app
// must not go back to the API. Fetch only on a cache miss.
export async function getCarsWithSource(): Promise<{
  cars: ApiCar[];
  source: 'cache' | 'api';
}> {
  const cached = await getCachedCars();
  if (cached) {
    return { cars: cached, source: 'cache' };
  }
  const cars = await fetchCars();
  await saveCars(cars);
  return { cars, source: 'api' };
}
