import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SupportCostSmart } from '@/components/monetization/SupportCostSmart';
import JsonLd from '@/components/seo/JsonLd';
import { DECISION_CALCULATORS } from '@/lib/decision-calculators';
import { getCalculatorSchema } from '@/lib/seo-utils';
import { DecisionForm } from './DecisionForm';

type Props = { params: Promise<{ decision: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return DECISION_CALCULATORS.map(tool => ({ decision: tool.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { decision } = await params;
  const tool = DECISION_CALCULATORS.find(item => item.slug === decision);
  if (!tool) return {};
  const path = `/tools/${tool.slug}`;
  return {
    title: `${tool.label} | CostSmart`,
    description: tool.description,
    alternates: { canonical: path },
    openGraph: { title: `${tool.label} | CostSmart`, description: tool.description, url: path, type: 'website' },
    twitter: { card: 'summary', title: `${tool.label} | CostSmart`, description: tool.description },
  };
}

export default async function DecisionCalculatorPage({ params }: Props) {
  const { decision } = await params;
  const tool = DECISION_CALCULATORS.find(item => item.slug === decision);
  if (!tool) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={getCalculatorSchema(tool.label, tool.description, `/tools/${tool.slug}`)} />
      <Link href="/calculators#everyday-decisions" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700">
        <ArrowLeft size={16} aria-hidden="true" /> All calculators
      </Link>
      <header className="mb-7 mt-3 rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-teal-50 p-6 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-800">Everyday Decisions / {tool.category}</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">{tool.label}</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">{tool.description}</p>
        <p className="mt-4 text-sm text-slate-600">Free to use. Your figures are calculated in this browser.</p>
      </header>
      <DecisionForm decision={tool.slug} />
      <SupportCostSmart placement="calculator" />
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8" aria-labelledby="decision-method">
        <h2 id="decision-method" className="text-xl font-bold text-slate-950">How the calculation works</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-slate-700">{tool.method}</p>
        <h3 className="mt-5 font-semibold text-slate-950">What to check before using the result</h3>
        <p className="mt-2 max-w-3xl leading-relaxed text-slate-700">{tool.check}</p>
        {'source' in tool && <p className="mt-4 text-sm">
          <a className="inline-flex items-baseline gap-1 text-teal-800 underline underline-offset-2" href={tool.source.href}>
            {tool.source.label}<ArrowUpRight size={13} className="shrink-0" aria-hidden="true" />
          </a>
        </p>}
        {tool.slug === 'job-offer-calculator' && <p className="mt-4 text-sm">
          <Link href="/in/salary-calculator" className="text-teal-800 underline underline-offset-2">Need to estimate take-home pay first? Try the India salary calculator.</Link>
        </p>}
      </section>
      <nav aria-label="More everyday decision calculators" className="mt-8">
        <h2 className="text-lg font-bold text-slate-950">More everyday decisions</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {DECISION_CALCULATORS.filter(item => item.slug !== tool.slug).map(item => <li key={item.slug}>
            <Link href={`/tools/${item.slug}`} className="block h-full rounded-2xl border border-slate-200 bg-white p-4 font-semibold text-teal-800 hover:border-teal-700 hover:underline focus-visible:outline-2 focus-visible:outline-teal-700">{item.label}</Link>
          </li>)}
        </ul>
      </nav>
    </div>
  );
}
