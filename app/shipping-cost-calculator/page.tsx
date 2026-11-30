import CustomCalculatorCallout from '@/components/services/CustomCalculatorCallout';
import { Metadata } from 'next';
import ShippingCalculator from '@/components/calculators/business/ShippingCalculator';
import CalculatorSchemaInjector from '@/components/seo/CalculatorSchemaInjector';
import { CANONICAL_DOMAIN } from '@/lib/seo-utils';
import RelatedCalculators from '@/components/features/RelatedCalculators';

export const metadata: Metadata = {
  title: 'Shipping Cost Calculator | CostSmart',
  description: 'Calculate volumetric weight, dimensional weight, and estimated shipping costs across major carriers. Compare rates for domestic and international shipments.',
  alternates: {
    canonical: '/shipping-cost-calculator',
  },
  openGraph: {
    title: 'Shipping Cost Calculator | CostSmart',
    description: 'Calculate volumetric weight, dimensional weight, and estimated shipping costs across major carriers. Compare rates for domestic and international shipments.',
    url: `${CANONICAL_DOMAIN}/shipping-cost-calculator`,
    type: 'website',
  },
};

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <CalculatorSchemaInjector calculatorName="Shipping Cost Calculator" calculatorDescription="Calculate volumetric weight, dimensional weight, and estimated shipping costs across major carriers. Compare rates for domestic and international shipments." urlPath="/shipping-cost-calculator" calculatorType="business" />
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Shipping Cost Calculator</h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">Calculate volumetric weight, dimensional weight, and estimated shipping costs across major carriers. Compare rates for domestic and international shipments.</p>
      </div>

      <ShippingCalculator />

      <article className="prose prose-slate lg:prose-lg mx-auto mt-16">
        <h2>How to use this calculator</h2>
        <p>
            This tool helps you make data-driven decisions.
            Simply enter your specific details above, and the calculator will provide instant results.
        </p>
        <h3>Why is this important?</h3>
        <p>
            Understanding your numbers is crucial for financial health.
            Accuracy saves money and helps in better planning.
        </p>
      </article>

      <CustomCalculatorCallout compact />

      <RelatedCalculators category="business" currentHref="/shipping-cost-calculator" />
    </div>
  );
}
