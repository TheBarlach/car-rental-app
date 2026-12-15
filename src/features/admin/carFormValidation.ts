export type CarFormValues = {
  name: string;
  registrationNumber: string;
  pricePerDay: string;
  carType: string;
  gearType: string;
  capacity: string;
  fuelType: string;
};

// Returns one message per problem, in the order the fields appear on screen.
// An empty list means the form is valid.
export function validateCarForm(values: CarFormValues): string[] {
  const errors: string[] = [];
  const price = Number(values.pricePerDay.trim());

  if (!values.name.trim()) errors.push('Car name is required.');
  if (!values.registrationNumber.trim()) errors.push('Registration number is required.');
  if (!values.pricePerDay.trim()) {
    errors.push('Price per day is required.');
  } else if (!Number.isFinite(price) || price <= 0) {
    errors.push('Price per day must be a number above 0.');
  }
  if (!values.carType) errors.push('Select a car type.');
  if (!values.gearType) errors.push('Select a gear type.');
  if (!values.capacity) errors.push('Select a capacity.');
  if (!values.fuelType) errors.push('Select a fuel type.');

  return errors;
}
