export function calculateFixedDeposit(principal: number, rate: number, years: number, compoundingFrequency: string) {
    // A = P(1 + r/n)^(nt)
    let n = 1;
    if (compoundingFrequency === 'quarterly') n = 4;
    if (compoundingFrequency === 'monthly') n = 12;

    const r = rate / 100;
    const totalAmount = principal * Math.pow(1 + r/n, n * years);
    const totalInterest = totalAmount - principal;

    // Chart Data
    const data = [];
    for (let i = 0; i <= years; i++) {
        const val = principal * Math.pow(1 + r/n, n * i);
        data.push({
            year: `Year ${i}`,
            value: Math.round(val),
            principal: principal
        });
    }

    return {
        totalAmount,
        totalInterest,
        data
    };
}
