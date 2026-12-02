export function calculateHomeLoan(loanAmount: number, interestRate: number, tenureYears: number, enablePrepayment: boolean, prepaymentAmount: number, prepaymentStartMonth: number) {
    const monthlyRate = interestRate / 12 / 100;
    const totalMonths = tenureYears * 12;

    // Standard EMI Formula: P * r * (1+r)^n / ((1+r)^n - 1)
    const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);

    // Amortization Schedule
    let balance = loanAmount;
    let totalInterest = 0;
    let totalInterestWithPrepayment = 0;
    let monthsWithPrepayment = 0;

    const data = [];
    let balanceWithPrepayment = loanAmount;

    for (let i = 1; i <= totalMonths; i++) {
        // Standard Scenario (Reference)
        if (balance > 0) {
            const interest = balance * monthlyRate;
            totalInterest += interest;
            balance = balance + interest - emi;
            if (balance < 0) balance = 0;
        }

        // Prepayment Scenario
        if (balanceWithPrepayment > 0) {
            const interest = balanceWithPrepayment * monthlyRate;
            totalInterestWithPrepayment += interest;

            let payment = emi;
            // Add prepayment if enabled and within timeframe
            if (enablePrepayment && i >= prepaymentStartMonth) {
                payment += prepaymentAmount;
            }

            // Don't overpay
            if (payment > balanceWithPrepayment + interest) {
                payment = balanceWithPrepayment + interest;
            }

            balanceWithPrepayment = balanceWithPrepayment + interest - payment;
            if (balanceWithPrepayment < 0) balanceWithPrepayment = 0;
            monthsWithPrepayment = i;
        }

        if (i % 12 === 0 || i === 1) { // Add data point every year
            data.push({
                year: Math.ceil(i / 12),
                balance: Math.round(balance),
                balanceWithPrepayment: Math.round(balanceWithPrepayment)
            });
        }
    }

    const savedInterest = totalInterest - totalInterestWithPrepayment;
    const savedMonths = totalMonths - monthsWithPrepayment;

    return {
        emi,
        totalInterest,
        totalAmount: loanAmount + totalInterest,
        totalInterestWithPrepayment,
        monthsWithPrepayment,
        savedInterest,
        savedMonths,
        data
    };
}
