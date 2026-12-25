# Qima · قيمة

**Fair resale valuation for used products in any economy.**

[**Live Demo (GitHub Pages)**](https://ahmedalmagraby.github.io/Qima/)

Simple nominal depreciation breaks down in high-inflation or devaluing-currency markets. For example, a laptop purchased in Egypt in early 2022 for `20,000 EGP` (~`$1,272 USD` at `15.72 EGP/USD`) would be severely underpriced if you simply subtracted 50% in nominal EGP. Conversely, converting blindly using official exchange rates during a parallel-market FX gap (such as Egypt in late 2023–early 2024) severely *overstates* fair value.

**Qima / قيمة** solves both problems with a transparent **Hybrid Economic Valuation Engine** that adapts to any country, currency, and product category.

---

## How the Valuation Engine Works

1. **USD Hard-Currency Anchor ($\hat{N}_{\text{FX}}$)**
   Converts your historical purchase price to USD on the purchase date, applies **category-smart US CPI pass-through** (`0%` for fast-obsolescing tech like laptops/phones where newer models replace older specs at the same dollar price; `100%` for non-tech durables like appliances, furniture, and vehicles), converts back to today's selling currency, and optionally applies customs/tariff shifts.
2. **Local CPI Inflation Anchor ($\hat{N}_{\text{CPI}}$)**
   Compounds national consumer price inflation across exact fractional start and end calendar years—essential for locally manufactured goods and stable/pegged currencies. Automatically shifts `100%` economic weight to USD-FX on cross-currency purchases (e.g., bought in AED/USD abroad, selling in EGP).
3. **Optional Current Replacement Anchor ($\hat{N}_{\text{Rep}}$)**
   If you know what an equivalent brand-new model costs today, enter it to blend (`50%` default weight) alongside the economic anchors.
4. **Non-Linear Depreciation & Real Condition Modifiers**
   Models an immediate open-box drop followed by exponential annual decay toward a category salvage floor:
   $$D(T) = \text{floor} + (1 - \text{openBoxDrop} - \text{floor}) \cdot e^{-kT}$$
   Adjusted by condition grade (`Like New`, `Good`, `Fair`, `Needs Repair`), usage intensity, original box/warranty, and category-specific quick chips (battery health, screen/repairs, shutter count, mileage, build quality).
5. **Parallel / Black-Market FX Protection**
   Automatically flags historical official-vs.-market FX divergence windows (Egypt Oct 2022–Mar 2024, Argentina, Lebanon, Nigeria, Pakistan, Ethiopia) and offers a one-click estimated retail market rate override.

---

## Features

- **Global Economic Coverage:** 60+ curated countries with bundled 2015–2026 fallback datasets plus live keyless exchange rates via [Frankfurter v2](https://frankfurter.dev/) (165+ currencies back to 1994) and national inflation via the [World Bank Open Data API](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG) & IMF WEO.
- **9 Product Categories:** Laptops, Smartphones & Tablets, Cameras & Audio, Gaming & PC Parts, Home Appliances, Vehicles & Motorcycles, Watches/Bikes/Instruments, Furniture & Home Decor, and Custom items—each with calibrated import-sensitivity defaults and category-specific chips.
- **Transparent "See & Tune Math" Drawer:** Inspect every sub-model side-by-side, see live data provenance, and fine-tune FX vs. CPI blend weights, annual depreciation rate, historical/current FX overrides, and customs shifts.
- **Bilingual English (LTR) & Arabic (RTL):** Full interface, waterfall bridge chart, and exports in both languages, paired with an editorial fintech light theme and dark mode toggle.
- **4 Buyer-Ready Exports + Seller Privacy Toggle:**
  - **PNG Price-Justification Card** (4:5 portrait for WhatsApp/Dubizzle/Facebook Marketplace & 16:9 landscape, rendered via native Canvas 2D for crisp Arabic shaping).
  - **Downloadable A4 PDF Valuation Report**.
  - **Shareable Interactive URL (`?v=...`)** that opens directly in **Buyer View** with a locked economic snapshot.
  - **Copyable EN / AR Marketplace Listing Pitch**.
  - **Seller Privacy Toggle:** Switch between *Full Transparency* and *Buyer Summary* (hides the original local nominal purchase price while presenting equivalent replacement value, wear, and fair range).
- **Stateless & Account-Free:** Instant calculator with local browser history (`localStorage`)—no login or database required.

---

## Quick Start

### Prerequisites
- [Bun](https://bun.sh/) (recommended) or Node.js 22+

### Install & Run Locally

```bash
# Install dependencies
bun install

# Run automated unit tests (Vitest)
bun run test

# Start the Express API proxy + Vite dev server
bun run dev:server   # terminal 1 (port 8080)
bun run dev          # terminal 2 (port 5173, proxies /api to 8080)
```

### Production Build & Serve

```bash
# Build production SPA
bun run build

# Serve with Node.js (Express proxy + static SPA)
npm start
```

### Static Build (GitHub Pages)

```bash
VITE_BASE_PATH=/Qima/ VITE_STATIC_MODE=true bun run build
```

When built with `VITE_STATIC_MODE=true`, Qima fetches live exchange rates and CPI directly in the browser via CORS-enabled public endpoints (Frankfurter v2 & World Bank) with instant fallback to the bundled 60-country reference dataset.

---

## Deployment

Pushes to `main` automatically run unit tests, build the static bundle with `VITE_BASE_PATH=/Qima/`, and deploy to **GitHub Pages** via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

---

## Disclaimer

Qima provides transparent economic estimates based on official central-bank FX rates and international inflation indices. Actual resale prices depend on local demand, model popularity, and regional market conditions.
