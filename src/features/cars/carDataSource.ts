import type { CarDataSource } from './carFilter';

export function getCarDataSource(isDevelopment: boolean): CarDataSource {
  return isDevelopment ? 'local' : 'github';
}

// Use complete local data while developing; production uses the GitHub API.
export const CAR_DATA_SOURCE = getCarDataSource(__DEV__);
