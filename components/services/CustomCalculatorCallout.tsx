import Link from 'next/link';
import { ArrowRight, Calculator } from 'lucide-react';

export default function CustomCalculatorCallout({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <aside aria-label="Custom website calculators" className="mt-12 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 sm:flex sm:items-center sm:justify-between sm:gap-5">
        <div>
          <p className="font-bold text-slate-950">Need a calculator like this for your own website?</p>
          <p className="mt-1 text-sm text-slate-700">Get a one-time quote for a branded tool built around your formulas.</p>
        </div>
        <Link href="/custom-calculators" className="mt-2 inline-flex min-h-10 shrink-0 items-center gap-2 font-semibold text-emerald-800 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-700 sm:mt-0">
          Explore custom builds <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </aside>
    );
  }
  return (
    <section aria-labelledby="calculator-studio-callout" className="bg-white px-4 py-12">
      <div className="mx-auto grid max-w-6xl items-center gap-7 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-9 md:grid-cols-[1fr_auto]">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
            <Calculator size={16} aria-hidden="true" /> Custom calculator projects
          </span>
          <h2 id="calculator-studio-callout" className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
            Turn your spreadsheet into a tool customers can use.
          </h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-slate-700">
            Have a pricing sheet, ROI model or quote formula? Get it turned into a branded calculator for your website. One project fee, quoted before work starts.
          </p>
        </div>
        <Link href="/custom-calculators" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
          See how custom builds work <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
