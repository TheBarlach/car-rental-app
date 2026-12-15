export function combineDateAndTime(
  date: Date | null,
  time: Date | null
): string | undefined {
  if (!date) return undefined;

  const combined = new Date(date);
  combined.setHours(time?.getHours() ?? 9, time?.getMinutes() ?? 0, 0, 0);
  return combined.toISOString();
}

export function isValidRentalPeriod(startDate?: string, endDate?: string): boolean {
  if (!startDate || !endDate) return false;
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  return Number.isFinite(start) && Number.isFinite(end) && end > start;
}

// Midnight at the start of the given day, so date pickers allow "today".
export function startOfDay(date: Date = new Date()): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

// Bookings can start today at the earliest; only the date is compared.
export function isPickupDateInPast(pickupDate: string | Date, now: Date = new Date()): boolean {
  return new Date(pickupDate).getTime() < startOfDay(now).getTime();
}
