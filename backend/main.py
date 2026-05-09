"""
main.py - FastAPI backend for Chartink Phase 1 scanner integration.

Endpoints:
  GET /api/scanner         - fetch live data from Chartink screener
  GET /api/scanner/config  - return scanner metadata (no scraping)
  GET /health              - health check
"""
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from chartink import fetch_scanner, SCANNER_URL, SCANNER_NAME

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Chartink Scanner API",
    description="Phase 1 — fetch and serve Chartink screener data",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/scanner/config")
def scanner_config():
    """Return scanner metadata without hitting Chartink."""
    return {
        "name": SCANNER_NAME,
        "url":  SCANNER_URL,
        "slug": SCANNER_URL.rstrip("/").split("/")[-1],
    }


@app.get("/api/scanner")
def get_scanner_data():
    """
    Scrape the Chartink screener and return normalized stock data.
    This is the main endpoint consumed by the React frontend.
    """
    try:
        data = fetch_scanner(SCANNER_URL)
        logger.info(f"Returned {data['count']} stocks from {SCANNER_NAME}")
        return data
    except Exception as e:
        logger.error(f"Scanner fetch failed: {e}")
        raise HTTPException(
            status_code=502,
            detail=f"Failed to fetch scanner data: {str(e)}",
        )
