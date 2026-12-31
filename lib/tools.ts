// Pure query-building engine for Old Post Finder. Runs in the browser, no network.

export type QueryInput = {
  account?: string;
  keywords?: string;
  exactPhrase?: string;
  excludedWords?: string;
  since?: string;
  until?: string;
  minFaves?: string;
  minRetweets?: string;
  replies?: string;
  media?: string;
};

export type EngineError = { key: string; fields?: Record<string, string> };

export type QueryResult =
  | { ok: true; query: string; searchUrl: string }
  | { ok: false; query: ""; searchUrl: ""; error: EngineError };

export const X_SEARCH = "https://x.com/search?q=";

export function searchUrlFor(query: string): string {
  return X_SEARCH + encodeURIComponent(query);
}

const HANDLE = /^[A-Za-z0-9_]{1,15}$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function normalizeHandle(raw: string): string | null {
  const value = (raw ?? "").trim().replace(/^@+/, "");
  return HANDLE.test(value) ? value : null;
}

export type ParsedDate = { y: number; m: number; d: number };

export function parseIsoDate(raw: string): ParsedDate | null {
  const match = ISO_DATE.exec((raw ?? "").trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (y < 2006 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  return { y, m, d };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatIsoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function addDaysIso(date: ParsedDate, days: number): string {
  const next = new Date(Date.UTC(date.y, date.m - 1, date.d + days));
  return formatIsoDate(next);
}

export function nextDayIso(raw: string): string | null {
  const parsed = parseIsoDate(raw);
  return parsed ? addDaysIso(parsed, 1) : null;
}

function tokens(raw: string | undefined): string[] {
  return String(raw ?? "")
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

export function buildQuery(input: QueryInput): QueryResult {
  const terms: string[] = [];

  const keywords = String(input.keywords ?? "").trim();
  if (keywords) terms.push(keywords);

  const accountRaw = String(input.account ?? "").trim();
  if (accountRaw) {
    const handle = normalizeHandle(accountRaw);
    if (!handle) return { ok: false, query: "", searchUrl: "", error: { key: "errHandle" } };
    terms.push(`from:${handle}`);
  }

  const phrase = String(input.exactPhrase ?? "").trim().replace(/^"+|"+$/g, "");
  if (phrase) terms.push(`"${phrase}"`);

  for (const word of tokens(input.excludedWords)) {
    const clean = word.replace(/^-+/, "");
    if (clean) terms.push(`-${clean}`);
  }

  if (input.media === "media") terms.push("filter:media");
  if (input.replies === "only") terms.push("filter:replies");
  if (input.replies === "exclude") terms.push("-filter:replies");

  const minFaves = String(input.minFaves ?? "").trim();
  if (minFaves) {
    const n = Number(minFaves);
    if (!Number.isFinite(n) || n < 0 || !/^\d+$/.test(minFaves)) {
      return { ok: false, query: "", searchUrl: "", error: { key: "errNumber" } };
    }
    if (n > 0) terms.push(`min_faves:${n}`);
  }

  const minRetweets = String(input.minRetweets ?? "").trim();
  if (minRetweets) {
    const n = Number(minRetweets);
    if (!Number.isFinite(n) || n < 0 || !/^\d+$/.test(minRetweets)) {
      return { ok: false, query: "", searchUrl: "", error: { key: "errNumber" } };
    }
    if (n > 0) terms.push(`min_retweets:${n}`);
  }

  const sinceRaw = String(input.since ?? "").trim();
  const untilRaw = String(input.until ?? "").trim();
  const since = sinceRaw ? parseIsoDate(sinceRaw) : null;
  const until = untilRaw ? parseIsoDate(untilRaw) : null;
  if (sinceRaw && !since) return { ok: false, query: "", searchUrl: "", error: { key: "errDateFormat", fields: { field: "since" } } };
  if (untilRaw && !until) return { ok: false, query: "", searchUrl: "", error: { key: "errDateFormat", fields: { field: "until" } } };
  if (since && until) {
    const a = Date.UTC(since.y, since.m - 1, since.d);
    const b = Date.UTC(until.y, until.m - 1, until.d);
    if (b < a) {
      return {
        ok: false,
        query: "",
        searchUrl: "",
        error: { key: "errDateOrder", fields: { since: sinceRaw, until: untilRaw } },
      };
    }
  }
  if (since) terms.push(`since:${formatIsoDate(new Date(Date.UTC(since.y, since.m - 1, since.d)))}`);
  if (until) terms.push(`until:${addDaysIso(until, 1)}`);

  const query = terms.join(" ").replace(/\s+/g, " ").trim();
  return { ok: true, query, searchUrl: searchUrlFor(query) };
}

/**
 * Reads a written query back into the builder's fields, so a link that carries
 * a query rebuilds it in the tool. Operators the builder does not have a field
 * for stay in keywords untouched and come back out verbatim.
 */
export function parseQuery(raw: string): QueryInput {
  const input: QueryInput = {};
  const words: string[] = [];
  const excluded: string[] = [];
  const re = /"([^"]*)"|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(String(raw ?? ""))) !== null) {
    if (m[1] !== undefined) {
      const phrase = m[1].trim();
      if (phrase) {
        if (input.exactPhrase) words.push(`"${phrase}"`);
        else input.exactPhrase = phrase;
      }
      continue;
    }
    const tok = m[2];
    const lower = tok.toLowerCase();
    if (lower.startsWith("from:")) {
      const handle = normalizeHandle(tok.slice(5));
      if (handle) {
        input.account = handle;
        continue;
      }
    } else if (lower.startsWith("since:")) {
      const value = tok.slice(6).trim();
      if (parseIsoDate(value)) {
        input.since = value;
        continue;
      }
    } else if (lower.startsWith("until:")) {
      const parsed = parseIsoDate(tok.slice(6).trim());
      if (parsed) {
        input.until = addDaysIso(parsed, -1);
        continue;
      }
    } else if (lower.startsWith("min_faves:")) {
      const value = tok.slice(10).trim();
      if (/^\d+$/.test(value) && Number(value) > 0) {
        input.minFaves = value;
        continue;
      }
    } else if (lower.startsWith("min_retweets:")) {
      const value = tok.slice(13).trim();
      if (/^\d+$/.test(value) && Number(value) > 0) {
        input.minRetweets = value;
        continue;
      }
    } else if (lower === "filter:replies") {
      input.replies = "only";
      continue;
    } else if (lower === "-filter:replies") {
      input.replies = "exclude";
      continue;
    } else if (lower === "filter:media") {
      input.media = "media";
      continue;
    } else if (lower.startsWith("-") && tok.length > 1) {
      excluded.push(tok.slice(1));
      continue;
    }
    words.push(tok);
  }
  if (words.length) input.keywords = words.join(" ");
  if (excluded.length) input.excludedWords = excluded.join(" ");
  return input;
}

export type BatchRow = { account: string; year: number; query: string; searchUrl: string };
export type SkippedRow = { raw: string; reason: string };

export type BatchResult =
  | { ok: true; rows: BatchRow[]; skipped: SkippedRow[] }
  | { ok: false; rows: BatchRow[]; skipped: SkippedRow[]; error: EngineError };

export function parseAccounts(raw: string): { handles: string[]; skipped: SkippedRow[] } {
  const seen = new Set<string>();
  const handles: string[] = [];
  const skipped: SkippedRow[] = [];
  for (const part of String(raw ?? "").split(/[\n,;]+/)) {
    const piece = part.trim();
    if (!piece) continue;
    const handle = normalizeHandle(piece);
    if (!handle) {
      skipped.push({ raw: piece, reason: "handle cannot be read" });
      continue;
    }
    const key = handle.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    handles.push(handle);
  }
  return { handles, skipped };
}

export function yearQuery(handle: string, year: number): { query: string; searchUrl: string } {
  const query = `from:${handle} since:${year}-01-01 until:${year + 1}-01-01`;
  return { query, searchUrl: searchUrlFor(query) };
}

export function buildBatch(rawAccounts: string, firstYearRaw: string, lastYearRaw: string): BatchResult {
  const first = Number(String(firstYearRaw ?? "").trim());
  const last = Number(String(lastYearRaw ?? "").trim());
  const { handles, skipped } = parseAccounts(rawAccounts);
  if (!String(firstYearRaw ?? "").trim() || !String(lastYearRaw ?? "").trim() || !Number.isInteger(first) || !Number.isInteger(last) || first < 2006 || last > 2200) {
    return { ok: false, rows: [], skipped, error: { key: "errYearRange" } };
  }
  if (last < first) {
    return { ok: false, rows: [], skipped, error: { key: "errYearOrder" } };
  }
  if (last - first > 40) {
    return { ok: false, rows: [], skipped, error: { key: "errYearSpan" } };
  }
  const rows: BatchRow[] = [];
  for (const handle of handles) {
    for (let year = first; year <= last; year += 1) {
      const built = yearQuery(handle, year);
      rows.push({ account: handle, year, query: built.query, searchUrl: built.searchUrl });
    }
  }
  return { ok: true, rows, skipped };
}

function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function batchToCsv(rows: BatchRow[]): string {
  const lines = ["account,year,query,search_url"];
  for (const row of rows) {
    lines.push([row.account, String(row.year), row.query, row.searchUrl].map(csvCell).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}
