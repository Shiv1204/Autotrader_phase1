import { ScannerResponse } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001";

export async function fetchScannerData(): Promise<ScannerResponse> {
  const res = await fetch(`${API}/api/scanner`, { cache: "no-store" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `HTTP ${res.status}`);
  }
  return res.json();
}
