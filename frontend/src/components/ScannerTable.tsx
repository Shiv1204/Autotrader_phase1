"use client";

import { useState, useMemo } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink, TrendingUp, TrendingDown } from "lucide-react";
import { Stock, SortKey, SortDir } from "@/types";
import clsx from "clsx";

// ── Formatters ────────────────────────────────────────────────────

function fmtPrice(v: number | null): string {
  if (v == null) return "—";
  return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtPct(v: number | null): string {
  if (v == null) return "—";
  return (v >= 0 ? "+" : "") + v.toFixed(2) + "%";
}

function fmtVol(v: number | null): string {
  if (v == null) return "—";
  if (v >= 1_00_00_000) return (v / 1_00_00_000).toFixed(2) + " Cr";
  if (v >= 1_00_000)    return (v / 1_00_000).toFixed(2)    + " L";
  if (v >= 1_000)       return (v / 1_000).toFixed(1)       + " K";
  return v.toString();
}

function fmtMCap(v: number | null): string {
  if (v == null) return "—";
  if (v >= 1_00_000) return "₹" + (v / 1_00_000).toFixed(2) + " L Cr";
  if (v >= 1_000)    return "₹" + (v / 1_000).toFixed(2)    + " K Cr";
  return "₹" + v.toFixed(2) + " Cr";
}

// ── Column definitions ────────────────────────────────────────────

interface ColDef {
  key:     SortKey | "name_col";
  label:   string;
  sortKey: SortKey | null;
  align:   "left" | "right" | "center";
  width:   string;
}

const COLUMNS: ColDef[] = [
  { key: "rank",       label: "#",          sortKey: "rank",       align: "center", width: "w-12"  },
  { key: "name_col",   label: "Company",    sortKey: "symbol",     align: "left",   width: "w-64"  },
  { key: "cmp",        label: "CMP (₹)",    sortKey: "cmp",        align: "right",  width: "w-32"  },
  { key: "change_pct", label: "Change %",   sortKey: "change_pct", align: "right",  width: "w-28"  },
  { key: "volume",     label: "Volume",     sortKey: "volume",     align: "right",  width: "w-28"  },
  { key: "market_cap", label: "Mkt Cap",    sortKey: "market_cap", align: "right",  width: "w-32"  },
];

// ── Sort icon ─────────────────────────────────────────────────────

function SortIcon({ col, sortKey, sortDir }: {
  col: SortKey | null;
  sortKey: SortKey | null;
  sortDir: SortDir;
}) {
  if (!col) return null;
  if (col !== sortKey) return <ArrowUpDown size={12} className="text-terminal-subtle ml-1 inline opacity-40" />;
  return sortDir === "asc"
    ? <ArrowUp   size={12} className="text-terminal-accent ml-1 inline" />
    : <ArrowDown size={12} className="text-terminal-accent ml-1 inline" />;
}

// ── Loading skeleton ──────────────────────────────────────────────

function SkeletonRow({ i }: { i: number }) {
  return (
    <tr key={i} className="border-b border-terminal-border">
      {COLUMNS.map((c) => (
        <td key={c.key} className={clsx("px-4 py-3", c.align === "right" ? "text-right" : "")}>
          <div className={clsx("skeleton h-4 rounded", c.key === "name_col" ? "w-40" : "w-20", c.align === "right" ? "ml-auto" : "")} />
        </td>
      ))}
    </tr>
  );
}

// ── Main component ────────────────────────────────────────────────

interface Props {
  stocks:   Stock[];
  loading:  boolean;
  extraCols: string[];
}

export default function ScannerTable({ stocks, loading, extraCols }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [query,   setQuery]   = useState("");

  const handleSort = (key: SortKey | null) => {
    if (!key) return;
    if (key === sortKey) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return stocks.filter(s =>
      s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }, [stocks, query]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const dir = sortDir === "asc" ? 1 : -1;
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [filtered, sortKey, sortDir]);

  // Extra columns beyond defaults (from Chartink raw data)
  const visibleExtra = extraCols.filter(k =>
    !["sr.", "sr", "nsecode", "bsecode", "close", "per_chg_close",
      "volume", "market_cap", "stock_name", "name"].includes(k)
  );

  return (
    <div className="flex flex-col gap-4">

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search symbol or company name…"
          className={clsx(
            "w-full bg-terminal-surface border border-terminal-border rounded-lg",
            "px-4 py-2.5 pl-10 font-mono text-sm text-terminal-text",
            "placeholder:text-terminal-subtle focus:outline-none",
            "focus:border-terminal-accent focus:ring-1 focus:ring-terminal-accent/30",
            "transition-all duration-200"
          )}
        />
        <svg className="absolute left-3 top-3 text-terminal-subtle" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-3 text-terminal-subtle hover:text-terminal-text"
          >✕</button>
        )}
      </div>

      {/* Result count */}
      {!loading && query && (
        <p className="text-xs text-terminal-subtle font-mono">
          {sorted.length} of {stocks.length} results for &ldquo;{query}&rdquo;
        </p>
      )}

      {/* Table wrapper */}
      <div className="rounded-xl border border-terminal-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">

            {/* Head */}
            <thead>
              <tr className="bg-terminal-muted border-b border-terminal-border">
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.sortKey)}
                    className={clsx(
                      "px-4 py-3 font-display font-500 text-xs tracking-widest uppercase",
                      "text-terminal-subtle select-none",
                      col.sortKey ? "cursor-pointer hover:text-terminal-text transition-colors" : "",
                      col.align === "right"  ? "text-right"  : "",
                      col.align === "center" ? "text-center" : "text-left",
                      col.width,
                    )}
                  >
                    {col.label}
                    <SortIcon col={col.sortKey} sortKey={sortKey} sortDir={sortDir} />
                  </th>
                ))}
                {/* Extra columns from Chartink */}
                {visibleExtra.map(k => (
                  <th key={k} className="px-4 py-3 font-display text-xs tracking-widest uppercase text-terminal-subtle text-right whitespace-nowrap">
                    {k.replace(/_/g, " ")}
                  </th>
                ))}
              </tr>
            </thead>

            {/* Body */}
            <tbody>
              {loading
                ? Array.from({ length: 12 }).map((_, i) => <SkeletonRow key={i} i={i} />)
                : sorted.length === 0
                  ? (
                    <tr>
                      <td colSpan={COLUMNS.length + visibleExtra.length} className="px-4 py-16 text-center text-terminal-subtle font-mono text-sm">
                        No stocks found
                      </td>
                    </tr>
                  )
                  : sorted.map((stock, idx) => {
                    const up   = (stock.change_pct ?? 0) > 0;
                    const down = (stock.change_pct ?? 0) < 0;
                    const flat = !up && !down;

                    return (
                      <tr
                        key={stock.symbol}
                        className={clsx(
                          "border-b border-terminal-border row-enter",
                          "hover:bg-terminal-highlight transition-colors duration-150",
                          "group"
                        )}
                        style={{ animationDelay: `${Math.min(idx * 20, 400)}ms` }}
                      >
                        {/* Rank */}
                        <td className="px-4 py-3 text-center font-mono text-xs text-terminal-subtle">
                          {stock.rank}
                        </td>

                        {/* Company */}
                        <td className="px-4 py-3">
                          <div className="flex flex-col gap-0.5">
                            <a
                              href={`https://www.nseindia.com/get-quotes/equity?symbol=${stock.symbol}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono font-500 text-terminal-text text-sm hover:text-terminal-accent transition-colors flex items-center gap-1 group/link"
                            >
                              {stock.symbol}
                              <ExternalLink size={11} className="opacity-0 group-hover/link:opacity-60 transition-opacity" />
                            </a>
                            <span className="text-xs text-terminal-subtle truncate max-w-[200px]" title={stock.name}>
                              {stock.name !== stock.symbol ? stock.name : ""}
                            </span>
                          </div>
                        </td>

                        {/* CMP */}
                        <td className="px-4 py-3 text-right font-mono font-500 text-terminal-text">
                          {fmtPrice(stock.cmp)}
                        </td>

                        {/* Change % */}
                        <td className="px-4 py-3 text-right">
                          <span className={clsx(
                            "inline-flex items-center gap-1 font-mono text-xs font-500 px-2 py-0.5 rounded-md",
                            up   ? "bg-terminal-upLo   text-terminal-up"   : "",
                            down ? "bg-terminal-downLo text-terminal-down" : "",
                            flat ? "text-terminal-subtle"                  : "",
                          )}>
                            {up   && <TrendingUp  size={11} />}
                            {down && <TrendingDown size={11} />}
                            {fmtPct(stock.change_pct)}
                          </span>
                        </td>

                        {/* Volume */}
                        <td className="px-4 py-3 text-right font-mono text-sm text-terminal-subtle">
                          {fmtVol(stock.volume)}
                        </td>

                        {/* Market cap */}
                        <td className="px-4 py-3 text-right font-mono text-sm text-terminal-subtle">
                          {fmtMCap(stock.market_cap)}
                        </td>

                        {/* Extra columns */}
                        {visibleExtra.map(k => (
                          <td key={k} className="px-4 py-3 text-right font-mono text-xs text-terminal-subtle">
                            {stock.raw[k] != null ? String(stock.raw[k]) : "—"}
                          </td>
                        ))}
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && sorted.length > 0 && (
          <div className="px-4 py-2.5 border-t border-terminal-border bg-terminal-surface flex justify-between items-center">
            <span className="text-xs text-terminal-subtle font-mono">
              {sorted.length} stocks · data from Chartink
            </span>
            <a
              href="https://chartink.com/screener/copy-monthly-rsi-above-50-3672"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-terminal-accent hover:underline flex items-center gap-1"
            >
              View on Chartink <ExternalLink size={10} />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
