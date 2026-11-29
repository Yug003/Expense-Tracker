# LedgerFlow — Personal Finance & Expense Tracker

A clean, offline-first personal finance dashboard built with React. Track income and expenses, set monthly budgets, and explore spending trends — all in the browser, with **no backend, no sign-up, and no data leaving your device**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-2-FF6384)
![License](https://img.shields.io/badge/license-not_set-lightgrey)

> **Live demo:** _add your deployment link here (Vercel / Netlify / GitHub Pages)_

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Data & Privacy](#data--privacy)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Features

### 📊 Dashboard
- Four live summary cards: **Total Balance, Income, Expenses, and Savings**, each with month-over-month percentage change.
- **6-month cash-flow area chart** comparing income vs. expenses.
- **Expense breakdown** by category with color-coded shares.
- **Recent transactions** and a **budget overview** with progress bars.
- Month switcher in the header to navigate historical periods.

### 💸 Transactions
- Add, edit, and delete income or expense entries.
- Fields: title, amount, type, category, date, payment method, and notes.
- **Search** by title, notes, or category.
- Filter by **type, category, and date range**.
- Sort by date or amount (ascending/descending).
- Paginated table on desktop, card layout on mobile.
- **One-click CSV export** of the currently filtered results.

### 🎯 Budgets
- Set **category-level** monthly limits or a single **overall** monthly cap.
- Live utilization tracking computed from real transactions.
- Status thresholds: **On Track → Warning (≥70%) → Critical (>90%) → Exceeded (>100%)**.
- Toast alerts when a new expense pushes a category past 90% or 100%.
- Edit or delete budgets without touching transaction history.
- Duplicate category/month budgets are automatically merged.

### 📈 Analytics
- Daily (14 days), weekly (8 weeks), and monthly (6 months) spending trends.
- Category distribution donut chart with **month-over-month deltas**.
- **Automated financial insights**, including:
  - Highest spending category
  - Biggest category swing vs. last month
  - Savings trend
  - Budget utilization warnings
- Export the selected month or the full history as CSV.

### ⚙️ Settings & Data
- Editable profile (name, email, avatar accent color).
- Display currency: **INR, USD, EUR, GBP** with locale-aware formatting (display-only — amounts are not converted).
- Four date formats and **light/dark theme**.
- **Full JSON backup & restore** (transactions, budgets, profile, preferences).
- Restore the built-in 6-month demo dataset.
- Clear all transactions with a confirmation dialog.

### ✨ UX & Accessibility
- Responsive layout: collapsible desktop sidebar, mobile drawer, and bottom navigation.
- Dark mode persisted across sessions.
- Accessible dialogs (Escape to close, focus rings, ARIA labels), keyboard-friendly controls.
- Toast notifications for every mutation and error.
- Empty states for transactions, budgets, and analytics.
- Locale-aware currency formatting via `Intl.NumberFormat`.

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| UI library | **React 19** | Component-based UI |
| Build tool | **Vite 6** | Dev server and production bundling |
| Styling | **Tailwind CSS 4** (`@tailwindcss/vite`) | Utility-first styling, dark mode |
| Routing | **React Router 7** | Client-side routes and nested layout |
| Charts | **Recharts 2** | Area, bar, and pie/donut charts |
| Icons | **Lucide React** | Consistent SVG icon set |
| Dates | **date-fns 4** | Parsing, formatting, and range math |
| Notifications | **react-hot-toast** | Success/error/budget alerts |
| State | **React Context + hooks** | Global app state without a store library |
| Persistence | **Browser `localStorage`** | Zero-backend data storage |
| Fonts | **Inter** (Google Fonts) | Typography |

No backend, database, authentication, or API keys are required.

---

## Getting Started

### Prerequisites
- **Node.js 20+** (Node 18 also works, but 20+ is recommended)
- npm (bundled with Node)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/ledgerflow.git
cd ledgerflow

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`).

On first launch the app seeds itself with a **6-month demo dataset** so every chart and budget has something to show. You can clear it anytime from **Settings → Clear All Data**.

### Production build

```bash
npm run build     # outputs static files to dist/
npm run preview   # serve the production build locally
```

Deploy the `dist/` folder to any static host — Vercel, Netlify, GitHub Pages, Cloudflare Pages, etc. Since routing is client-side, configure your host to rewrite unknown paths to `index.html`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint _(config not included yet — see [Roadmap](#roadmap))_ |

---

## Project Structure

```text
expense-tracker/
├── index.html                  # HTML entry point + font preloads
├── vite.config.js              # React + Tailwind plugins
├── package.json
└── src/
    ├── main.jsx                # React root
    ├── App.jsx                 # Provider, router, and routes
    ├── index.css               # Tailwind import, theme, scrollbar styles
    ├── context/
    │   └── ExpenseContext.jsx  # Global state, CRUD, persistence, budget alerts
    ├── hooks/
    │   └── useExpenses.js      # Context consumer hook
    ├── pages/
    │   ├── Dashboard.jsx
    │   ├── Transactions.jsx
    │   ├── Budgets.jsx
    │   ├── Analytics.jsx
    │   └── Settings.jsx
    ├── components/
    │   ├── layout/             # Sidebar, Header, MainLayout
    │   ├── dashboard/          # Summary cards, charts, recent list, budget overview
    │   ├── transactions/       # Table, form, modal, filters, rows/cards
    │   ├── budgets/            # Budget cards and form
    │   ├── analytics/          # Trends, category analysis, insights
    │   └── common/             # Button, Card, Input, Select, Modal, Toast, etc.
    └── utils/
        ├── constants.js        # Categories, payment methods, colors, defaults
        ├── calculations.js     # Totals, trends, budget metrics, insights
        ├── formatters.js       # Currency, date, percentage formatting
        ├── storage.js          # localStorage helpers and ID generation
        ├── exportCSV.js        # CSV and JSON download helpers
        └── demoData.js         # Seeded 6-month demo dataset
```

---

## How It Works

- **Single source of truth.** `ExpenseContext` holds `transactions`, `budgets`, `profile`, `preferences`, and the selected month. It exposes CRUD actions that every page consumes through `useExpenses()`.
- **Automatic persistence.** Each state slice is written to `localStorage` in a `useEffect`, and read back (with safe fallbacks) on startup.
- **Pure calculation layer.** `utils/calculations.js` contains all derived metrics — period totals, cumulative balance, category breakdowns, budget utilization, spending trends, and insight generation. This keeps components focused on rendering.
- **Budget alerts at write time.** When an expense is added, the matching month/category budget is recalculated and a toast fires at the 90% and 100% thresholds.
- **Route-level layout.** `MainLayout` renders the persistent shell and shares the transaction modal openers via `Outlet` context, so any page can trigger "Add Transaction" without prop drilling.

---

## Data & Privacy

- All records are stored **only in your browser's `localStorage`** under keys prefixed with `expense_tracker_`.
- Nothing is sent to a server; there is no analytics, tracking, or authentication.
- Data is tied to one browser and one device. Clearing site data removes it permanently.
- Use **Settings → Export JSON** for backups and **Import JSON** to restore or move data to another browser.

---

## Roadmap

Ideas for future iterations:

- [ ] Add ESLint flat config and fix the `npm run lint` script
- [ ] Add unit tests for the calculation utilities (Vitest)
- [ ] Split the bundle with route-level `lazy()` / `manualChunks` to reduce the ~858 kB build
- [ ] Recurring transactions and subscription tracking
- [ ] Multi-currency transactions with conversion rates
- [ ] Optional cloud sync (Supabase / Firebase) behind a feature flag
- [ ] PWA support with offline install and service worker
- [ ] Import CSV in addition to JSON

---

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push the branch: `git push origin feature/my-feature`
5. Open a pull request

Please keep code consistent with the existing structure: derived logic in `src/utils`, UI primitives in `src/components/common`, and page composition in `src/pages`.

---

## License

No license file has been added to this project yet. If you intend to make it open source, add a `LICENSE` file (MIT is a common choice) before publishing.

---

<!--
## Screenshots

Drop images in a `docs/` folder and reference them here, e.g.:

| Dashboard | Analytics |
| --- | --- |
| ![Dashboard](docs/dashboard.png) | ![Analytics](docs/analytics.png) |

| Transactions | Budgets |
| --- | --- |
| ![Transactions](docs/transactions.png) | ![Budgets](docs/budgets.png) |
-->
