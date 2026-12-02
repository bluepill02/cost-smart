export const PRICE_PAISE = 2900;
export const PRICE_LABEL = '₹29';

type NumericField = { name: string; label: string; initial: number; min: number; max: number; step: number };
type ChoiceField = { name: string; label: string; initial: string; options: string[] };
export type Field = NumericField | ChoiceField;

function number(name: string, label: string, initial: number, min: number, max: number, step = 1): NumericField {
  return { name, label, initial, min, max, step };
}

function choice(name: string, label: string, initial: string, options: string[]): ChoiceField {
  return { name, label, initial, options };
}

const principal = number('principal', 'Principal (₹)', 100000, 1, 50000000);
const rate = number('rate', 'Annual interest (%)', 8.5, 0.01, 100, 0.01);
const years = number('years', 'Years', 10, 1, 50);
const extra = number('extra', 'Extra monthly payment', 0, 0, 50000000);
const deduction = (name: string, label: string) => number(name, label, 0, 0, 50000000);

export const paidCalculators = {
  sip: { title: 'SIP', fields: [
    number('monthly', 'Monthly investment (₹)', 5000, 0, 50000000),
    { ...principal, name: 'initial', label: 'Initial investment (₹)', initial: 0, min: 0 },
    { ...rate, label: 'Expected annual return (%)', initial: 12 }, years,
  ] },
  emi: { title: 'EMI', fields: [{ ...principal, initial: 5000000 }, rate, years, { ...extra, label: 'Extra monthly payment (₹)' }] },
  tax: { title: 'Income Tax', fields: [
    number('gross', 'Gross annual income (₹)', 1200000, 1, 50000000),
    choice('regime', 'Tax regime', 'new', ['new', 'old']),
    deduction('section80C', 'Section 80C (₹)'), deduction('section80D', 'Section 80D (₹)'),
    deduction('hra', 'HRA exemption (₹)'), deduction('lta', 'LTA exemption (₹)'),
    deduction('other', 'Other deductions (₹)'),
  ] },
  home: { title: 'Home Loan', fields: [
    number('principal', 'Loan amount', 350000, 1, 50000000), rate, years, extra,
    number('start', 'Start extra payment in month', 1, 1, 600),
  ] },
  fd: { title: 'Fixed Deposit', fields: [
    principal, rate, { ...years, initial: 5 },
    choice('frequency', 'Compounding frequency', 'quarterly', ['annual', 'quarterly', 'monthly']),
  ] },
  salary: { title: 'Salary', fields: [
    number('ctc', 'Annual CTC (₹)', 1200000, 1, 50000000),
    number('basic', 'Basic pay (% of CTC)', 40, 0, 100, 0.01),
    number('pf', 'Provident fund (% of basic)', 12, 0, 100, 0.01),
    number('pt', 'Monthly professional tax (₹)', 200, 0, 50000000),
  ] },
  solar: { title: 'Solar ROI', fields: [number('bill', 'Monthly electricity bill', 150, 1, 1000000, 0.01)] },
  currency: { title: 'Currency', fields: [number('amount', 'Amount to convert', 100, 0.01, 1000000000, 0.01)] },
} satisfies Record<string, { title: string; fields: Field[] }>;

export type CalculatorId = keyof typeof paidCalculators;
export type Result = {
  metrics: { label: string; value: string }[];
  projection?: { columns: string[]; rows: (string | number)[][] };
};

export type Context = { city?: string; currency?: 'USD' | 'INR'; initialPrincipal?: number };

export function payPerUseEnabled() {
  return process.env.PAID_CALCULATORS_ENABLED === 'true';
}

export const paidCalculatorPaths = new Set([
  '/in/sip-calculator', '/in/emi-calculator', '/in/income-tax-calculator', '/home-loan-calculator',
  '/in/fd-calculator', '/in/salary-calculator', '/solar-roi', '/currency',
]);
