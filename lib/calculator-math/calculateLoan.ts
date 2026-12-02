export function calculateLoan(principal: number, rate: number, years: number, extraPayment: number) {
    const r = rate / 100 / 12;
    const n = years * 12;

    // Standard EMI
    const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPaymentStandard = emi * n;
    const totalInterestStandard = totalPaymentStandard - principal;

    // With Extra Payment
    let balance = principal;
    let monthsWithExtra = 0;
    let totalInterestWithExtra = 0;

    while (balance > 0 && monthsWithExtra < n * 2) { // Safety break
        const interestForMonth = balance * r;
        const principalForMonth = (emi + extraPayment) - interestForMonth;

        totalInterestWithExtra += interestForMonth;
        balance -= principalForMonth;
        monthsWithExtra++;

        if (balance < 0) {
             // Adjust last payment
             // (Simplified for estimation)
        }
    }

    const totalPaymentWithExtra = principal + totalInterestWithExtra;
    const savings = totalInterestStandard - totalInterestWithExtra;
    const timeSavedMonths = n - monthsWithExtra;

    return {
        emi,
        totalPaymentStandard,
        totalInterestStandard,
        totalInterestWithExtra,
        totalPaymentWithExtra,
        savings,
        monthsWithExtra,
        timeSavedMonths
    };
}
