import type { Metadata } from 'next';
import Link from 'next/link';
import { Calculator, Check, Code2, ListChecks, NotebookTabs } from 'lucide-react';
import ProjectInquiryLink from '@/components/services/ProjectInquiryLink';

export const metadata: Metadata = {
  title: 'Custom Website Calculator Builds | CostSmart',
  description: 'Turn your quote, pricing or ROI spreadsheet into a branded, mobile-friendly web calculator. One scoped project, with a written quote before work starts.',
  alternates: { canonical: '/custom-calculators' },
  openGraph: {
    title: 'Custom Website Calculator Builds | CostSmart',
    description: 'From spreadsheet logic to a branded web calculator your customers can use.',
    url: '/custom-calculators',
    type: 'website',
  },
};

const deliverables = [
  { icon: Calculator, title: 'One customer-facing calculator', description: 'A responsive calculator page or embed, styled for your brand, with clear inputs and a useful result.' },
  { icon: ListChecks, title: 'Tested against your numbers', description: 'Documented formulas, checks against agreed examples, and input validation for common edge cases.' },
  { icon: Code2, title: 'A handover you can maintain', description: 'Source files and notes on how to update your assumptions. Agree on deployment and integrations separately.' },
];

export default function CustomCalculatorsPage() {
  return (
    <div className="bg-slate-50">
      <header className="bg-slate-950 px-4 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">CostSmart · Custom calculator projects</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight [text-wrap:balance] sm:text-6xl">
            Put the spreadsheet behind your pricing on your website.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300">
            Give customers a way to estimate costs or compare options without waiting for someone to run the numbers. Best for teams that already have a model or a few worked examples.
          </p>
          <a href="#project-brief" className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-emerald-300 px-5 py-3 font-bold text-slate-950 hover:bg-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">Get a project quote</a>
          <p className="mt-3 text-sm text-slate-300">You approve the scope and one-time fee before work begins. No subscription.</p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:py-14">
        <section aria-labelledby="deliverables">
          <h2 id="deliverables" className="text-2xl font-black tracking-tight text-slate-950">What we’ll scope together</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {deliverables.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <Icon className="mb-3 text-emerald-700" aria-hidden="true" size={23} />
                <h3 className="font-bold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section aria-labelledby="examples-title" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 id="examples-title" className="text-xl font-black text-slate-950">Try working examples</h2>
          <p className="mt-2 text-sm text-slate-700">These are public CostSmart tools, not client results.</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ['Break-even estimator', '/break-even-calculator'],
              ['Shipping cost estimator', '/shipping-cost-calculator'],
              ['Freelance rate estimator', '/freelance-rate-calculator'],
            ].map(([label, href]) => <li key={href}><Link href={href} className="block rounded-xl border border-slate-200 px-4 py-3 font-semibold text-emerald-800 hover:border-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-700">{label}</Link></li>)}
          </ul>
        </section>
        <section id="project-brief" aria-labelledby="project-brief-title" className="scroll-mt-24 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-9">
          <NotebookTabs className="mb-3 text-emerald-800" aria-hidden="true" size={26} />
          <h2 id="project-brief-title" className="text-2xl font-black text-slate-950">Send a short project brief</h2>
          <p className="mt-2 max-w-2xl text-slate-700">Choose Message on the Contra profile. Include:</p>
          <ul className="my-4 space-y-2 text-slate-800">
            {[
              'Who will use the calculator and what decision should it help them make?',
              'What does it take as input, and what result should it show?',
              'Where will it go, and when do you need it?',
            ].map(item => <li key={item} className="flex items-start gap-2"><Check className="mt-1 shrink-0 text-emerald-800" aria-hidden="true" size={16} />{item}</li>)}
          </ul>
          <ProjectInquiryLink />
          <p className="mt-3 pr-8 text-sm text-slate-700 sm:pr-0">A description and a dummy example are enough to start. Please don’t send customer data or proprietary figures in the first message.</p>
        </section>
      </div>
    </div>
  );
}
