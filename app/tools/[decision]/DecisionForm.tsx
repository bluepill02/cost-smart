'use client';

import { useId, useState } from 'react';
import type { DecisionSlug } from '@/lib/decision-calculators';
import { compareEmi, compareScooters, estimateApiBudget, valueJob } from '@/lib/decision-math';

const money = (n: number) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const usd = (n: number, precision = 2) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: precision });
const num = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
type Field = { id: string; label: string; example: number; min: number; max: number; step: number; hint?: string };
type Group = { title: string; fields: Field[] };
type Values = Record<string, number>;
type Result = { primary: string; headline: string; note: string; rows: [string, string][] };

const field = (id: string, label: string, example: number, max: number, { min = 0, step = .01, hint }: { min?: number; step?: number; hint?: string } = {}): Field => ({ id, label, example, min, max, step, hint });

function jobGroup(title: string, p: string, pay: number, days: number, minutes: number, cost: number): Group {
  return { title, fields: [
    field(p + 'Pay', 'Monthly take-home (₹)', pay, 100_000_000),
    field(p + 'Bonus', 'Annual net bonus (₹)', 0, 100_000_000),
    field(p + 'Weeks', 'Weeks worked per year', 48, 52, { min: 1, step: 1 }),
    field(p + 'Hours', 'Weekly work hours', 40, 168, { min: 1 }),
    field(p + 'Days', 'Office days per work week', days, 7),
    field(p + 'Travel', 'Round-trip commute (minutes)', minutes, 1440, { step: 1 }),
    field(p + 'DayCost', 'Extra cost per office day (₹)', cost, 100_000, { hint: 'Travel, parking and any extra meals or care, minus reimbursements.' }),
    field(p + 'Other', 'Other annual work costs (₹)', 0, 100_000_000),
  ] };
}

const forms: Record<DecisionSlug, Group[]> = {
  'no-cost-emi-calculator': [
    { title: 'Pay in full', fields: [
      field('payNow', 'Final pay-now price (₹)', 29_000, 100_000_000, { hint: 'Include taxes, delivery and any discount actually available on this route.' }),
    ] },
    { title: 'Pay by instalment', fields: [
      field('down', 'Paid upfront (₹)', 0, 100_000_000),
      field('installments', 'All scheduled instalments combined (₹)', 30_000, 100_000_000, { hint: 'Use the bank’s total. If all payments are identical, multiply one by the number of payments.' }),
      field('fees', 'Fees and taxes not already included (₹)', 520, 100_000_000, { hint: 'Processing fee, separate GST or other known charges. Do not count any amount twice.' }),
      field('cashback', 'Separate cashback you may receive (₹)', 1_000, 100_000_000, { hint: 'Exclude any discount already reflected in the quoted instalments.' }),
    ] },
  ],
  'ev-vs-petrol-scooter-calculator': [
    { title: 'Your riding and ownership', fields: [
      field('kmAnnual', 'Kilometres per year', 8_000, 1_000_000, { step: 1 }),
      field('years', 'Years you plan to own it', 5, 30, { min: 1, step: 1 }),
    ] },
    { title: 'Electric scooter', fields: [
      field('evUpfront', 'On-road price + charger setup (₹)', 125_000, 100_000_000),
      field('whPerKm', 'Energy bought per km (Wh/km)', 40, 1_000, { min: 0.01, hint: 'Charger or electricity meter reading; don’t use a battery-only estimate without adjusting.' }),
      field('homeShare', 'Charging energy bought at home (%)', 85, 100),
      field('homeRate', 'Home rate (₹/kWh)', 8, 10_000),
      field('publicRate', 'Public charger rate (₹/kWh)', 20, 10_000),
      field('evAnnualFixed', 'Other annual ownership costs (₹)', 4_500, 10_000_000, { hint: 'E.g., servicing, subscriptions and later-year insurance. Exclude anything already in the upfront price or per-kWh rate.' }),
    ] },
    { title: 'Petrol scooter', fields: [
      field('petrolUpfront', 'On-road price (₹)', 100_000, 100_000_000),
      field('kmPerLitre', 'Real-world mileage (km/L)', 45, 1_000, { min: 0.01 }),
      field('petrolRate', 'Petrol price (₹/L)', 100, 10_000),
      field('petrolAnnualFixed', 'Other annual ownership costs (₹)', 5_500, 10_000_000, { hint: 'E.g., servicing and later-year insurance. Exclude anything already in the upfront price.' }),
    ] },
  ],
  'job-offer-calculator': [
    jobGroup('Offer A', 'a', 70_000, 1, 60, 180),
    jobGroup('Offer B', 'b', 78_000, 5, 100, 380),
  ],
  'ai-api-cost-calculator': [
    { title: 'Usage and volume', fields: [
      field('tasks', 'Tasks per month', 10_000, 1_000_000_000, { step: 1 }),
      field('callsPerTask', 'Average billable model calls per task', 2, 10_000, { min: .01 }),
      field('input', 'Total input tokens per call', 3_000, 100_000_000, { step: 1 }),
      field('cachedPercent', 'Input billed as cache hits (%)', 40, 100),
      field('output', 'Billed output tokens per call', 800, 100_000_000, { step: 1 }),
    ] },
    { title: 'Prices from your provider', fields: [
      field('inputRate', 'Uncached input (USD per million)', 1, 1_000_000, { step: .000001 }),
      field('cachedRate', 'Cached input (USD per million)', .1, 1_000_000, { step: .000001 }),
      field('outputRate', 'Output (USD per million)', 4, 1_000_000, { step: .000001 }),
      field('otherPerTask', 'Other cost per task (USD)', .001, 1_000_000, { step: .000001, hint: 'Incremental costs not already counted, such as tool calls or cache-write premiums.' }),
      field('fixedMonthly', 'Fixed monthly costs (USD)', 10, 10_000_000),
      field('budget', 'Total monthly budget (USD)', 150, 10_000_000),
    ] },
  ],
};

function summarize(id: DecisionSlug, v: Values): Result {
  if (id === 'no-cost-emi-calculator') {
    const x = compareEmi({ payNow: v.payNow, down: v.down, installments: v.installments, fees: v.fees, cashback: v.cashback });
    const delta = Math.round(x.extraAfterCashback * 100) / 100;
    return {
      primary: money(Math.abs(delta)),
      headline: delta > 0 ? 'more than paying in full' : delta < 0 ? 'less than paying in full' : 'difference versus paying in full',
      note: 'This comparison credits the cashback you entered. Use the before-cashback amount if it may be delayed or denied.',
      rows: [['Pay in full', money(v.payNow)], ['Instalment route before cashback', money(x.beforeCashback)], ['Extra cost before cashback', money(x.extraBeforeCashback)], ['Instalment route after cashback', money(x.afterCashback)]],
    };
  }
  if (id === 'ev-vs-petrol-scooter-calculator') {
    const x = compareScooters({
      evUpfront: v.evUpfront, petrolUpfront: v.petrolUpfront, kmAnnual: v.kmAnnual, years: v.years,
      whPerKm: v.whPerKm, homeShare: v.homeShare, homeRate: v.homeRate, publicRate: v.publicRate,
      kmPerLitre: v.kmPerLitre, petrolRate: v.petrolRate, evAnnualFixed: v.evAnnualFixed, petrolAnnualFixed: v.petrolAnnualFixed,
    });
    const savings = Math.round(x.evSavings * 100) / 100;
    const crossing = x.crossingYears === null ? 'No later crossover'
      : `${x.evUpfrontPremium > 0 ? 'EV' : 'Petrol'} catches up in ${x.crossingYears < .01 ? '<0.01' : num(x.crossingYears)} years${x.crossingYears > v.years ? ' (outside your horizon)' : ''}`;
    return {
      primary: money(Math.abs(savings)),
      headline: savings === 0 ? `difference over ${v.years} years` : `${savings > 0 ? 'less with electric' : 'less with petrol'} over ${v.years} years`,
      note: crossing + '. This assumes the same distance and prices every year.',
      rows: [['Electric total cost', money(x.evTotal)], ['Petrol total cost', money(x.petrolTotal)], ['Electric annual operating cost', money(x.evAnnual)], ['Petrol annual operating cost', money(x.petrolAnnual)], ['Electric energy cost per km', money(x.evEnergyPerKm)], ['Petrol fuel cost per km', money(x.petrolEnergyPerKm)]],
    };
  }
  if (id === 'job-offer-calculator') {
    const get = (p: string) => valueJob({
      monthlyNet: v[p + 'Pay'], annualNetBonus: v[p + 'Bonus'], weeks: v[p + 'Weeks'],
      workHours: v[p + 'Hours'], officeDays: v[p + 'Days'], travelMinutes: v[p + 'Travel'],
      officeCost: v[p + 'DayCost'], otherAnnualCost: v[p + 'Other'],
    });
    const a = get('a'), b = get('b');
    const delta = Math.round((a.effectiveHourly - b.effectiveHourly) * 100) / 100;
    const byCash = Math.round((a.netAfterCosts - b.netAfterCosts) * 100) / 100;
    return {
      primary: money(Math.abs(delta)),
      headline: delta === 0 ? 'difference per hour' : `more per hour with Offer ${delta > 0 ? 'A' : 'B'}`,
      note: byCash === 0 ? 'Both offers leave the same annual cash after entered costs.' : `Offer ${byCash > 0 ? 'A' : 'B'} leaves ${money(Math.abs(byCash))} more cash per year after entered costs. The hourly comparison also counts your commute.`,
      rows: [
        ['A · Annual cash after costs', money(a.netAfterCosts)], ['B · Annual cash after costs', money(b.netAfterCosts)],
        ['A · Commute hours per year', num(a.travelHours)], ['B · Commute hours per year', num(b.travelHours)],
        ['A · Effective pay per hour', money(a.effectiveHourly)], ['B · Effective pay per hour', money(b.effectiveHourly)],
        ['A · Extra work costs per year', money(a.annualCost)], ['B · Extra work costs per year', money(b.annualCost)],
      ],
    };
  }
  const x = estimateApiBudget({
    tasks: v.tasks, callsPerTask: v.callsPerTask, input: v.input, cachedPercent: v.cachedPercent,
    output: v.output, inputRate: v.inputRate, cachedRate: v.cachedRate, outputRate: v.outputRate,
    otherPerTask: v.otherPerTask, fixedMonthly: v.fixedMonthly, budget: v.budget,
  });
  const remaining = Math.round(x.remaining * 100) / 100;
  return {
    primary: usd(x.monthly),
    headline: 'estimated monthly API budget used',
    note: remaining < 0 ? `Over your budget by ${usd(-remaining)}.` : `${usd(remaining)} left in your monthly budget.`,
    rows: [
      ['Variable cost per task', x.perTask > 0 && x.perTask < .000001 ? '< $0.000001' : usd(x.perTask, 6)],
      ['Uncached input per month', usd(x.inputMonthly)],
      ['Cached input per month', usd(x.cachedMonthly)],
      ['Output per month', usd(x.outputMonthly)],
      ['Other variable costs per month', usd(v.otherPerTask * v.tasks)],
      ['Fixed monthly costs', usd(v.fixedMonthly)],
      ['Whole tasks within budget', v.fixedMonthly > v.budget ? 'Fixed costs already exceed budget' : x.capacity === null
        ? 'No variable cost' : x.capacity > Number.MAX_SAFE_INTEGER ? 'Above display limit' : num(x.capacity)],
    ],
  };
}

export function DecisionForm({ decision }: { decision: DecisionSlug }) {
  const groups = forms[decision];
  const id = useId();
  const examples = () => Object.fromEntries(groups.flatMap(g => g.fields).map(f => [f.id, String(f.example)]));
  const [fields, setFields] = useState<Record<string, string>>(examples);
  const allFields = groups.flatMap(g => g.fields);
  const values = Object.fromEntries(allFields.map(f => [f.id, Number(fields[f.id])]));
  const errors = Object.fromEntries(allFields.map(f => {
    const n = values[f.id], offset = (n - f.min) / f.step;
    const message = fields[f.id]?.trim() && Number.isFinite(n) && n >= f.min && n <= f.max
      && (f.step !== 1 || Number.isInteger(offset)) ? '' : `Enter ${f.step === 1 ? 'a whole number' : 'a number'} from ${num(f.min)} to ${num(f.max)}.`;
    return [f.id, message];
  }));
  if (decision === 'no-cost-emi-calculator' && values.cashback > values.down + values.installments + values.fees)
    errors.cashback = 'Cashback cannot exceed the total you pay.';
  const result = Object.values(errors).some(Boolean) ? null : summarize(decision, values);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7" aria-label="Calculator inputs">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-sm text-slate-600">Editable example. Replace with your own figures.</p>
          <a href="#decision-results" className="text-sm font-semibold text-teal-800 underline underline-offset-2 lg:hidden">Jump to results</a>
          <button type="button" onClick={() => setFields(examples())} className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:border-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700">Reset example</button>
        </div>
        <div className="space-y-6">
          {groups.map(group => (
            <fieldset key={group.title} className="min-w-0 border-t border-slate-200 pt-3">
              <legend className="pr-3 text-base font-bold text-slate-900">{group.title}</legend>
              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                {group.fields.map(f => (
                  <div className="min-w-0" key={f.id}>
                    <label htmlFor={id + f.id} className="mb-1.5 block text-sm font-semibold text-slate-800">{f.label}</label>
                    <input id={id + f.id} type="number" inputMode={f.step === 1 ? 'numeric' : 'decimal'} min={f.min} max={f.max} step={f.step}
                      value={fields[f.id]} onChange={e => setFields(current => ({ ...current, [f.id]: e.target.value }))}
                      aria-invalid={Boolean(errors[f.id])} aria-describedby={f.hint || errors[f.id] ? id + f.id + '-hint' : undefined}
                      className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 tabular-nums outline-offset-2 focus-visible:outline-2 focus-visible:outline-teal-700 aria-invalid:border-red-600" />
                    {(f.hint || errors[f.id]) && <p id={id + f.id + '-hint'} className={`mt-1 text-xs leading-relaxed ${errors[f.id] ? 'text-red-700' : 'text-slate-600'}`}>{errors[f.id] || f.hint}</p>}
                  </div>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </section>
      <section id="decision-results" className="min-w-0 scroll-mt-20 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-24" aria-label="Calculator results">
        <div className="bg-slate-900 p-6 text-white" role="status" aria-atomic="true">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">Your comparison</p>
          {result ? <>
            <p className="mt-3 break-words text-3xl font-black tabular-nums sm:text-4xl">{result.primary}</p>
            <p className="mt-1 text-lg leading-tight">{result.headline}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{result.note}</p>
          </> : <p className="mt-3 text-lg">Check the highlighted inputs to see your result.</p>}
        </div>
        {result && <dl className="divide-y divide-slate-100 p-5">
          {result.rows.map(([label, value]) => <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2.5 text-sm">
            <dt className="text-slate-600">{label}</dt><dd className="max-w-full break-words font-bold tabular-nums text-slate-900">{value}</dd>
          </div>)}
        </dl>}
      </section>
    </div>
  );
}
