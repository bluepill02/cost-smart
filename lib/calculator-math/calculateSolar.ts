import { calculateSolarSubsidy } from '@/lib/subsidy-engine';
import type { SolarData } from '@/lib/solar-data';

interface ChartData {
    year: string;
    savings: number;
}

export function calculateSolar(bill: number, cityData: SolarData) {
    // 1. Calculate Monthly Usage (kWh) = Bill / Cost per kWh
    const monthlyKwh = bill / cityData.avg_electricity_cost_per_kwh;

    // 2. Required System Size (kW) = (Monthly Usage / 30) / Avg Sun Hours / 0.75 (Efficiency factor)
    const requiredKw = (monthlyKwh / 30) / cityData.avg_daily_sunlight_hours / 0.75;

    // 3. System Cost = Size * Cost/kW
    const grossCost = requiredKw * cityData.solar_installation_cost_per_kw;

    // Calculate Subsidy
    const subsidyData = calculateSolarSubsidy(requiredKw, cityData.country);
    const netCost = grossCost - subsidyData.subsidyAmount;

    // 4. Annual Savings & Data Projection
    let cumulativeSavings = 0 - netCost; // Start negative (investment)
    const dataPoints: ChartData[] = [];

    const currentAnnualBill = bill * 12;
    // Initial Investment Year 0
    dataPoints.push({ year: 'Start', savings: Math.round(cumulativeSavings) });

    let breakEvenFound = false;
    let calculatedBreakEvenYear = 0;

    for (let i = 1; i <= 10; i++) {
        // Savings = Avoided Bill calculated at inflated rate
        const avoidedBill = currentAnnualBill * Math.pow(1 + cityData.grid_inflation_rate, i);
        cumulativeSavings += avoidedBill;

        dataPoints.push({
            year: `Yr ${i}`,
            savings: Math.round(cumulativeSavings)
        });

        if (cumulativeSavings >= 0 && !breakEvenFound) {
            // Simple linear interpolation for year fraction?
            // Just capturing the integer year for now.
            calculatedBreakEvenYear = i - 1 + (Math.abs(dataPoints[i - 1].savings) / avoidedBill);
            breakEvenFound = true;
        }
    }

    // Extrapolate for 20 year total
    let total20Year = cumulativeSavings;
    for (let i = 11; i <= 20; i++) {
        const avoidedBill = currentAnnualBill * Math.pow(1 + cityData.grid_inflation_rate, i);
        total20Year += avoidedBill;
    }

    return {
        systemSize: requiredKw,
        savings20Year: total20Year,
        paybackPeriod: calculatedBreakEvenYear || 0,
        chartData: dataPoints,
        subsidyData
    };
}
