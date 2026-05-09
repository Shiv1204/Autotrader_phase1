"""
chartink.py - Scrapes Chartink screener and returns normalized stock data.

Flow:
  1. GET the screener page → extract CSRF token + scan_clause
  2. POST /screener/process → parse JSON result
  3. Normalize every row into a clean dict
"""
import re
import time
import logging
from datetime import datetime
from typing import Optional

import requests
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

CHARTINK_BASE   = "https://chartink.com"
PROCESS_URL     = f"{CHARTINK_BASE}/screener/process"
SCANNER_URL     = "https://chartink.com/screener/copy-monthly-rsi-above-50-3672"
SCANNER_NAME    = "Monthly RSI Above 50"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept":          "application/json, text/javascript, */*; q=0.01",
    "Accept-Language": "en-US,en;q=0.9",
    "Referer":         CHARTINK_BASE,
    "Origin":          CHARTINK_BASE,
}


def _session() -> requests.Session:
    s = requests.Session()
    s.headers.update(HEADERS)
    return s


def _csrf(html: str) -> Optional[str]:
    soup = BeautifulSoup(html, "html.parser")
    tag  = soup.find("meta", {"name": "csrf-token"})
    if tag and tag.get("content"):
        return tag["content"]
    m = re.search(r'''["']_token["']\s*:\s*["']([^"']+)["']''', html)
    if m:
        return m.group(1)
    inp = soup.find("input", {"name": "_token"})
    if inp and inp.get("value"):
        return inp["value"]
    return None


def _scan_clause(html: str) -> Optional[str]:
    soup = BeautifulSoup(html, "html.parser")
    for ta in soup.find_all("textarea"):
        txt = ta.get_text(strip=True)
        if txt:
            return txt
    for script in soup.find_all("script"):
        src = script.string or ""
        m = re.search(r'scan_clause\s*[=:]\s*["\'](.+?)["\']', src, re.DOTALL)
        if m:
            return m.group(1)
    # Hard-coded fallback for this specific screener
    return "( {cash} ( monthly rsi( 14 ) > 50 ) )"


def _safe_float(val) -> Optional[float]:
    try:
        return float(val) if val not in (None, "", "-") else None
    except (TypeError, ValueError):
        return None


def _safe_int(val) -> Optional[int]:
    try:
        return int(float(val)) if val not in (None, "", "-") else None
    except (TypeError, ValueError):
        return None


def _normalize(row: dict, idx: int) -> dict:
    """Map raw Chartink fields → clean schema."""
    symbol = (row.get("nsecode") or row.get("Symbol") or "").strip().upper()
    name   = (
        row.get("stock_name")
        or row.get("name")
        or row.get("Name")
        or symbol
    ).strip()

    return {
        "rank":        idx + 1,
        "symbol":      symbol,
        "name":        name,
        "bse_code":    str(row.get("bsecode") or row.get("bse_code") or ""),
        "cmp":         _safe_float(row.get("close") or row.get("ltp") or row.get("CMP")),
        "change_pct":  _safe_float(row.get("per_chg_close") or row.get("chng_pct") or row.get("%Chng")),
        "volume":      _safe_int(row.get("volume") or row.get("Volume")),
        "market_cap":  _safe_float(row.get("market_cap") or row.get("mkt_cap")),
        "week52_high": _safe_float(row.get("52_week_high") or row.get("wkhi52")),
        "week52_low":  _safe_float(row.get("52_week_low")  or row.get("wklo52")),
        "raw":         row,          # pass through all original fields
    }


def fetch_scanner(url: str = SCANNER_URL) -> dict:
    """
    Fetch a Chartink screener and return normalized data.
    Raises RuntimeError on failure.
    """
    session = _session()

    # ── Step 1: GET the page ──────────────────────────────────────
    logger.info(f"Fetching screener page: {url}")
    resp = session.get(url, timeout=30)
    resp.raise_for_status()

    csrf   = _csrf(resp.text)
    clause = _scan_clause(resp.text)

    if not csrf:
        raise RuntimeError("Could not extract CSRF token from Chartink page.")
    if not clause:
        raise RuntimeError("Could not extract scan_clause from Chartink page.")

    logger.debug(f"CSRF: {csrf[:10]}... | clause: {clause[:60]}...")

    # ── Step 2: POST to process endpoint ─────────────────────────
    session.headers.update({
        "X-CSRF-TOKEN":      csrf,
        "X-Requested-With":  "XMLHttpRequest",
        "Content-Type":      "application/x-www-form-urlencoded; charset=UTF-8",
    })

    logger.info("Posting to /screener/process ...")
    proc = session.post(PROCESS_URL, data={"scan_clause": clause}, timeout=30)
    proc.raise_for_status()

    payload = proc.json()
    raw_rows = payload.get("data", [])

    # ── Step 3: Normalize ─────────────────────────────────────────
    stocks = [_normalize(row, i) for i, row in enumerate(raw_rows)]

    # Discover any extra columns that Chartink returned beyond our known set
    known_keys = {"nsecode", "bsecode", "close", "per_chg_close", "volume",
                  "market_cap", "stock_name", "name", "52_week_high", "52_week_low",
                  "sr.", "sr", "ltp", "chng_pct"}
    extra_cols: list[str] = []
    if raw_rows:
        extra_cols = [k for k in raw_rows[0].keys() if k not in known_keys]

    return {
        "scanner": {
            "name": SCANNER_NAME,
            "url":  url,
            "slug": url.rstrip("/").split("/")[-1],
        },
        "count":      len(stocks),
        "fetched_at": datetime.utcnow().isoformat() + "Z",
        "extra_columns": extra_cols,
        "stocks":     stocks,
    }
