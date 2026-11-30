// These are cash-cost models, not forecasts. All prices are user inputs.
export function compareEmi(x: {
  payNow: number; down: number; installments: number; fees: number; cashback: number;
}) {
  const beforeCashback = x.down + x.installments + x.fees;
  const afterCashback = beforeCashback - x.cashback;
  return {
    beforeCashback,
    afterCashback,
    extraBeforeCashback: beforeCashback - x.payNow,
    extraAfterCashback: afterCashback - x.payNow,
  };
}

export function compareScooters(x: {
  evUpfront: number; petrolUpfront: number; kmAnnual: number; years: number;
  whPerKm: number; homeShare: number; homeRate: number; publicRate: number;
  kmPerLitre: number; petrolRate: number; evAnnualFixed: number; petrolAnnualFixed: number;
}) {
  // The input is measured at the charger, so no additional charging loss is added.
  const electricRate = x.homeShare / 100 * x.homeRate + (1 - x.homeShare / 100) * x.publicRate;
  const evEnergyPerKm = x.whPerKm / 1000 * electricRate;
  const petrolEnergyPerKm = x.petrolRate / x.kmPerLitre;
  const evAnnual = evEnergyPerKm * x.kmAnnual + x.evAnnualFixed;
  const petrolAnnual = petrolEnergyPerKm * x.kmAnnual + x.petrolAnnualFixed;
  const evTotal = x.evUpfront + x.years * evAnnual;
  const petrolTotal = x.petrolUpfront + x.years * petrolAnnual;
  const evUpfrontPremium = x.evUpfront - x.petrolUpfront;
  const evAnnualSavings = petrolAnnual - evAnnual;
  const crossingYears = Math.sign(evUpfrontPremium) === Math.sign(evAnnualSavings)
    && evUpfrontPremium !== 0
    && evAnnualSavings !== 0
    ? evUpfrontPremium / evAnnualSavings : null;
  return { evEnergyPerKm, petrolEnergyPerKm, evAnnual, petrolAnnual, evTotal, petrolTotal,
    evSavings: petrolTotal - evTotal, crossingYears, evUpfrontPremium };
}

export function valueJob(x: {
  monthlyNet: number; annualNetBonus: number; weeks: number; workHours: number;
  officeDays: number; travelMinutes: number; officeCost: number; otherAnnualCost: number;
}) {
  const annualTakeHome = x.monthlyNet * 12 + x.annualNetBonus;
  const officeDays = x.weeks * x.officeDays;
  const annualCost = officeDays * x.officeCost + x.otherAnnualCost;
  const netAfterCosts = annualTakeHome - annualCost;
  const travelHours = officeDays * x.travelMinutes / 60;
  const annualHours = x.weeks * x.workHours + travelHours;
  return { annualTakeHome, annualCost, netAfterCosts, travelHours, annualHours,
    effectiveHourly: netAfterCosts / annualHours };
}

export function estimateApiBudget(x: {
  tasks: number; callsPerTask: number; input: number; cachedPercent: number; output: number;
  inputRate: number; cachedRate: number; outputRate: number; otherPerTask: number;
  fixedMonthly: number; budget: number;
}) {
  const cached = x.input * x.cachedPercent / 100;
  const inputPerTask = (x.input - cached) * x.inputRate / 1_000_000 * x.callsPerTask;
  const cachePerTask = cached * x.cachedRate / 1_000_000 * x.callsPerTask;
  const outputPerTask = x.output * x.outputRate / 1_000_000 * x.callsPerTask;
  const perTask = inputPerTask + cachePerTask + outputPerTask + x.otherPerTask;
  const monthly = x.tasks * perTask + x.fixedMonthly;
  const remaining = x.budget - monthly;
  // Guard against floating-point division landing just below an exact integer.
  const ratio = (x.budget - x.fixedMonthly) / perTask;
  const capacity = x.budget < x.fixedMonthly ? 0 : perTask === 0 ? null
    : Math.floor(ratio + Math.min(1e-7, Number.EPSILON * Math.abs(ratio) * 4));
  return { inputMonthly: inputPerTask * x.tasks, cachedMonthly: cachePerTask * x.tasks,
    outputMonthly: outputPerTask * x.tasks, perTask, monthly, remaining, capacity };
}
