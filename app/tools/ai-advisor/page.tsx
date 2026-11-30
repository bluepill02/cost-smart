import { Metadata } from 'next';
import { CANONICAL_DOMAIN } from '@/lib/seo-utils';
import AIFinancialAdvisorChat from '@/components/features/AIFinancialAdvisorChat';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'Free AI Financial Advisor | CostSmart',
  description: 'Get free AI-powered financial advice on investments, loans, taxes, retirement planning, and budgeting. Context-aware recommendations with voice input support.',
  openGraph: {
    title: 'Free AI Financial Advisor | CostSmart',
    description: 'Chat with our AI financial advisor for personalized advice on investments, loans, taxes, and budget planning.',
    url: `${CANONICAL_DOMAIN}/tools/ai-advisor`,
    type: 'website',
  },
  alternates: {
    canonical: '/tools/ai-advisor',
  },
};

export default function AIAdvisorPage() {
  return (
    <div>
      <BreadcrumbSchema items={[{ label: 'Tools', href: '/tools' }, { label: 'AI Financial Advisor' }]} currentPath="/tools/ai-advisor" />
      <AIFinancialAdvisorChat />
    </div>
  );
}
