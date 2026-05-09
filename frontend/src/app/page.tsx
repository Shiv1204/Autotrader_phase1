"use client";

import { useState, useCallback } from "react";
import { RefreshCw, Wifi, WifiOff, AlertCircle } from "lucide-react";
import clsx from "clsx";
import ScannerTable from "@/components/ScannerTable";
import StatsBar     from "@/components/StatsBar";
import { ScannerResponse } from "@/types";
import { fetchScannerData } from "@/lib/api";

export default function Home() {
  const [data,    setData]    = useState<ScannerResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [fetched, setFetched] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchScannerData();
      setData(result);
      setFetched(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col">

      {/* ── Top bar ────────────────────────────────────────────── */}
      <header className="border-b border-terminal-border bg-terminal-surface/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-md bg-terminal-accent flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#070d1a" strokeWidth="2.5">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                <polyline points="16 7 22 7 22 13"/>
              </svg>
            </div>
            <div>
              <div className="font-display font-700 text-terminal-text text-sm tracking-wide leading-none">
                AutoSwingTrader
              </div>
              <div className="text-[10px] text-terminal-subtle font-mono mt-0.5 leading-none">
                Phase 1 · Chartink Integration
              </div>
            </div>
          </div>

          {/* Scanner label */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md border border-terminal-border bg-terminal-bg/60">
            <div className={clsx(
              "w-1.5 h-1.5 rounded-full",
              data ? "bg-terminal-accent animate-pulse-dot" : "bg-terminal-subtle"
            )} />
            <span className="font-mono text-xs text-terminal-subtle">
              Monthly RSI &gt; 50
            </span>
          </div>

          {/* Fetch button */}
          <button
            onClick={load}
            disabled={loading}
            className={clsx(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono font-500",
              "border transition-all duration-200",
              loading
                ? "border-terminal-border text-terminal-subtle cursor-not-allowed"
                : "border-terminal-accent text-terminal-accent hover:bg-terminal-accent hover:text-terminal-bg"
            )}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            {loading ? "Fetching…" : fetched ? "Refresh" : "Get Scanner Data"}
          </button>
        </div>
      </header>

      {/* ── Main content ────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-8 flex flex-col gap-6">

        {/* Hero — shown before first fetch */}
        {!fetched && !loading && (
          <div className="flex-1 flex flex-col items-center justify-center gap-8 py-20">
            <div className="text-center">
              <h1 className="font-display text-4xl font-800 text-terminal-text tracking-tight mb-3">
                Chartink Scanner
              </h1>
              <p className="text-terminal-subtle font-body text-lg max-w-md mx-auto">
                Fetch live screener results from Chartink directly into your UI.
                Currently configured for{" "}
                <a
                  href="https://chartink.com/screener/copy-monthly-rsi-above-50-3672"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-terminal-accent hover:underline"
                >
                  Monthly RSI &gt; 50
                </a>.
              </p>
            </div>

            {/* Scanner info card */}
            <div className="w-full max-w-md bg-terminal-surface border border-terminal-border rounded-xl p-5 text-sm font-mono space-y-2">
              <div className="flex justify-between text-terminal-subtle">
                <span>Scanner</span>
                <span className="text-terminal-text">Monthly RSI Above 50</span>
              </div>
              <div className="flex justify-between text-terminal-subtle">
                <span>Condition</span>
                <span className="text-terminal-accent">monthly rsi(14) &gt; 50</span>
              </div>
              <div className="flex justify-between text-terminal-subtle">
                <span>Exchange</span>
                <span className="text-terminal-text">NSE Cash</span>
              </div>
              <div className="flex justify-between text-terminal-subtle">
                <span>Backend</span>
                <span className="text-terminal-text">FastAPI + Python</span>
              </div>
            </div>

            <button
              onClick={load}
              className={clsx(
                "flex items-center gap-3 px-8 py-3.5 rounded-xl text-base font-mono font-500",
                "bg-terminal-accent text-terminal-bg",
                "hover:bg-terminal-accent/90 transition-all duration-200",
                "shadow-lg shadow-terminal-accent/20"
              )}
            >
              <Wifi size={18} />
              Get Scanner Data
            </button>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="flex items-start gap-3 px-5 py-4 rounded-xl border border-red-800/60 bg-red-900/10 text-sm animate-fade-in">
            <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-mono text-red-300 font-500">Fetch failed</p>
              <p className="text-red-400/80 mt-1">{error}</p>
              <p className="text-terminal-subtle text-xs mt-2">
                Make sure the Python backend is running on{" "}
                <code className="text-terminal-accent">localhost:8000</code>
              </p>
            </div>
          </div>
        )}

        {/* Stats bar */}
        {(loading || data) && (
          <StatsBar data={data} loading={loading} />
        )}

        {/* Loading state — first fetch */}
        {loading && !data && (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-2 border-terminal-border" />
              <div className="absolute inset-0 rounded-full border-2 border-terminal-accent border-t-transparent animate-spin" />
            </div>
            <div className="text-center">
              <p className="font-mono text-terminal-text">Fetching from Chartink…</p>
              <p className="text-xs text-terminal-subtle mt-1">Scraping screener · extracting CSRF · parsing results</p>
            </div>
          </div>
        )}

        {/* Table */}
        {data && (
          <div className="animate-fade-in">
            <ScannerTable
              stocks={data.stocks}
              loading={loading}
              extraCols={data.extra_columns}
            />
          </div>
        )}
      </main>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="border-t border-terminal-border px-6 py-3 flex justify-between items-center">
        <span className="text-xs text-terminal-subtle font-mono">
          AutoSwingTrader · Phase 1 · Chartink Integration
        </span>
        <span className="text-xs text-terminal-subtle font-mono flex items-center gap-1.5">
          {data ? (
            <><Wifi size={11} className="text-terminal-accent" /> Live</>
          ) : (
            <><WifiOff size={11} /> Not connected</>
          )}
        </span>
      </footer>
    </div>
  );
}
