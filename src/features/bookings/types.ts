export type BookingStatus =
  | 'Waiting for pick-up'
  | 'Driving'
  | 'Confirmed'
  | 'Cancelled';

export type Booking = {
  id: string;
  idempotencyKey?: string;
  source?: 'github' | 'local';
  carId: string;
  vehicleName: string;
  dailyRate: number;
  startDate: string;
  endDate: string;
  duration: string;
  status: BookingStatus;
  statusColor: string;
  total: number;
  registrationNumber: string;
  seats: string;
  transmission: string;
  fuel: string;
  assistance: string;
  description: string;
  insuranceName?: string;
  insurancePricePerDay?: number;
};
