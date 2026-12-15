import { validateCarForm, type CarFormValues } from '../carFormValidation';

const valid: CarFormValues = {
  name: 'Test Car',
  registrationNumber: 'AB 12 345',
  pricePerDay: '500',
  carType: 'Sedan',
  gearType: 'Manual',
  capacity: '5 Persons',
  fuelType: 'Diesel',
};

describe('validateCarForm', () => {
  it('accepts a complete form', () => {
    expect(validateCarForm(valid)).toEqual([]);
  });

  it('lists every missing field', () => {
    expect(
      validateCarForm({
        name: ' ',
        registrationNumber: '',
        pricePerDay: '',
        carType: '',
        gearType: '',
        capacity: '',
        fuelType: '',
      })
    ).toHaveLength(7);
  });

  it('rejects a price that is not a positive number', () => {
    for (const pricePerDay of ['abc', '0', '-100']) {
      expect(validateCarForm({ ...valid, pricePerDay })).toEqual([
        'Price per day must be a number above 0.',
      ]);
    }
  });
});
