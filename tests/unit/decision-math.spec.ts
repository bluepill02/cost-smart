import { expect, test } from '@playwright/test';
import { compareEmi, compareScooters, estimateApiBudget, valueJob } from '../../lib/decision-math';

test('EMI includes separate charges once, with and without cashback', () => {
  expect(compareEmi({ payNow: 29_000, down: 1_000, installments: 29_000, fees: 520, cashback: 1_000 })).toEqual({
    beforeCashback: 30_520, afterCashback: 29_520, extraBeforeCashback: 1_520, extraAfterCashback: 520,
  });
  expect(compareEmi({ payNow: 100, down: 0, installments: 95, fees: 5, cashback: 0 }).extraAfterCashback).toBe(0);
});

const scooter = {
  evUpfront: 110_000, petrolUpfront: 100_000, kmAnnual: 5_000, years: 2,
  whPerKm: 50, homeShare: 50, homeRate: 8, publicRate: 12,
  kmPerLitre: 50, petrolRate: 100, evAnnualFixed: 1_000, petrolAnnualFixed: 1_000,
};
test('EV blends prices by purchased energy and shows when the upfront premium is recovered', () => {
  const x = compareScooters(scooter);
  expect(x.evEnergyPerKm).toBe(.5);
  expect(x.petrolEnergyPerKm).toBe(2);
  expect(x.evTotal).toBe(117_000);
  expect(x.petrolTotal).toBe(122_000);
  expect(x.evSavings).toBe(5_000);
  expect(x.crossingYears).toBeCloseTo(4 / 3, 8);
  expect(compareScooters({ ...scooter, homeShare: 100 }).evEnergyPerKm).toBe(.4);
  expect(compareScooters({ ...scooter, homeShare: 0 }).evEnergyPerKm).toBeCloseTo(.6, 8);
});

test('EV identifies no crossover, and the reverse crossover when petrol catches up', () => {
  expect(compareScooters({ ...scooter, kmAnnual: 0 }).crossingYears).toBeNull();
  expect(compareScooters({ ...scooter, evUpfront: 90_000, evAnnualFixed: 13_500 }).crossingYears).toBe(2);
  expect(compareScooters({ ...scooter, evUpfront: 100_000 }).crossingYears).toBeNull();
});

test('job counts round trips once and separates annual cash from time', () => {
  const job = { monthlyNet: 50_000, annualNetBonus: 20_000, weeks: 48, workHours: 40,
    officeDays: 2, travelMinutes: 90, officeCost: 500, otherAnnualCost: 2_000 };
  const a = valueJob(job);
  expect(a.annualTakeHome).toBe(620_000);
  expect(a.netAfterCosts).toBe(570_000);
  expect(a.travelHours).toBe(144);
  expect(a.annualHours).toBe(2064);
  expect(a.effectiveHourly).toBeCloseTo(276.1628, 4);
  const remote = valueJob({ ...job, officeDays: 0 });
  expect(remote.travelHours).toBe(0);
  expect(remote.annualCost).toBe(2_000);
});

const api = {
  tasks: 1_000, callsPerTask: 2, input: 2_000, cachedPercent: 25, output: 500,
  inputRate: 2, cachedRate: 1, outputRate: 8, otherPerTask: .005, fixedMonthly: 5, budget: 25,
};
test('API uses cache-hit pricing separately and rounds capacity down', () => {
  const x = estimateApiBudget(api);
  expect(x.inputMonthly).toBe(6);
  expect(x.cachedMonthly).toBe(1);
  expect(x.outputMonthly).toBe(8);
  expect(x.perTask).toBeCloseTo(.02, 8);
  expect(x.monthly).toBeCloseTo(25, 8);
  expect(x.capacity).toBe(1000);
  expect(estimateApiBudget({ ...api, budget: 24.99 }).capacity).toBe(999);
});

test('API distinguishes a zero variable bill from insufficient budget for fixed costs', () => {
  const noVariableCost = { ...api, inputRate: 0, cachedRate: 0, outputRate: 0, otherPerTask: 0 };
  expect(estimateApiBudget(noVariableCost).capacity).toBeNull();
  expect(estimateApiBudget({ ...noVariableCost, budget: 4 }).capacity).toBe(0);
  expect(estimateApiBudget({ ...api, tasks: 0 }).monthly).toBe(5);
});
