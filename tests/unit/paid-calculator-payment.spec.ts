import { expect, test } from '@playwright/test';
import { checkPayment } from '../../lib/paid-calculators/razorpay';

const linkId = 'plink_TestPayment';
const reference = 'test-reference';
const matching = {
  id: linkId,
  reference_id: reference,
  status: 'paid',
  amount: 2900,
  amount_paid: 2900,
  currency: 'INR',
};

for (const scenario of [
  { name: 'a matching full payment', fields: {}, expected: 'paid' },
  { name: 'a created link', fields: { status: 'created', amount_paid: 0 }, expected: 'pending' },
  { name: 'an underpayment', fields: { amount_paid: 100 }, expected: 'pending' },
  { name: 'an expired link', fields: { status: 'expired', amount_paid: 0 }, expected: 'expired' },
  { name: 'a mismatched reference', fields: { reference_id: 'another-calculation' }, expected: null },
  { name: 'a mismatched link ID', fields: { id: 'plink_DifferentPayment' }, expected: null },
  { name: 'a mismatched amount', fields: { amount: 1 }, expected: null },
  { name: 'a mismatched currency', fields: { currency: 'USD' }, expected: null },
]) {
  test('verifies calculator checkout for ' + scenario.name, async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => Response.json({ ...matching, ...scenario.fields });
    try {
      const result = checkPayment(linkId, reference);
      if (scenario.expected === null) {
        await expect(result).rejects.toThrow('Unexpected Razorpay payment details');
      } else {
        await expect(result).resolves.toBe(scenario.expected);
      }
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
}
