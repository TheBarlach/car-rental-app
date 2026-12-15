export type CardDetails = {
  number: string;
  expiry: string;
  cvc: string;
};

export type CardErrors = Partial<Record<keyof CardDetails, string>>;

// Basic format checks for the demo payment form. No card is actually charged,
// so this only makes sure the fields are filled in sensibly.
export function validateCard(card: CardDetails, now: Date = new Date()): CardErrors {
  const errors: CardErrors = {};

  const digits = card.number.replace(/\s/g, '');
  if (!digits) {
    errors.number = 'Card number is required.';
  } else if (!/^\d{13,19}$/.test(digits)) {
    errors.number = 'Card number must be 13-19 digits.';
  }

  const expiry = card.expiry.replace(/\s/g, '');
  const expiryMatch = /^(\d{2})\/?(\d{2})$/.exec(expiry);
  if (!expiry) {
    errors.expiry = 'Expiry date is required.';
  } else if (!expiryMatch || Number(expiryMatch[1]) < 1 || Number(expiryMatch[1]) > 12) {
    errors.expiry = 'Use the format MM/YY.';
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    // A card is valid until the end of its expiry month.
    const firstDayAfterExpiry = new Date(year, month, 1);
    if (firstDayAfterExpiry.getTime() <= now.getTime()) {
      errors.expiry = 'This card has expired.';
    }
  }

  if (!card.cvc) {
    errors.cvc = 'CVC is required.';
  } else if (!/^\d{3,4}$/.test(card.cvc)) {
    errors.cvc = 'CVC must be 3 or 4 digits.';
  }

  return errors;
}
