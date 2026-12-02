This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# cost-smart

## Optional Razorpay support payments

Create a reusable [Razorpay Payment Page](https://razorpay.com/payment-pages/) in the CostSmart merchant dashboard for voluntary, one-time support. Start with a sandbox page and let visitors choose the amount if the page template supports it. Confirm the merchant name, currency, payment terms, and success screen before using a live page. Set `RAZORPAY_SUPPORT_PAGE_URL` to its public HTTPS URL (`pages.razorpay.com` or `rzp.io`) and redeploy. Clearing the variable and redeploying removes the offer.

The offer appears below the four Everyday Decisions calculators and the pricing plans. Razorpay hosts checkout and records payments. The support payment does not provide a Pro entitlement. CostSmart sends no calculator inputs to Razorpay.

For the pilot, compare calculator-page engagement and return visits with a pre-launch baseline. In GA, `support_checkout_click` measures outbound interest among consenting visitors, with the placement recorded as the event label. Use the Razorpay dashboard for successful payments and refunds. Keep the offer limited to these placements until the engagement and payment data justify expanding it.

## Pay-per-use calculators

Set `PAID_CALCULATORS_ENABLED=true` at build and runtime to activate ₹29 Razorpay checkout for SIP, EMI, Income Tax, Home Loan, Fixed Deposit, Salary, Solar ROI city estimates, and Currency. The price is the same for Pro subscribers. Home Loan, Salary, and Solar variants that embed the same tools share the gate. Public formulas, examples, and articles remain readable. Existing US/general-purpose tools are separate calculators.

Set the server-only `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` and connect Upstash Redis to the same deployment. For the `STORAGE` prefix, the paywall reads the complete `STORAGE_REST_API_URL` and `STORAGE_REST_API_TOKEN` pair or the `STORAGE_KV_REST_API_URL` and `STORAGE_KV_REST_API_TOKEN` pair. It also supports the legacy `KV_REST_API_URL` and `KV_REST_API_TOKEN` pair. Use the read/write REST token. Test a full checkout and receipt recovery with Razorpay test credentials before using live credentials. Paid Currency results require working access to `api.frankfurter.dev` and a current rate.

Each checkout covers a specific result calculated on the server before payment. Razorpay receives the amount, an opaque reference, and the calculator name. KV stores the result and payment reference for 30 days. The customer should save the private receipt code. It also stays in browser storage when available. Customers can reopen the same result from the calculator or at `/calculator-receipts`. A new set of inputs requires a new checkout.

To pause new sales, disable the flag and redeploy. Keep the same Razorpay and KV credentials available for existing receipts.
