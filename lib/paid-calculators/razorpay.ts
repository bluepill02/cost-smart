import { PRICE_PAISE } from './catalog';
import { getReceiptStoreConfig } from './receipt-store';

const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

export function checkoutConfigured() {
  return Boolean(KEY_ID && KEY_SECRET && getReceiptStoreConfig());
}

type PaymentLink = {
  id: string;
  short_url: string;
  status: string;
  reference_id: string;
  amount: number;
  amount_paid: number;
  currency: string;
};

async function paymentLink(path = '', body?: object): Promise<PaymentLink> {
  const res = await fetch('https://api.razorpay.com/v1/payment_links' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: 'Basic ' + Buffer.from(KEY_ID + ':' + KEY_SECRET).toString('base64'),
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error('Razorpay request failed');
  return res.json();
}

export async function createPaymentLink(reference: string, description: string) {
  const link = await paymentLink('', {
    amount: PRICE_PAISE,
    currency: 'INR',
    accept_partial: false,
    expire_by: Math.floor(Date.now() / 1000) + 60 * 60,
    reference_id: reference,
    description,
    reminder_enable: false,
  });
  const url = URL.parse(link.short_url);
  if (
    !/^plink_[a-zA-Z0-9]+$/.test(link.id) || !url || url.protocol !== 'https:' ||
    url.host !== 'rzp.io' || url.username || url.password || url.pathname === '/' ||
    link.reference_id !== reference || link.amount !== PRICE_PAISE || link.currency !== 'INR'
  ) {
    throw new Error('Unexpected Razorpay payment link');
  }
  return { id: link.id, url: url.href };
}

export async function checkPayment(id: string, reference: string) {
  const link = await paymentLink('/' + encodeURIComponent(id));
  if (link.id !== id || link.reference_id !== reference || link.amount !== PRICE_PAISE || link.currency !== 'INR') {
    throw new Error('Unexpected Razorpay payment details');
  }
  if (link.status === 'paid' && link.amount_paid === PRICE_PAISE) return 'paid';
  if (link.status === 'expired' || link.status === 'cancelled') return 'expired';
  return 'pending';
}
