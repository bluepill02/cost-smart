import type { ReactNode } from 'react';
import { type CalculatorId, type Context, payPerUseEnabled } from '@/lib/paid-calculators/catalog';
import { checkoutConfigured } from '@/lib/paid-calculators/razorpay';
import { PaidCalculator } from './PaidCalculator';

export function CalculatorCheckout({
  calculator, children, context, currencies,
}: { calculator: CalculatorId; children: ReactNode; context?: Context; currencies?: string[] }) {
  if (!payPerUseEnabled()) return children;

  return (
    <PaidCalculator
      calculator={calculator}
      context={context}
      currencies={currencies}
      available={checkoutConfigured() && (calculator !== 'currency' || Boolean(currencies?.length))}
    />
  );
}
