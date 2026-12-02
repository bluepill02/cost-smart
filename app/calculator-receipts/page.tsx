import type { Metadata } from 'next';
import Link from 'next/link';
import { PaidCalculator } from '@/components/monetization/PaidCalculator';
import { paidCalculators, type CalculatorId } from '@/lib/paid-calculators/catalog';
import { checkoutConfigured } from '@/lib/paid-calculators/razorpay';

export const metadata: Metadata = {
  title: 'Recover a calculator result | CostSmart',
  robots: { index: false, follow: false },
};

export default async function CalculatorReceiptsPage({ searchParams }: { searchParams: Promise<{ tool?: string }> }) {
  const { tool } = await searchParams;
  const calculator = typeof tool === 'string' && Object.hasOwn(paidCalculators, tool) ? tool as CalculatorId : undefined;
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-950">Recover a paid calculator result</h1>
      <nav aria-label="Select calculator" className="flex flex-wrap gap-3">
        {Object.entries(paidCalculators).map(([id, item]) => (
          <Link key={id} href={'/calculator-receipts?tool=' + id} className="text-teal-800 underline">
            {item.title}
          </Link>
        ))}
      </nav>
      {calculator && <PaidCalculator key={calculator} calculator={calculator} available={checkoutConfigured()} recoveryOnly />}
    </main>
  );
}
