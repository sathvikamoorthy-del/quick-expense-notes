# Quick Expense Notes

A fast, AI-powered personal expense tracker that converts both shorthand codes and plain-English sentences into structured expense entries.

🌐 **Live Demo:** [https://web.app](https://web.app) *(No login required — automatically creates an isolated guest sandbox session)*

---

## ✨ Key Features

- **Dual Entry Modes:**
  - **Shorthand Code Parsing:** Instantly expand compact codes like `SWG 390 yd` or `UBR 1.5k 12/11 airport` without network latency.
  - **AI Natural Language Parsing:** Powered by **Google Gemini (`gemini-2.5-flash`)** to parse plain sentences like *"coffee 120 at starbucks yesterday"* into merchant, category, amount, date, and notes.
- **Isolated Live Guest Demo:** Opening the live URL automatically provisions a temporary sandbox account (`guest-xxxxxx@demo.local`) so reviewers and trainers can test all features without credentials or affecting primary user data.
- **Monthly Category Summary:** Automatically groups expenses by category (`Food`, `Travel`, `Rent`, `Utilities`, `Shopping`, `Health`, `Entertainment`, `Other`) with category totals and a grand total.
- **Saved Entries Management:** View, filter, edit, and delete recorded expenses.

---

## 📝 Shorthand Syntax Guide

Format: `<code> <amount> [date] [note]` (separate multiple entries with a new line or `;`)

| Merchant Code | Merchant | Category | | Category Code | Category |
|---|---|---|---|---|---|
| `SWG` | Swiggy | Food | | `F` | Food |
| `ZMT` | Zomato | Food | | `T` | Travel |
| `UBR` | Uber | Travel | | `R` | Rent |
| `OLA` | Ola | Travel | | `U` | Utilities |
| `AMZ` | Amazon | Shopping | | `S` | Shopping |
| `NFX` | Netflix | Entertainment | | `H` | Health |
| `APL` | Apollo Pharmacy | Health | | `E` | Entertainment |
| `BSN` | BSNL | Utilities | | `O` | Other |

**Date Shortcuts:** `td` (Today), `yd` (Yesterday), or `dd/mm` (e.g., `12/11`).  
**Amount Shortcuts:** Supports decimals (`799.50`) and `k` suffix (`1.5k` = `1500.00`).

---

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript, Vite, Chakra UI, React Router, `openapi-fetch` (Hosted on **Firebase Hosting**)
- **Backend:** Python 3.14, FastAPI, SQLAlchemy (Async), SQLite, JWT Auth (Hosted on **Render**)
- **AI Integration:** Google Gemini API (`gemini-2.5-flash`)

---

## 🚀 Local Setup

### 1. Backend (`apps/api`)
```bash
cd apps/api
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```
Create `apps/api/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your-32-character-minimum-secret-key
DEMO_MODE=true
```
Start the API server:
```bash
python -m uvicorn app.http.server:app --reload --port 8000
```

### 2. Frontend (`apps/web`)
```bash
cd apps/web
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.
