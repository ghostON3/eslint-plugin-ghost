// Domain code (under /domain/) — architecture violations the plugin must catch.

// no-process-env-in-method: process.env read inside a class member
export class PaymentService {
  charge(): string {
    const key = process.env.STRIPE_KEY;
    return key ?? '';
  }
}

// no-date-in-domain: naked `new Date()` in domain code (Clock must be injected)
export function stampNow(): Date {
  return new Date();
}

// no-catch-rewrap: catch then throw a new error without { cause }
export function risky(): void {
  try {
    JSON.parse('{');
  } catch (e) {
    throw new Error('parse failed');
  }
}
