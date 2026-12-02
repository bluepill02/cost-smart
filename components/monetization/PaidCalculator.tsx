'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { type CalculatorId, type Context, type Field, type Result, paidCalculators, PRICE_LABEL } from '@/lib/paid-calculators/catalog';

type Checkout = { receipt: string; checkoutUrl?: string };

const fieldClass = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950';
const buttonClass = 'inline-flex min-h-11 items-center rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white hover:bg-teal-900 disabled:opacity-60';

function StoredResult({ result }: { result: Result }) {
  return (
    <section aria-label="Paid calculation result" className="space-y-4">
      <h2 className="text-xl font-bold text-slate-950">Your result</h2>
      <dl className="grid gap-3 sm:grid-cols-2">
        {result.metrics.map(({ label, value }) => (
          <div key={label} className="rounded-lg bg-teal-50 p-3">
            <dt className="text-sm text-slate-700">{label}</dt>
            <dd className="font-bold text-slate-950">{value}</dd>
          </div>
        ))}
      </dl>
      {result.projection && (
        <details>
          <summary className="cursor-pointer font-semibold text-teal-800">View projection</summary>
          <div className="overflow-x-auto">
            <table className="mt-2 w-full text-left text-sm">
              <thead><tr>{result.projection.columns.map(column => <th key={column} scope="col" className="p-2">{column}</th>)}</tr></thead>
              <tbody>
                {result.projection.rows.map((row, index) => (
                  <tr key={index} className="border-t">{row.map((cell, i) => <td key={i} className="p-2">{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

export function PaidCalculator({
  calculator, context = {}, currencies = [], available, recoveryOnly = false,
}: { calculator: CalculatorId; context?: Context; currencies?: string[]; available: boolean; recoveryOnly?: boolean }) {
  const tool = paidCalculators[calculator];
  const [checkout, setCheckout] = useState<Checkout>();
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [recovery, setRecovery] = useState('');
  const contextKey = context.city ?? context.currency ?? '';
  const storageKey = 'costsmart-paid:' + calculator + ':' + contextKey;

  async function send(body: object, receipt?: string) {
    setBusy(true);
    setMessage('');
    try {
      const res = await fetch('/api/paid-calculators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ calculator, ...body }),
      });
      const data = await res.json();
      if (data.state === 'expired') {
        setCheckout(undefined);
        setMessage('This checkout expired. Start a new calculation if you still need it.');
      } else if (!res.ok) {
        setMessage(data.error ?? 'Checkout is unavailable.');
      } else if (data.state === 'paid') {
        setResult(data.result);
      } else if (data.state === 'pending') {
        const token = receipt ?? data.receipt;
        setCheckout({ receipt: token, checkoutUrl: data.checkoutUrl });
        try {
          localStorage.setItem(storageKey, token);
        } catch {
          // The receipt is still available on screen.
        }
        if (receipt) setMessage('Payment has not been confirmed. Wait a moment and check again.');
      }
    } catch {
      setMessage('Connection interrupted. If you already paid, check your payment again.');
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const inputs = Object.fromEntries((tool.fields as Field[]).map(field => [
      field.name, 'options' in field ? form.get(field.name) : Number(form.get(field.name)),
    ]));
    if (calculator === 'currency') {
      inputs.from = form.get('from');
      inputs.to = form.get('to');
    }
    void send({ inputs, context: context.city ?? context.currency });
  }

  function reopen(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let receipt = recovery.trim();
    if (!receipt) {
      try {
        receipt = localStorage.getItem(storageKey) ?? '';
      } catch {
        // Manual entry remains available.
      }
    }
    if (!receipt) {
      setMessage('Enter the receipt code shown when you started checkout.');
      return;
    }
    setCheckout({ receipt });
    void send({ receipt }, receipt);
  }

  return (
    <section aria-label={tool.title + ' pay-per-use calculator'} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <h2 className="text-xl font-bold text-slate-950">{recoveryOnly ? 'Reopen your ' + tool.title + ' result' : tool.title + ' calculator · ' + PRICE_LABEL + ' per result'}</h2>
      <p className="mt-1 text-sm text-slate-700">{recoveryOnly ? 'Enter the receipt code shown at checkout.' : 'One payment covers one set of inputs. Save your receipt code to reopen the same result for 30 days.'}</p>
      {(calculator === 'tax' || calculator === 'salary') && !recoveryOnly && (
        <p className="mt-1 text-sm text-slate-700">Estimate based on India’s FY 2025–26 tax rules.</p>
      )}
      {!available && <p className="mt-4 text-sm" role="status">Checkout is temporarily unavailable.</p>}
      {!recoveryOnly && <Link href={'/calculator-receipts?tool=' + calculator} className="mt-2 inline-block text-sm text-teal-800 underline">Recover a paid result</Link>}
      <div className="mt-5 space-y-5">
        {result && <StoredResult result={result} />}
        {available && !checkout && (
          <>
            {!recoveryOnly && <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {(tool.fields as Field[]).map(field => (
                  <label key={field.name} className="text-sm font-medium text-slate-800">
                    {field.label}{(((calculator === 'home' && ['principal', 'extra'].includes(field.name)) || calculator === 'solar')) ? ' (' + context.currency + ')' : ''}
                    {'options' in field ? (
                      <select name={field.name} defaultValue={field.initial} className={fieldClass}>
                        {field.options.map(option => <option key={option}>{option}</option>)}
                      </select>
                    ) : (
                      <input type="number" name={field.name} required min={field.min} max={field.max} step={field.step}
                        defaultValue={field.name === 'principal' ? (context.initialPrincipal ?? field.initial) : field.initial} className={fieldClass} />
                    )}
                  </label>
                ))}
                {calculator === 'currency' && ['from', 'to'].map(name => (
                  <label key={name} className="text-sm font-medium text-slate-800">
                    {name === 'from' ? 'From currency' : 'To currency'}
                    <select name={name} defaultValue={name === 'from' ? 'USD' : 'INR'} className={fieldClass}>
                      {currencies.map(code => <option key={code}>{code}</option>)}
                    </select>
                  </label>
                ))}
              </div>
              <button type="submit" className={buttonClass} disabled={busy}>Prepare {PRICE_LABEL} checkout</button>
            </form>}
            <form onSubmit={reopen} className="flex flex-wrap items-end gap-3 border-t pt-4">
              <label className="w-full text-sm font-medium sm:w-auto">
                Receipt code
                <input value={recovery} onChange={event => setRecovery(event.target.value)} className={fieldClass} autoComplete="off" />
              </label>
              <button disabled={busy} className="min-h-11 font-semibold text-teal-800 underline">Reopen a result</button>
            </form>
          </>
        )}
        {checkout && (
          <div className="space-y-3">
            {!result && <p className="text-sm">Complete the payment in Razorpay, then return here to check it.</p>}
            <label className="block text-sm font-medium">Receipt code
              <input readOnly value={checkout.receipt} className={fieldClass} onFocus={event => event.currentTarget.select()} />
            </label>
            {!result && (
              <div className="flex flex-wrap items-center gap-3">
                {checkout.checkoutUrl && <a href={checkout.checkoutUrl} target="_blank" rel="noopener noreferrer" className={buttonClass}>
                  Pay {PRICE_LABEL} on Razorpay (new tab)
                </a>}
                <button type="button" disabled={busy} className="min-h-11 font-semibold text-teal-800 underline"
                  onClick={() => void send({ receipt: checkout.receipt }, checkout.receipt)}>Check payment</button>
              </div>
            )}
            <button type="button" disabled={busy} className="min-h-11 text-sm font-semibold text-teal-800 underline"
              onClick={() => { setCheckout(undefined); setResult(undefined); setMessage(''); }}>{recoveryOnly ? 'Use another receipt' : 'Start another calculation'}</button>
          </div>
        )}
        <p role="status" className="text-sm text-slate-700">{busy ? 'Working…' : message}</p>
      </div>
    </section>
  );
}
