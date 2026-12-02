import { calculateInvestment } from '@/lib/calculator-math/calculateInvestment';
import { calculateLoan } from '@/lib/calculator-math/calculateLoan';
import { calculateHomeLoan } from '@/lib/calculator-math/calculateHomeLoan';
import { calculateIndiaTax } from '@/lib/calculator-math/calculateIndiaTax';
import { calculateFixedDeposit } from '@/lib/calculator-math/calculateFixedDeposit';
import { calculateSalary } from '@/lib/calculator-math/calculateSalary';
import { calculateSolar } from '@/lib/calculator-math/calculateSolar';
import { getCityData } from '@/lib/solar-data';
import { getLatestRates } from '@/lib/currency-api';
import { type CalculatorId, type Result, paidCalculators } from './catalog';

export async function calculatePaidResult(id: CalculatorId, input: Record<string, unknown>, context: unknown): Promise<Result | null> {
  for (const field of paidCalculators[id].fields) {
    const value = input[field.name];
    if ('options' in field) {
      if (typeof value !== 'string' || !field.options.includes(value)) return null;
    } else if (typeof value !== 'number' || !Number.isFinite(value) || value < field.min || value > field.max ||
      (field.step === 1 && !Number.isInteger(value))) {
      return null;
    }
  }

  const n = (key: string) => input[key] as number;
  const currency = id === 'home' && context === 'USD' ? 'USD' : 'INR';
  const money = (amount: number, unit = currency as string) =>
    new Intl.NumberFormat(unit === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: unit }).format(amount);
  const metric = (label: string, value: string) => ({ label, value });

  switch (id) {
    case 'sip': {
      if (n('monthly') === 0 && n('initial') === 0) return null;
      const r = calculateInvestment(n('monthly'), n('initial'), n('rate'), n('years'));
      return {
        metrics: [metric('Estimated value', money(r.totalValue)), metric('Total invested', money(r.totalInvested)), metric('Estimated growth', money(r.totalGrowth))],
        projection: { columns: ['Year', 'Invested', 'Value'], rows: r.data.map(row => [row.year, money(row.invested), money(row.value)]) },
      };
    }
    case 'emi': {
      const r = calculateLoan(n('principal'), n('rate'), n('years'), n('extra'));
      return { metrics: [
        metric('Monthly EMI', money(r.emi)), metric('Total interest', money(r.totalInterestStandard)),
        metric('Total repayment', money(r.totalPaymentStandard)), metric('Interest saved with extra payments', money(Math.max(0, r.savings))),
        metric('Repayment with extra payments', money(r.totalPaymentWithExtra)), metric('Months with extra payments', String(r.monthsWithExtra)),
      ] };
    }
    case 'tax': {
      const r = calculateIndiaTax(n('gross'), input.regime as 'old' | 'new', n('section80C'), n('section80D'), n('hra'), n('lta'), n('other'));
      return { metrics: [
        metric('Taxable income', money(r.taxableIncome)), metric('Base tax', money(r.baseTax)),
        metric('Rebate', money(r.rebate)), metric('Health and education cess', money(r.cess)),
        metric('Estimated tax', money(r.totalTax)), metric('Effective rate', r.effectiveRate.toFixed(2) + '%'),
      ] };
    }
    case 'home': {
      if (context !== 'USD' && context !== 'INR') return null;
      const r = calculateHomeLoan(n('principal'), n('rate'), n('years'), n('extra') > 0, n('extra'), n('start'));
      return {
        metrics: [metric('Monthly payment', money(r.emi)), metric('Total interest', money(r.totalInterest)),
          metric('Total repayment', money(r.totalAmount)), metric('Interest saved with extra payments', money(r.savedInterest))],
        projection: { columns: ['Year', 'Balance', 'Balance with prepayment'], rows: r.data.map(row => [row.year, money(row.balance), money(row.balanceWithPrepayment)]) },
      };
    }
    case 'fd': {
      const r = calculateFixedDeposit(n('principal'), n('rate'), n('years'), input.frequency as string);
      return {
        metrics: [metric('Maturity amount', money(r.totalAmount)), metric('Interest earned', money(r.totalInterest))],
        projection: { columns: ['Year', 'Deposit value'], rows: r.data.map(row => [row.year, money(row.value)]) },
      };
    }
    case 'salary': {
      const r = calculateSalary(0, 0, 0, n('ctc'), n('basic'), n('pf'), n('pt'), 'India');
      return { metrics: [
        metric('Monthly take-home pay', money(r.net)), metric('Annual take-home pay', money(r.annualNet)),
        metric('Monthly gross', money(r.monthlyGross)), metric('Monthly tax deducted', money(r.tax)), metric('Monthly deductions', money(r.ded)),
      ] };
    }
    case 'solar': {
      if (typeof context !== 'string' || context.length > 80) return null;
      const city = await getCityData(context);
      if (!city) return null;
      const unit = city.country === 'India' ? 'INR' : 'USD';
      const r = calculateSolar(n('bill'), city);
      return {
        metrics: [metric('Location', city.city_name), metric('Estimated system size', r.systemSize.toFixed(2) + ' kW'),
          metric('Estimated 20-year savings', money(r.savings20Year, unit)),
          metric('Estimated payback', r.paybackPeriod > 0 ? r.paybackPeriod.toFixed(2) + ' years' : 'Outside the 10-year projection'),
          metric('Estimated subsidy', money(r.subsidyData.subsidyAmount, unit))],
        projection: { columns: ['Year', 'Cumulative savings'], rows: r.chartData.map(row => [row.year, money(row.savings, unit)]) },
      };
    }
    case 'currency': {
      const { from, to } = input;
      if (typeof from !== 'string' || typeof to !== 'string' || !/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) return null;
      const rates = await getLatestRates('USD', false);
      if (!rates || !Number.isFinite(Date.parse(rates.date)) || Date.now() - Date.parse(rates.date) > 7 * 86400000) {
        throw new Error('Current exchange rate unavailable');
      }
      const lookup = (code: string) => code === rates.base ? 1 : rates.rates[code];
      const rate = lookup(to) / lookup(from);
      if (!Number.isFinite(rate) || rate <= 0) return null;
      return { metrics: [
        metric('Converted amount', money(n('amount') * rate, to)),
        metric('Rate used', '1 ' + from + ' ≈ ' + Number(rate.toPrecision(8)) + ' ' + to),
        metric('Reference rate date', rates.date),
      ] };
    }
  }
}
