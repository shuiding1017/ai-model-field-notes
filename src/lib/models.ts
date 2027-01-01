import dataset from "@/data/notable.json";

export type Sector = "industry" | "academia" | "mixed" | "other" | "unknown";
export type Access = "open" | "limited" | "hosted" | "unreleased" | "unknown";
export type Weights = "yes" | "no" | "unknown";
export type CodeAccess = "open" | "limited" | "unreleased" | "unknown";

export type ModelRow = {
  name: string;
  org: string;
  year: number;
  domains: string[];
  country: string;
  nCountries: number;
  sector: Sector;
  access: Access;
  weights: Weights;
  code: CodeAccess;
  flop: number | null;
  params: number | null;
  frontier: boolean;
};

export const META = dataset.meta;
export const ROWS = dataset.rows as ModelRow[];

export const YEAR_CUTS = [
  { id: "2018", label: "2018–now", min: 2018 },
  { id: "2012", label: "2012–now", min: 2012 },
  { id: "all", label: "All years", min: 1950 },
] as const;

export type YearCut = (typeof YEAR_CUTS)[number]["id"];

export const DOMAIN_OPTIONS = [
  "All",
  "Language",
  "Vision",
  "Multimodal",
  "Image generation",
  "Speech",
  "Biology",
  "Games",
  "Robotics",
  "Other",
] as const;

export type DomainOption = (typeof DOMAIN_OPTIONS)[number];

const MAIN_DOMAINS = new Set<string>([
  "Language",
  "Vision",
  "Multimodal",
  "Image generation",
  "Speech",
  "Biology",
  "Games",
  "Robotics",
]);

export const SECTOR_OPTIONS = [
  { id: "all", label: "Any sector" },
  { id: "industry", label: "Industry" },
  { id: "academia", label: "Academia" },
  { id: "mixed", label: "Industry and academia" },
  { id: "other", label: "Other or unlisted" },
] as const;

export type SectorOption = (typeof SECTOR_OPTIONS)[number]["id"];

const SHORT_COUNTRY: Record<string, string> = {
  "United States of America": "United States",
};

export function shortCountry(name: string): string {
  return SHORT_COUNTRY[name] ?? name;
}

export function leadOrg(org: string): string {
  const parts = org
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return "Not listed";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} +${parts.length - 1}`;
}

export function accessLabel(access: Access): string {
  switch (access) {
    case "open":
      return "Open weights";
    case "limited":
      return "Open, limited";
    case "hosted":
      return "API or hosted";
    case "unreleased":
      return "Unreleased";
    default:
      return "Not recorded";
  }
}

export function filterRows(
  rows: ModelRow[],
  yearCut: YearCut,
  domain: DomainOption,
  sector: SectorOption,
): ModelRow[] {
  const min = YEAR_CUTS.find((cut) => cut.id === yearCut)?.min ?? 1950;
  return rows.filter((row) => {
    if (row.year < min) return false;
    if (sector !== "all") {
      if (sector === "other") {
        if (row.sector !== "other" && row.sector !== "unknown") return false;
      } else if (row.sector !== sector) {
        return false;
      }
    }
    if (domain === "All") return true;
    if (domain === "Other") return !row.domains.some((item) => MAIN_DOMAINS.has(item));
    return row.domains.includes(domain);
  });
}

export type YearBucket = {
  label: string;
  count: number;
  open: number;
  limited: number;
  hosted: number;
  unreleased: number;
  unknown: number;
};

export function yearBuckets(rows: ModelRow[]): YearBucket[] {
  const early = rows.filter((row) => row.year < 2012);
  const rest = rows.filter((row) => row.year >= 2012);
  const buckets: YearBucket[] = [];

  const tally = (group: ModelRow[], label: string): YearBucket => ({
    label,
    count: group.length,
    open: group.filter((row) => row.access === "open").length,
    limited: group.filter((row) => row.access === "limited").length,
    hosted: group.filter((row) => row.access === "hosted").length,
    unreleased: group.filter((row) => row.access === "unreleased").length,
    unknown: group.filter((row) => row.access === "unknown").length,
  });

  if (early.length > 0) buckets.push(tally(early, "–2011"));
  if (rest.length === 0) return buckets;

  const start = Math.min(...rest.map((row) => row.year));
  const end = Math.max(...rest.map((row) => row.year));
  for (let year = start; year <= end; year += 1) {
    buckets.push(tally(rest.filter((row) => row.year === year), String(year)));
  }
  return buckets;
}

export type ComputePoint = {
  year: number;
  log: number;
  name: string;
  org: string;
};

export function computePoints(rows: ModelRow[]): ComputePoint[] {
  const points: ComputePoint[] = [];
  for (const row of rows) {
    if (row.flop == null || row.flop <= 0) continue;
    points.push({
      year: row.year,
      log: Math.log10(row.flop),
      name: row.name,
      org: leadOrg(row.org),
    });
  }
  return points;
}

export type MedianSpan = {
  fromYear: number;
  fromLog: number;
  fromN: number;
  toYear: number;
  toLog: number;
  toN: number;
};

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

export function medianSpan(rows: ModelRow[]): MedianSpan | null {
  const years = [...new Set(rows.map((row) => row.year))].sort((a, b) => a - b);
  const usable = years
    .map((year) => {
      const logs = rows
        .filter((row) => row.year === year && row.flop != null && row.flop > 0)
        .map((row) => Math.log10(row.flop as number));
      return { year, logs };
    })
    .filter((item) => item.logs.length >= 5);
  if (usable.length < 2) return null;
  const first = usable[0];
  const last = usable[usable.length - 1];
  if (first.year === last.year) return null;
  return {
    fromYear: first.year,
    fromLog: median(first.logs),
    fromN: first.logs.length,
    toYear: last.year,
    toLog: median(last.logs),
    toN: last.logs.length,
  };
}

export function countryRank(rows: ModelRow[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = row.country || "Not listed";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const top = ranked.slice(0, 8).map(([name, count]) => ({
    name: shortCountry(name),
    count,
  }));
  const rest = ranked.slice(8).reduce((sum, entry) => sum + entry[1], 0);
  if (rest > 0) top.push({ name: "All other", count: rest });
  return top;
}

export function fmtLog(value: number): string {
  return value.toFixed(1);
}

export function fmtFlop(value: number | null): string {
  if (value == null) return "—";
  const exp = Math.floor(Math.log10(value));
  const mant = value / 10 ** exp;
  return `${mant.toFixed(1)}e${exp}`;
}
