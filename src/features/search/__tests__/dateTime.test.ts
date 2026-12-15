import { combineDateAndTime, isValidRentalPeriod } from '../dateTime';

describe('search rental date range', () => {
  it('combines the chosen date and time', () => {
    const date = new Date(2026, 6, 10, 0, 0);
    const time = new Date(2026, 0, 1, 14, 30);
    const result = combineDateAndTime(date, time);

    expect(result).toBeDefined();
    const combined = new Date(result!);
    expect(combined.getFullYear()).toBe(2026);
    expect(combined.getMonth()).toBe(6);
    expect(combined.getDate()).toBe(10);
    expect(combined.getHours()).toBe(14);
    expect(combined.getMinutes()).toBe(30);
  });

  it('uses a default 09:00 time when no time was selected', () => {
    const result = combineDateAndTime(new Date(2026, 6, 10), null);
    expect(new Date(result!).getHours()).toBe(9);
  });

  it('requires return to be later than pick-up', () => {
    expect(
      isValidRentalPeriod('2026-07-10T09:00:00.000Z', '2026-07-11T09:00:00.000Z')
    ).toBe(true);
    expect(
      isValidRentalPeriod('2026-07-11T09:00:00.000Z', '2026-07-10T09:00:00.000Z')
    ).toBe(false);
  });
});
