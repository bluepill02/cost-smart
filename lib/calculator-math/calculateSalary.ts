export function calculateSalary(annualGross: number, taxRate: number, deductions: number, ctc: number, basicPercent: number, pfRate: number, professionalTax: number, mode: string) {
    if (mode === 'Global') {
        const monthlyGross = annualGross / 12;
        const tax = monthlyGross * (taxRate / 100);
        const ded = deductions / 12;
        const net = monthlyGross - tax - ded;
        return {
            monthlyGross,
            tax,
            ded,
            net,
            annualNet: net * 12
        };
    } else {
        // India mode: CTC → In-Hand calculation
        // Tax slabs: FY 2025-26 New Regime (Budget 2025)
        // 0–4L: 0%, 4–8L: 5%, 8–12L: 10%, 12–16L: 15%, 16–20L: 20%, 20–24L: 25%, >24L: 30%
        // Standard Deduction: ₹75,000
        // 87A Rebate: full rebate if taxable income ≤ ₹12,00,000 (max ₹60,000)

        const monthlyCTC = ctc / 12;
        const basic = monthlyCTC * (basicPercent / 100);
        const pt = professionalTax;

        const taxable = Math.max(0, ctc - 75000); // Standard deduction
        let annualTax = 0;

        // Calculate tax as per FY25-26 slabs
        if (taxable > 400000)  annualTax += Math.min(400000, taxable - 400000)  * 0.05;  // 4–8L
        if (taxable > 800000)  annualTax += Math.min(400000, taxable - 800000)  * 0.10;  // 8–12L
        if (taxable > 1200000) annualTax += Math.min(400000, taxable - 1200000) * 0.15;  // 12–16L
        if (taxable > 1600000) annualTax += Math.min(400000, taxable - 1600000) * 0.20;  // 16–20L
        if (taxable > 2000000) annualTax += Math.min(400000, taxable - 2000000) * 0.25;  // 20–24L
        if (taxable > 2400000) annualTax += (taxable - 2400000) * 0.30;                   // >24L

        // Section 87A rebate: zero tax if taxable income ≤ ₹12,00,000
        if (taxable <= 1200000) annualTax = 0;

        // 4% Health & Education Cess (on tax after rebate)
        annualTax = annualTax * 1.04;

        const monthlyTDS = annualTax / 12;

        // const inHand = monthlyCTC - totalDeductions; // Ignoring Employer PF part of CTC for simplicity or assuming CTC includes it

        // Note: Usually CTC includes Employer PF. If so, Gross Salary = CTC - Employer PF.
        // Let's assume input is "Gross Salary" for simplicity, or adjust.
        // "CTC" implies Cost to Company. Employer PF (12% of Basic) is part of CTC but not Gross.
        // Let's refine:
        const employerPF = basic * (pfRate / 100);
        const grossSalary = monthlyCTC - employerPF;
        const employeePF = basic * (pfRate / 100); // Same amount usually
        const inHandFinal = grossSalary - employeePF - pt - monthlyTDS;

        return {
            monthlyGross: grossSalary,
            tax: monthlyTDS,
            ded: employeePF + pt, // PF + PT
            net: inHandFinal,
            annualNet: inHandFinal * 12,
            employerPF
        };
    }
}
