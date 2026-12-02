'use client';

import { ArrowUpRight } from 'lucide-react';
import { trackEvent } from '@/lib/gtag';

export function SupportCheckoutLink({
  href,
  placement,
}: {
  href: string;
  placement: 'calculator' | 'pricing';
}) {
  function trackClick() {
    try {
      if (localStorage.getItem('costsmart-cookie-consent') === 'accepted') {
        trackEvent({ action: 'support_checkout_click', category: 'monetization', label: placement });
      }
    } catch {
      // Checkout should remain available when browser storage is disabled.
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={trackClick}
      className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
    >
      Support via Razorpay <ArrowUpRight size={15} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
