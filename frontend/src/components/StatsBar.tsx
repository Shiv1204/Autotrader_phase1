"use client";

import { ScannerResponse } from "@/types";
import clsx from "clsx";

interface Props {
  data:    ScannerResponse | null;
  loading: boolean;
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-1 px-5 py-3 border-r border-terminal-border last:border-0">
      <span className="text-[10px] uppercase tracking-widest font-display text-terminal-subtle">{label}</span>
      <span className={clsx(
        "font-mono text-lg font-500 leading-none",
        accent ? "text-terminal-accent" : "text-terminal-text"
      )}>
        {value}
      </span>
    </div>
  );
}

export default function StatsBar({ data, loading }: Props) {
  if (loading || !data) {
    return (
      <div className="flex bg-terminal-surface border border-terminal-border rounded-xl overflow-hidden">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex flex-col gap-2 px-5 py-3 border-r border-terminal-border last:border-0">
            <div className="skeleton h-2.5 w-16 rounded" />
            <div className="skeleton h-5 w-10 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const { count, fetched_at, scanner } = data;

  const up   = data.stocks.filter(s => (s.change_pct ?? 0) > 0).length;
  const down = data.stocks.filter(s => (s.change_pct ?? 0) < 0).length;

  const time = new Date(fetched_at).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
  });

  return (
    <div className="flex flex-wrap bg-terminal-surface border border-terminal-border rounded-xl overflow-hidden animate-fade-in">
      <StatCard label="Stocks"    value={String(count)} accent />
      <StatCard label="Advancing" value={String(up)}   />
      <StatCard label="Declining" value={String(down)} />
      <StatCard label="Updated"   value={time}         />
      <div className="flex flex-col gap-1 px-5 py-3 ml-auto">
        <span className="text-[10px] uppercase tracking-widest font-display text-terminal-subtle">Scanner</span>
        <a
          href={scanner.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-xs text-terminal-accent hover:underline leading-none mt-1 truncate max-w-[220px]"
        >
          {scanner.name}
        </a>
      </div>
    </div>
  );
}
