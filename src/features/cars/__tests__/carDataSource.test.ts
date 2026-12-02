import { getCarDataSource } from '../carDataSource';

describe('getCarDataSource', () => {
  it('uses local search data during development', () => {
    expect(getCarDataSource(true)).toBe('local');
  });

  it('uses the GitHub API in production', () => {
    expect(getCarDataSource(false)).toBe('github');
  });
});
