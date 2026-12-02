import { TAX_CONSTANTS_FY24_25 } from '@/lib/tax-data';

export function calculateIndiaTax(grossIncome: number, regime: 'old' | 'new', section80C: number, section80D: number, hra: number, lta: number, otherDeductions: number) {
    const rules = regime === 'new' ? TAX_CONSTANTS_FY24_25.NEW_REGIME : TAX_CONSTANTS_FY24_25.OLD_REGIME;

    let taxableIncome = grossIncome - rules.standardDeduction;

    if (regime === 'old') {
        const totalDeductions = Math.min(section80C, 150000) + section80D + hra + lta + otherDeductions;
        taxableIncome -= totalDeductions;
    } else {
        // New Regime only allows 80CCD(2) [Employer NPS] - treating 'otherDeductions' as that for simplicity here
        // or we assume 0 deductions besides Std Ded for basic new regime calc
    }

    if (taxableIncome < 0) taxableIncome = 0;

    let tax = 0;

    // Calculate Tax based on Slabs
    // FY 2025-26 New Regime (Budget 2025): 0-4L: 0%, 4-8L: 5%, 8-12L: 10%,
    //   12-16L: 15%, 16-20L: 20%, 20-24L: 25%, >24L: 30%.
    // Old Regime: 0-2.5L: 0%, 2.5-5L: 5%, 5-10L: 20%, >10L: 30%.
    // Slabs in tax-data.ts store cumulative upper limits; calculation is delta-based below.

    // Re-implementing robust slab logic:
    if (taxableIncome > rules.basicExemptionLimit) {
        let previousLimit = rules.basicExemptionLimit;

        for (let i = 1; i < rules.slabs.length; i++) {
            const currentSlab = rules.slabs[i];
            const rate = currentSlab.rate;
            const limit = currentSlab.limit;

            if (taxableIncome > previousLimit) {
                const taxableAmount = Math.min(taxableIncome, limit) - previousLimit;
                tax += taxableAmount * rate;
                previousLimit = limit;
            } else {
                break;
            }
        }
    }

    // Section 87A Rebate
    // New Regime (FY25-26): Full rebate if taxable income ≤ ₹12,00,000 (Budget 2025 raised from ₹7L).
    // Old Regime: Full rebate if taxable income ≤ ₹5,00,000 (max rebate ₹12,500).
    let rebate = 0;
    if (taxableIncome <= rules.rebate87ALimit) {
        rebate = tax; // Full tax rebated
    }

    // Marginal Relief logic is complex, skipping for Phase 1 MVP unless tax > income diff.

    const taxAfterRebate = tax - rebate;
    const cess = taxAfterRebate * TAX_CONSTANTS_FY24_25.CESS;
    const totalTax = taxAfterRebate + cess;

    return {
        taxableIncome,
        baseTax: tax,
        rebate,
        cess,
        totalTax,
        standardDeduction: rules.standardDeduction,
        effectiveRate: (totalTax / grossIncome) * 100
    };
}
