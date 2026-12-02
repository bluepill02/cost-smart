import { cn } from '@/lib/utils';
import { SupportCheckoutLink } from './SupportCheckoutLink';

const RAZORPAY_HOSTS = new Set(['pages.razorpay.com', 'rzp.io']);

export function SupportCostSmart({ placement }: { placement: 'calculator' | 'pricing' }) {
  // Payment Pages are reusable. Configure a page created for CostSmart in the merchant dashboard.
  const checkout = URL.parse(process.env.RAZORPAY_SUPPORT_PAGE_URL ?? '');
  if (
    !checkout ||
    checkout.protocol !== 'https:' ||
    !RAZORPAY_HOSTS.has(checkout.host) ||
    checkout.username ||
    checkout.password ||
    checkout.pathname === '/'
  ) {
    return null;
  }

  return (
    <aside
      aria-label="Support CostSmart"
      className={cn(
        'mt-8 rounded-2xl border border-teal-100 bg-teal-50/50 px-5 py-4 print:hidden',
        placement === 'pricing' && 'mx-4 lg:mx-auto lg:max-w-4xl',
      )}
    >
      <h2 className="font-semibold text-slate-950">
        {placement === 'calculator' ? 'Did this calculator help?' : 'Support the free calculators'}
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-700">
        Help keep CostSmart’s calculators free with an optional one-time payment.
      </p>
      <SupportCheckoutLink href={checkout.href} placement={placement} />
    </aside>
  );
}
