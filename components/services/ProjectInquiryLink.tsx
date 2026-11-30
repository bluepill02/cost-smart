'use client';

import { ArrowUpRight } from 'lucide-react';
import { trackEvent } from '@/lib/gtag';

const CONTRA_PROFILE = 'https://contra.com/bluepill_tvbhdk9g';

export default function ProjectInquiryLink() {
  return (
    <a href={CONTRA_PROFILE} rel="noopener noreferrer" target="_blank"
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-base font-bold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      onClick={() => {
        try {
          if (window.localStorage.getItem('costsmart-cookie-consent') === 'accepted') {
            trackEvent({ action: 'custom_calculator_inquiry_click', category: 'services', label: 'contra_profile' });
          }
        } catch {
          // Navigation must still work when browser storage is blocked.
        }
      }}>
      Discuss your project on Contra <ArrowUpRight aria-hidden="true" size={18} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
