import { validateCard } from '../cardValidation';

const now = new Date(2026, 11, 15);
const valid = { number: '4242 4242 4242 4242', expiry: '12/27', cvc: '123' };

describe('validateCard', () => {
  it('accepts a correctly filled card', () => {
    expect(validateCard(valid, now)).toEqual({});
  });

  it('requires every field', () => {
    expect(validateCard({ number: '', expiry: '', cvc: '' }, now)).toEqual({
      number: 'Card number is required.',
      expiry: 'Expiry date is required.',
      cvc: 'CVC is required.',
    });
  });

  it('rejects card numbers with the wrong length or letters', () => {
    expect(validateCard({ ...valid, number: '1234' }, now).number).toBeDefined();
    expect(validateCard({ ...valid, number: '4242 4242 4242 abcd' }, now).number).toBeDefined();
  });

  it('accepts MM/YY with or without the slash and spaces', () => {
    expect(validateCard({ ...valid, expiry: '1227' }, now)).toEqual({});
    expect(validateCard({ ...valid, expiry: '12 / 27' }, now)).toEqual({});
  });

  it('rejects an invalid month', () => {
    expect(validateCard({ ...valid, expiry: '13/27' }, now).expiry).toBe('Use the format MM/YY.');
    expect(validateCard({ ...valid, expiry: '00/27' }, now).expiry).toBe('Use the format MM/YY.');
  });

  it('treats a card as valid until the end of its expiry month', () => {
    expect(validateCard({ ...valid, expiry: '12/26' }, now)).toEqual({});
    expect(validateCard({ ...valid, expiry: '11/26' }, now).expiry).toBe('This card has expired.');
  });

  it('requires a 3 or 4 digit CVC', () => {
    expect(validateCard({ ...valid, cvc: '12' }, now).cvc).toBeDefined();
    expect(validateCard({ ...valid, cvc: '1234' }, now)).toEqual({});
  });
});
