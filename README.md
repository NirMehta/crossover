# Crossover — Build vs Buy Decision Tool

**Live:** https://crossover-theta.vercel.app

A cost analysis tool for first-time startup founders evaluating whether to build or buy a software solution. Enter your vendor pricing, growth projections, and build cost estimate — Crossover models the full cost curve and finds the month where building becomes cheaper.

## What it does

- **Cost curve** — plots cumulative vendor spend vs build cost over your chosen time horizon
- **Crossover point** — identifies the exact month where the lines cross (if they do)
- **Hidden costs** — AI-generated costs specific to your vendor type and team size that founders typically miss
- **Plain-English verdict** — numbers-led analysis of what the data shows, without telling you what to do
- **PDF export** — download the full analysis as a PDF to share with co-founders or investors

## How to use it

1. Enter your vendor deal (pricing model, monthly cost, contract length)
2. Describe your growth (current users, monthly growth rate, time horizon)
3. Estimate your build cost (one-time cost, monthly maintenance, team size)
4. Get your analysis — cost curve, crossover point, and AI-generated insights

## Tech stack

- [Next.js](https://nextjs.org/) — App Router
- [Tailwind CSS](https://tailwindcss.com/) — styling
- [Recharts](https://recharts.org/) — cost curve chart
- [Gemini 2.5 Flash](https://deepmind.google/technologies/gemini/) — hidden costs and verdict
- [html2canvas](https://html2canvas.hertzen.com/) + [jsPDF](https://github.com/parallax/jsPDF) — PDF export

## Running locally

```bash
npm install
```

Create a `.env.local` file:

```
GEMINI_API_KEY=your_key_here
```

Then start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Disclaimer

This tool provides financial estimates for informational purposes only. It is not financial advice. All projections are based on the inputs you provide and should be treated as rough signals, not forecasts.
