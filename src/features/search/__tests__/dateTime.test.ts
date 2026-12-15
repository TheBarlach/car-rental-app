import { combineDateAndTime, isPickupDateInPast, isValidRentalPeriod } from '../dateTime';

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

describe('isPickupDateInPast', () => {
  const now = new Date(2026, 11, 15, 14, 30);

  it('allows any time today and later dates', () => {
    expect(isPickupDateInPast(new Date(2026, 11, 15, 9), now)).toBe(false);
    expect(isPickupDateInPast(new Date(2026, 11, 16), now)).toBe(false);
  });

  it('rejects dates before today', () => {
    expect(isPickupDateInPast(new Date(2026, 11, 14, 23, 59), now)).toBe(true);
  });
});
