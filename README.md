# Chartink Scanner — Phase 1

Live Chartink screener data in your own UI.

**Scanner:** Monthly RSI Above 50  
**URL:** https://chartink.com/screener/copy-monthly-rsi-above-50-3672

---

## Stack

| Layer    | Tech                       |
|----------|----------------------------|
| Backend  | Python · FastAPI · requests + BeautifulSoup |
| Frontend | Next.js 14 · TypeScript · Tailwind CSS |

---

## Quick start

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Verify: http://localhost:8000/health → `{"status":"ok"}`  
API docs: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

### 3. Use it

1. Open the UI at http://localhost:3000
2. Click **Get Scanner Data**
3. The backend scrapes Chartink and returns the full result set
4. Data displays in the table — sort by any column, search by symbol/name

---

## API

```
GET /api/scanner
```

Returns normalized scanner data matching Chartink's output:

```json
{
  "scanner": {
    "name": "Monthly RSI Above 50",
    "url":  "https://chartink.com/screener/copy-monthly-rsi-above-50-3672",
    "slug": "copy-monthly-rsi-above-50-3672"
  },
  "count": 47,
  "fetched_at": "2026-05-09T09:20:00Z",
  "extra_columns": [],
  "stocks": [
    {
      "rank":        1,
      "symbol":      "RELIANCE",
      "name":        "Reliance Industries Ltd.",
      "bse_code":    "500325",
      "cmp":         2950.75,
      "change_pct":  1.25,
      "volume":      7654321,
      "market_cap":  null,
      "week52_high": null,
      "week52_low":  null,
      "raw":         { ...original Chartink fields... }
    }
  ]
}
```

---

## Notes

- The scraper extracts the CSRF token and `scan_clause` dynamically from the page — no hardcoded values
- A hardcoded fallback clause `( {cash} ( monthly rsi( 14 ) > 50 ) )` is used if extraction fails
- All original Chartink fields are passed through in `raw` — nothing is lost
- Extra columns (beyond the default set) are auto-detected and shown as additional table columns
- NSE market hours: 9:15 AM – 3:30 PM IST · data is live only during market hours
