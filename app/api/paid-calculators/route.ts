import { randomBytes } from 'node:crypto';
import { createClient } from '@vercel/kv';
import { type CalculatorId, type Result, paidCalculators, payPerUseEnabled } from '@/lib/paid-calculators/catalog';
import { checkoutConfigured, checkPayment, createPaymentLink } from '@/lib/paid-calculators/razorpay';
import { getReceiptStoreConfig } from '@/lib/paid-calculators/receipt-store';
import { calculatePaidResult } from '@/lib/paid-calculators/results';

type Receipt = {
  calculator: CalculatorId;
  reference: string;
  paymentLink: string;
  checkoutUrl: string;
  result: Result;
  paid: boolean;
  expiresAt: number;
};

const RETENTION_SECONDS = 30 * 24 * 60 * 60;

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

function key(token: string) {
  return 'calculator-receipt:' + token;
}

export async function POST(request: Request) {
  const storeConfig = getReceiptStoreConfig();
  if (!storeConfig || !checkoutConfigured()) {
    return reply({ error: 'Calculator checkout is currently unavailable.' }, 503);
  }

  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
    return reply({ error: 'Send a JSON request.' }, 415);
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body.calculator !== 'string' || !Object.hasOwn(paidCalculators, body.calculator)) {
    return reply({ error: 'Select a valid calculator.' }, 400);
  }
  const calculator = body.calculator as CalculatorId;

  try {
    const kv = createClient(storeConfig);
    if (body.receipt !== undefined) {
      if (typeof body.receipt !== 'string' || !/^[a-f0-9]{64}$/.test(body.receipt)) {
        return reply({ error: 'Invalid receipt.' }, 400);
      }

      const receipt = await kv.get<Receipt>(key(body.receipt));
      if (!receipt || receipt.calculator !== calculator) {
        return reply({ error: 'This receipt is no longer available.', state: 'expired' }, 404);
      }
      if (receipt.paid) return reply({ state: 'paid', result: receipt.result });
      const state = await checkPayment(receipt.paymentLink, receipt.reference);
      if (state !== 'paid') {
        return reply({ state, checkoutUrl: state === 'pending' ? receipt.checkoutUrl : undefined });
      }
      const remaining = Math.floor((receipt.expiresAt - Date.now()) / 1000);
      if (remaining < 1) {
        return reply({ error: 'This receipt is no longer available.', state: 'expired' }, 404);
      }
      await kv.set(key(body.receipt), { ...receipt, paid: true }, { ex: remaining });
      return reply({ state, result: receipt.result });
    }

    if (!payPerUseEnabled()) {
      return reply({ error: 'New calculator payments are currently unavailable.' }, 503);
    }
    if (!body.inputs || typeof body.inputs !== 'object' || Array.isArray(body.inputs)) {
      return reply({ error: 'Enter a valid set of inputs.' }, 400);
    }
    const result = await calculatePaidResult(calculator, body.inputs, body.context);
    if (!result) return reply({ error: 'Check your inputs and try again. No payment was requested.' }, 400);
    const token = randomBytes(32).toString('hex');
    const reference = randomBytes(16).toString('hex');
    const link = await createPaymentLink(reference, 'CostSmart ' + paidCalculators[calculator].title + ' result');
    const receipt: Receipt = {
      calculator,
      reference,
      paymentLink: link.id,
      checkoutUrl: link.url,
      result,
      paid: false,
      expiresAt: Date.now() + RETENTION_SECONDS * 1000,
    };
    await kv.set(key(token), receipt, { ex: RETENTION_SECONDS });
    return reply({ receipt: token, checkoutUrl: link.url, state: 'pending' });
  } catch {
    return reply({ error: 'Could not reach checkout or verify payment. If you already paid, check your payment again.' }, 502);
  }
}
