export function calculateInvestment(monthly: number, initial: number, rate: number, years: number) {
    const r = rate / 100 / 12;
    const n = years * 12;

    // Future value of Initial Lumpsum
    // FV = P * (1+r)^n
    const fvInitial = initial * Math.pow(1 + r, n);

    // Future value of Monthly SIP
    // FV = P * ((1+r)^n - 1) / r * (1+r)  (Assuming payment at beginning of month)
    // If payment at end: FV = P * ((1+r)^n - 1) / r
    // SIP usually assumes beginning? Let's assume End for standard financial formulas,
    // but SIP calculators often use Beginning. Let's use End for conservative, or create a toggle.
    // Most online SIP calculators use: M = P × ({[1 + i]^n - 1} / i) × (1 + i)  <-- This is Beginning
    const fvMonthly = monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);

    const totalValue = fvInitial + fvMonthly;
    const totalInvested = initial + (monthly * n);
    const totalGrowth = totalValue - totalInvested;

    // Generate Chart Data (Yearly points)
    const data = [];
    for (let i = 0; i <= years; i++) {
         const months = i * 12;
         const valInitial = initial * Math.pow(1 + r, months);
         // Guard against r = 0 (avoid NaN from division by zero)
         const valMonthly = r === 0
             ? monthly * months
             : monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
         const total = i === 0 ? initial : (valInitial + valMonthly);
         const invested = initial + (monthly * months);

         data.push({
             year: `Year ${i}`,
             invested: Math.round(invested),
             value: Math.round(total),
             growth: Math.round(Math.max(0, total - invested))
         });
    }

    return {
        totalValue,
        totalInvested,
        totalGrowth,
        data
    };
}
