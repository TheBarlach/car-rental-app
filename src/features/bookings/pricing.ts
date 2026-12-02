const millisecondsPerDay = 24 * 60 * 60 * 1000;

export const bookingServiceFee = 150;

export function getRentalDays(startDate: string | Date, endDate: string | Date): number {
  const duration =
    new Date(endDate).getTime() - new Date(startDate).getTime();

  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error('Return time must be after pick-up time.');
  }

  return Math.max(1, Math.ceil(duration / millisecondsPerDay));
}

export function calculateBookingTotal(
  dailyRate: number,
  rentalDays: number,
  insurancePricePerDay = 0
): number {
  return (dailyRate + insurancePricePerDay) * rentalDays + bookingServiceFee;
}
