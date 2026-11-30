export const DECISION_CALCULATORS = [
  {
    slug: 'no-cost-emi-calculator',
    label: 'No-Cost EMI Calculator',
    category: 'Shopping',
    description: 'Compare the actual checkout and bank charges of a no-cost EMI offer with the price you would pay today.',
    keywords: 'no cost emi hidden fees gst cashback buy now pay later',
    method: 'Add the down payment, total scheduled instalments and any separate fees or taxes. Compare that with the final pay-now price. Show the result before and after a separate cashback so a delayed or uncertain credit never hides the amount due.',
    check: 'Use amounts from the two checkout screens and your bank’s schedule. Do not add interest, GST or fees a second time if they are already in the instalment total. If a discount already reduced the financed amount, leave cashback at zero. No time value of money, missed payments or early-closure costs are modelled.',
    source: { label: 'HDFC Bank: EasyEMI offer structure and charges (example issuer)', href: 'https://www.hdfc.bank.in/easyemi/credit-card' },
  },
  {
    slug: 'ev-vs-petrol-scooter-calculator',
    label: 'EV vs Petrol Scooter Calculator',
    category: 'Transport',
    description: 'Compare the ownership cost of electric and petrol scooters using your actual quotes, distance and charging mix.',
    keywords: 'ev electric scooter petrol running cost buy vehicle charging break even payback',
    method: 'Electric energy cost per km is charger-measured Wh per km divided by 1,000, multiplied by a tariff weighted by the share of purchased kWh. Petrol cost per km is price per litre divided by km per litre. Total cost is the upfront quote plus annual energy and other recurring costs over your chosen years.',
    check: 'Use real-world mileage for both scooters. For the EV, divide purchased kWh by kilometres and multiply by 1,000 so charging losses are already included. Enter comparable on-road prices under the same purchase assumptions. Resale, financing, tariff changes and one-off battery replacement are outside this model.',
    source: { label: 'U.S. DOE and EPA: how electricity use, price and distance affect charging cost', href: 'https://www.fueleconomy.gov/feg/charging.shtml' },
  },
  {
    slug: 'job-offer-calculator',
    label: 'Job Offer Calculator',
    category: 'Work',
    description: 'Compare two jobs by take-home pay after office costs, commute hours and effective pay per hour.',
    keywords: 'job salary offer comparison effective hourly pay remote hybrid commute return to office take home',
    method: 'Annual cash is 12 times monthly take-home plus the net bonus you enter. Subtract paid work costs from that cash; then divide by hours worked plus round-trip commuting time. Paid leave can reduce the worked weeks without reducing take-home pay.',
    check: 'Use take-home figures, not CTC or gross pay. Use the cost of an office day minus what you would spend at home, after reimbursements. Only include bonus you want to model. Compare equity, benefits, career growth and other non-cash trade-offs separately.',
  },
  {
    slug: 'ai-api-cost-calculator',
    label: 'AI API Cost Calculator',
    category: 'Software',
    description: 'Turn model calls, cached tokens, output and tool charges into a monthly cost and a budget-based task limit.',
    keywords: 'ai api cost llm token budget pricing cache model inference tool calls openai anthropic',
    method: 'Split input into uncached and cache-hit tokens. Multiply each token category by its own price per million and by the expected number of billable model calls. Add other costs per task, then add any fixed monthly costs once. The budget-based task limit rounds down.',
    check: 'Prices and usage shown initially are fictional examples, not live quotes. Use billed output, including reasoning tokens if applicable, and enter expected calls including billable retries. Add cache-write premiums and tool charges to Other cost per task if they are not already counted; cache-write tokens are not cache hits. Convert all inputs to USD first and include applicable tax or FX costs in the amounts you enter.',
    source: { label: 'OpenAI API: token prices, billing tiers and separate tool charges', href: 'https://developers.openai.com/api/docs/pricing' },
  },
] as const;

export type DecisionSlug = typeof DECISION_CALCULATORS[number]['slug'];
