export interface Stock {
  rank:        number;
  symbol:      string;
  name:        string;
  bse_code:    string;
  cmp:         number | null;
  change_pct:  number | null;
  volume:      number | null;
  market_cap:  number | null;
  week52_high: number | null;
  week52_low:  number | null;
  raw:         Record<string, unknown>;
}

export interface ScannerMeta {
  name: string;
  url:  string;
  slug: string;
}

export interface ScannerResponse {
  scanner:         ScannerMeta;
  count:           number;
  fetched_at:      string;
  extra_columns:   string[];
  stocks:          Stock[];
}

export type SortKey = keyof Pick<
  Stock,
  "rank" | "symbol" | "name" | "cmp" | "change_pct" | "volume" | "market_cap"
>;

export type SortDir = "asc" | "desc";
