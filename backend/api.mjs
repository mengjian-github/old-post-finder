// Old Post Finder API router. Mounted from worker.mjs before static handling.
// Auth and relay kit modules are offered every /api request first.
import { handleShipsiteAuth } from "../lib/shipsite-auth.mjs";
import { handleShipsiteRelay } from "../lib/shipsite-relay.mjs";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...extra } });
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function htmlPage(title, message, linkHref = "/", linkLabel = "Back to Old Post Finder", status = 200) {
  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)}</title><style>body{margin:0;font:17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:#f5f7fa;color:#10202f;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}main{max-width:520px;background:#fff;border:1px solid #d5dce4;border-radius:12px;padding:28px}h1{font-size:22px;margin:0 0 12px}p{margin:0 0 18px}a{display:inline-block;min-height:44px;line-height:44px;padding:0 20px;border-radius:8px;background:#0b5cad;color:#fff;text-decoration:none;font-weight:600}</style></head><body><main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p><a href="${escapeHtml(linkHref)}">${escapeHtml(linkLabel)}</a></main></body></html>`;
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function nowIso() {
  return new Date().toISOString();
}

function randomId(prefix, bytes = 8) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return prefix + [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function monthKey(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

// ---------------------------------------------------------------------------
// Plans (from the site's pricing contract)
// ---------------------------------------------------------------------------

const LIMITS = {
  free: {
    single_queries_per_day: null,
    templates: 0,
    batch_accounts_per_run: 0,
    batch_rows_per_run: 0,
    batches_per_day: 0,
    exports_per_month: 0,
  },
  pro: {
    single_queries_per_day: 2000,
    templates: 25,
    batch_accounts_per_run: 25,
    batch_rows_per_run: 500,
    batches_per_day: 20,
    exports_per_month: 50,
  },
  studio: {
    single_queries_per_day: 5000,
    templates: 100,
    batch_accounts_per_run: 100,
    batch_rows_per_run: 2000,
    batches_per_day: 100,
    exports_per_month: 200,
  },
  "batch-pass": {
    single_queries_per_day: 200,
    templates: 0,
    batch_accounts_per_run: 25,
    batch_rows_per_run: 500,
    batches_per_day: 20,
    exports_per_month: 50,
  },
};

const TIER_IDS = ["pro", "pro-annual", "studio", "studio-annual", "batch-pass"];

const TIER_DEFS = {
  free: {
    id: "free",
    name: "Free",
    kind: "base",
    monthlyCents: 0,
    yearlyCents: 0,
    oneTimeCents: 0,
    introCents: 0,
    limits: LIMITS.free,
    entitlements: ["Unlimited single search queries with the builder"],
  },
  pro: {
    id: "pro",
    name: "Pro",
    kind: "subscription",
    period: "month",
    monthlyCents: 1200,
    yearlyCents: 12000,
    oneTimeCents: 0,
    introCents: 600,
    limits: LIMITS.pro,
    entitlements: [
      "25 saved search templates",
      "Batch runs of up to 25 accounts and 500 rows",
      "50 CSV exports a month",
      "2,000 single queries a day",
    ],
  },
  "pro-annual": {
    id: "pro-annual",
    name: "Pro (yearly)",
    kind: "subscription",
    period: "year",
    monthlyCents: 1200,
    yearlyCents: 12000,
    oneTimeCents: 0,
    introCents: 0,
    limits: LIMITS.pro,
    entitlements: [
      "25 saved search templates",
      "Batch runs of up to 25 accounts and 500 rows",
      "50 CSV exports a month",
      "2,000 single queries a day",
    ],
  },
  studio: {
    id: "studio",
    name: "Studio",
    kind: "subscription",
    period: "month",
    monthlyCents: 2900,
    yearlyCents: 29000,
    oneTimeCents: 0,
    introCents: 0,
    limits: LIMITS.studio,
    entitlements: [
      "100 saved search templates",
      "Batch runs of up to 100 accounts and 2,000 rows",
      "200 CSV exports a month",
      "5,000 single queries a day",
    ],
  },
  "studio-annual": {
    id: "studio-annual",
    name: "Studio (yearly)",
    kind: "subscription",
    period: "year",
    monthlyCents: 2900,
    yearlyCents: 29000,
    oneTimeCents: 0,
    introCents: 0,
    limits: LIMITS.studio,
    entitlements: [
      "100 saved search templates",
      "Batch runs of up to 100 accounts and 2,000 rows",
      "200 CSV exports a month",
      "5,000 single queries a day",
    ],
  },
  "batch-pass": {
    id: "batch-pass",
    name: "7-Day Batch Pass",
    kind: "pass",
    period: "one_time",
    monthlyCents: 0,
    yearlyCents: 0,
    oneTimeCents: 700,
    introCents: 0,
    limits: LIMITS["batch-pass"],
    entitlements: [
      "7 days of batch access, no renewal",
      "Batch runs of up to 25 accounts and 500 rows",
      "50 CSV exports during the pass",
      "200 single queries a day",
    ],
  },
};

function planEntry(def) {
  return {
    id: def.id,
    name: def.name,
    kind: def.kind,
    price: {
      currency: "usd",
      monthly_cents: def.monthlyCents,
      yearly_cents: def.yearlyCents,
      one_time_cents: def.oneTimeCents,
      intro_cents: def.introCents,
      period: def.period || null,
    },
    limits: def.limits,
    entitlements: def.entitlements,
  };
}

function tierForId(id) {
  if (!id) return "free";
  const key = String(id).toLowerCase();
  if (key === "pro" || key === "pro-annual" || key === "studio" || key === "studio-annual" || key === "batch-pass") return key;
  if (key === "free") return "free";
  return null;
}

function basePlanKey(tierId) {
  if (tierId === "pro" || tierId === "pro-annual") return "pro";
  if (tierId === "studio" || tierId === "studio-annual") return "studio";
  if (tierId === "batch-pass") return "batch-pass";
  return "free";
}

// ---------------------------------------------------------------------------
// Database helpers
// ---------------------------------------------------------------------------

async function ensureSchema(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS shipsite_pay_orders (
      id TEXT PRIMARY KEY, provider TEXT NOT NULL, mode TEXT NOT NULL, project_id TEXT NOT NULL,
      tier_id TEXT NOT NULL, period TEXT NOT NULL, amount_usd REAL NOT NULL, amount_minor INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD', status TEXT NOT NULL DEFAULT 'pending', user_sub TEXT, user_email TEXT,
      session_id TEXT, subscription_id TEXT, payment_id TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS shipsite_entitlements (
      order_id TEXT PRIMARY KEY, subject TEXT NOT NULL, user_sub TEXT, user_email TEXT, plan_key TEXT NOT NULL,
      tier TEXT NOT NULL, mode TEXT NOT NULL, provider TEXT NOT NULL, subscription_id TEXT,
      current_period_end TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS shipsite_templates (
      id TEXT PRIMARY KEY, user_email TEXT NOT NULL, user_sub TEXT, name TEXT NOT NULL, account TEXT NOT NULL DEFAULT '',
      keywords TEXT NOT NULL DEFAULT '', exact_phrase TEXT NOT NULL DEFAULT '', excluded_words TEXT NOT NULL DEFAULT '',
      since TEXT NOT NULL DEFAULT '', until TEXT NOT NULL DEFAULT '', min_faves INTEGER NOT NULL DEFAULT 0,
      min_retweets INTEGER NOT NULL DEFAULT 0, media TEXT NOT NULL DEFAULT '', replies TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS shipsite_usage_counters (
      user_email TEXT NOT NULL, kind TEXT NOT NULL, period_key TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL, PRIMARY KEY (user_email, kind, period_key))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS shipsite_usage_events (
      user_email TEXT NOT NULL, kind TEXT NOT NULL, request_id TEXT NOT NULL, row_count INTEGER NOT NULL DEFAULT 0,
      exported INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, PRIMARY KEY (user_email, kind, request_id))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT, path TEXT NOT NULL DEFAULT '', payload TEXT NOT NULL, created_at TEXT NOT NULL)`),
  ]);
}

async function currentUser(request, env) {
  if (!env.DB) return null;
  const cookie = request.headers.get("cookie") || "";
  const values = [];
  for (const part of cookie.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      try {
        values.push(decodeURIComponent(part.slice(idx + 1).trim()));
      } catch {
        values.push(part.slice(idx + 1).trim());
      }
    }
  }
  for (const token of values) {
    if (!token || token.length < 16) continue;
    let hash;
    try {
      hash = await sha256Hex(token);
    } catch {
      continue;
    }
    for (const table of ["shipsite_sessions", "shipsite_bridge_sessions"]) {
      try {
        const row = await env.DB.prepare(
          `SELECT user_sub, user_email, expires_at FROM ${table} WHERE token_hash=? LIMIT 1`,
        ).bind(hash).first();
        if (!row || !row.user_email) continue;
        const rawExp = row.expires_at;
        let expMs = typeof rawExp === "number" ? rawExp : Date.parse(String(rawExp || ""));
        if (!Number.isFinite(expMs)) continue;
        if (expMs < 1e12) expMs *= 1000;
        if (expMs <= Date.now()) continue;
        return { email: String(row.user_email), sub: row.user_sub ? String(row.user_sub) : null };
      } catch {
        /* table may not exist yet */
      }
    }
  }
  return null;
}

async function activeTier(env, user) {
  if (!user || !env.DB) return "free";
  const now = nowIso();
  try {
    const bySub = user.sub
      ? await env.DB.prepare(
          `SELECT tier, plan_key, current_period_end FROM shipsite_entitlements
           WHERE subject=? AND status='active' AND current_period_end>? ORDER BY current_period_end DESC LIMIT 1`,
        ).bind("user:" + user.sub, now).first()
      : null;
    if (bySub && bySub.tier) return String(bySub.tier);
    const byEmail = await env.DB.prepare(
      `SELECT tier, plan_key, current_period_end FROM shipsite_entitlements
       WHERE user_email=? AND status='active' AND current_period_end>? ORDER BY current_period_end DESC LIMIT 1`,
    ).bind(user.email, now).first();
    if (byEmail && byEmail.tier) return String(byEmail.tier);
  } catch {
    /* no entitlement table yet */
  }
  return "free";
}

async function readCounter(env, email, kind, periodKey) {
  try {
    const row = await env.DB.prepare(
      "SELECT used FROM shipsite_usage_counters WHERE user_email=? AND kind=? AND period_key=?",
    ).bind(email, kind, periodKey).first();
    return row ? Number(row.used) || 0 : 0;
  } catch {
    return 0;
  }
}

async function bumpCounter(env, email, kind, periodKey, delta = 1) {
  const now = nowIso();
  await env.DB.prepare(
    `INSERT INTO shipsite_usage_counters (user_email, kind, period_key, used, updated_at) VALUES (?,?,?,?,?)
     ON CONFLICT(user_email, kind, period_key) DO UPDATE SET used = used + ?, updated_at = excluded.updated_at`,
  ).bind(email, kind, periodKey, delta, now, delta).run();
  return readCounter(env, email, kind, periodKey);
}

// Simple in-memory rate limiter (per isolate).
const rateBuckets = new Map();
function rateLimited(key, limitPerMinute) {
  const now = Date.now();
  const windowStart = now - 60000;
  const bucket = (rateBuckets.get(key) || []).filter((t) => t > windowStart);
  if (bucket.length >= limitPerMinute) {
    rateBuckets.set(key, bucket);
    return true;
  }
  bucket.push(now);
  rateBuckets.set(key, bucket);
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return false;
}

// ---------------------------------------------------------------------------
// Stripe helpers
// ---------------------------------------------------------------------------

function paymentMode(env) {
  return env.SHIPSITE_ENVIRONMENT === "production" ? "live" : "test";
}

function paymentKey(env) {
  const mode = paymentMode(env);
  if (mode === "live") {
    const key = env.PAYMENT_SECRET_KEY || env.STRIPE_SECRET_KEY || "";
    return typeof key === "string" ? key : "";
  }
  const testKey = env.PAYMENT_TEST_SECRET_KEY || env.PAYMENT_TEST_SECRET || "";
  return typeof testKey === "string" ? testKey : "";
}

function webhookSecret(env) {
  const mode = paymentMode(env);
  if (mode === "live") return env.PAYMENT_WEBHOOK_SECRET || env.STRIPE_WEBHOOK_SECRET || "";
  return env.PAYMENT_TEST_WEBHOOK_SECRET || env.PAYMENT_TEST_WEBHOOK_SECRET_KEY || env.STRIPE_TEST_WEBHOOK_SECRET || "";
}

const PRICE_ENV_KEYS = {
  pro: "STRIPE_PRICE_PRO",
  "pro-annual": "STRIPE_PRICE_PRO_YEARLY",
  studio: "STRIPE_PRICE_STUDIO",
  "studio-annual": "STRIPE_PRICE_STUDIO_YEARLY",
  "batch-pass": "STRIPE_PRICE_PASS_7DAY",
};

function priceIdFor(env, tier) {
  const base = PRICE_ENV_KEYS[tier];
  if (!base) return "";
  if (paymentMode(env) === "test") {
    return env["TEST_" + base] || env[base] || "";
  }
  return env[base] || "";
}

function projectsConfigured(env) {
  return typeof env.SHIPSITE_PROJECT_ID === "string" && env.SHIPSITE_PROJECT_ID.length > 4;
}

function checkoutReady(env) {
  const key = paymentKey(env);
  if (!key || !projectsConfigured(env)) return false;
  return TIER_IDS.some((tier) => Boolean(priceIdFor(env, tier)));
}

function encodeForm(params) {
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    usp.append(key, String(value));
  }
  return usp.toString();
}

async function stripeFetch(key, path, options = {}) {
  const init = {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      "Stripe-Version": "2024-06-20",
    },
  };
  if (options.params) {
    init.headers["Content-Type"] = "application/x-www-form-urlencoded";
    init.body = encodeForm(options.params);
  }
  const res = await fetch(`https://api.stripe.com/v1${path}`, init);
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { ok: res.ok, status: res.status, data };
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifyStripeSignature(header, payload, secret) {
  if (!header || !secret) return false;
  const parts = String(header).split(",").map((p) => p.trim());
  const tPart = parts.find((p) => p.startsWith("t="));
  const v1s = parts.filter((p) => p.startsWith("v1=")).map((p) => p.slice(3).toLowerCase());
  if (!tPart || !v1s.length) return false;
  const timestamp = tPart.slice(2);
  if (!/^\d+$/.test(timestamp)) return false;
  if (Math.abs(nowSec() - Number(timestamp)) > 300) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return v1s.some((candidate) => timingSafeEqualHex(candidate, hex));
}

// ---------------------------------------------------------------------------
// Order + entitlement grants (atomic and idempotent)
// ---------------------------------------------------------------------------

async function grantEntitlement(env, order, opts = {}) {
  const now = nowIso();
  let periodEnd = opts.periodEnd || null;
  if (!periodEnd) {
    if (order.tier_id === "batch-pass") {
      periodEnd = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    } else if (order.period === "year") {
      periodEnd = new Date(Date.now() + 366 * 24 * 3600 * 1000).toISOString();
    } else {
      periodEnd = new Date(Date.now() + 32 * 24 * 3600 * 1000).toISOString();
    }
  }
  const subject = order.user_sub ? "user:" + order.user_sub : "guest:" + order.id;
  const statements = [
    env.DB.prepare(
      `INSERT OR IGNORE INTO shipsite_entitlements
       (order_id, subject, user_sub, user_email, plan_key, tier, mode, provider, subscription_id, current_period_end, status, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?, 'active', ?, ?)`,
    ).bind(
      order.id,
      subject,
      order.user_sub || null,
      order.user_email || null,
      basePlanKey(order.tier_id),
      order.tier_id,
      order.mode,
      "stripe",
      opts.subscriptionId || order.subscription_id || null,
      periodEnd,
      now,
      now,
    ),
    env.DB.prepare(
      `UPDATE shipsite_pay_orders SET status='paid',
         session_id=COALESCE(?, session_id),
         subscription_id=COALESCE(?, subscription_id),
         payment_id=COALESCE(?, payment_id),
         updated_at=? WHERE id=?`,
    ).bind(opts.sessionId || null, opts.subscriptionId || null, opts.paymentId || null, now, order.id),
  ];
  await env.DB.batch(statements);
  return { ok: true, orderId: order.id, tier: order.tier_id, periodEnd };
}

// ---------------------------------------------------------------------------
// Route handlers
// ---------------------------------------------------------------------------

async function handlePayPlan(env, request) {
  const url = new URL(request.url);
  const user = await currentUser(request, env);
  const tier = await activeTier(env, user);
  const def = TIER_DEFS[tier] || TIER_DEFS.free;
  const plans = ["free", ...TIER_IDS].map((id) => planEntry(TIER_DEFS[id]));
  return json({
    plan: tier,
    tier,
    plan_key: basePlanKey(tier),
    limits: def.limits,
    entitlements: def.entitlements,
    plans,
    prices: plans.map((p) => ({ id: p.id, price: p.price })),
    currency: "usd",
    signed_in: Boolean(user),
    route: url.searchParams.get("route") || null,
  });
}

async function handlePayStatus(env) {
  const mode = paymentMode(env);
  const key = paymentKey(env);
  const keysBound = Boolean(key) && projectsConfigured(env);
  const products = {};
  for (const tier of TIER_IDS) {
    const priceId = priceIdFor(env, tier);
    if (priceId) products[tier] = priceId;
  }
  return json({
    keysBound,
    ready: keysBound && Object.keys(products).length > 0,
    mode,
    project: env.SHIPSITE_PROJECT_ID || "",
    provider: "stripe",
    products,
  });
}

async function handleEntitlements(env, request) {
  const user = await currentUser(request, env);
  const tier = await activeTier(env, user);
  const def = TIER_DEFS[tier] || TIER_DEFS.free;
  const limits = def.limits;
  let batchRemaining = 0;
  let exportRemaining = 0;
  if (user && env.DB) {
    const batchesUsed = await readCounter(env, user.email, "batch", dayKey());
    batchRemaining = Math.max(0, (limits.batches_per_day || 0) - batchesUsed);
    const exportsUsed = await readCounter(env, user.email, "export", monthKey());
    exportRemaining = Math.max(0, (limits.exports_per_month || 0) - exportsUsed);
  }
  return json({
    plan: tier,
    tier,
    plan_key: basePlanKey(tier),
    limits,
    entitlements: def.entitlements,
    template_limit: limits.templates,
    batch_remaining_today: batchRemaining,
    export_remaining_this_month: exportRemaining,
    signed_in: Boolean(user),
  });
}

async function handleBatchAuthorize(env, request) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "unauthorized" }, 401);
  if (rateLimited(`batch-auth:${user.email}`, 60)) return json({ error: "rate_limited" }, 429);
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_input" }, 400);
  }
  const accounts = Number(body.account_count ?? body.accounts ?? 0);
  const rows = Number(body.row_count ?? body.rows ?? 0);
  if (!Number.isFinite(accounts) || accounts < 0 || !Number.isFinite(rows) || rows < 0) {
    return json({ error: "invalid_input" }, 400);
  }
  const tier = await activeTier(env, user);
  const limits = (TIER_DEFS[tier] || TIER_DEFS.free).limits;
  const batchesUsed = await readCounter(env, user.email, "batch", dayKey());
  const exportsUsed = await readCounter(env, user.email, "export", monthKey());
  const batchRemaining = Math.max(0, (limits.batches_per_day || 0) - batchesUsed);
  const exportRemaining = Math.max(0, (limits.exports_per_month || 0) - exportsUsed);
  if (
    !limits.batches_per_day ||
    accounts > limits.batch_accounts_per_run ||
    rows > limits.batch_rows_per_run ||
    batchRemaining <= 0
  ) {
    return json(
      {
        allowed: false,
        error: "upgrade_required",
        tier,
        request_id: null,
        batch_remaining_today: batchRemaining,
        export_remaining_this_month: exportRemaining,
        limits,
      },
      402,
    );
  }
  const requestId = randomId("req_", 6);
  return json({
    allowed: true,
    tier,
    request_id: requestId,
    batch_remaining_today: batchRemaining,
    export_remaining_this_month: exportRemaining,
  });
}

async function handleBatchConsume(env, request) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "unauthorized" }, 401);
  if (rateLimited(`batch-consume:${user.email}`, 60)) return json({ error: "rate_limited" }, 429);
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_input" }, 400);
  }
  const requestId = typeof body.request_id === "string" ? body.request_id.trim() : "";
  const rows = Number(body.row_count || 0);
  if (!requestId || !Number.isFinite(rows) || rows < 0) return json({ error: "invalid_input" }, 400);
  const tier = await activeTier(env, user);
  const limits = (TIER_DEFS[tier] || TIER_DEFS.free).limits;
  if (!limits.batches_per_day || rows > limits.batch_rows_per_run) return json({ error: "upgrade_required" }, 402);
  if (env.DB) {
    try {
      const existing = await env.DB.prepare(
        "SELECT request_id FROM shipsite_usage_events WHERE user_email=? AND kind='batch' AND request_id=?",
      ).bind(user.email, requestId).first();
      if (existing) return json({ error: "already_consumed" }, 409);
      await env.DB.prepare(
        `INSERT OR IGNORE INTO shipsite_usage_events (user_email, kind, request_id, row_count, exported, created_at)
         VALUES (?,?,?,?,?,?)`,
      ).bind(user.email, "batch", requestId, rows, body.exported ? 1 : 0, nowIso()).run();
    } catch {
      return json({ error: "db_unavailable" }, 503);
    }
  }
  const used = await bumpCounter(env, user.email, "batch", dayKey(), 1);
  const exportsUsed = await readCounter(env, user.email, "export", monthKey());
  return json({
    recorded: true,
    batch_remaining_today: Math.max(0, (limits.batches_per_day || 0) - used),
    export_remaining_this_month: Math.max(0, (limits.exports_per_month || 0) - exportsUsed),
  });
}

async function handleExportAuthorize(env, request) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "unauthorized" }, 401);
  if (rateLimited(`export-auth:${user.email}`, 60)) return json({ error: "rate_limited" }, 429);
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_input" }, 400);
  }
  const rows = Number(body.row_count ?? 0);
  if (!Number.isFinite(rows) || rows < 0) return json({ error: "invalid_input" }, 400);
  const tier = await activeTier(env, user);
  const limits = (TIER_DEFS[tier] || TIER_DEFS.free).limits;
  const used = await readCounter(env, user.email, "export", monthKey());
  const remaining = Math.max(0, (limits.exports_per_month || 0) - used);
  if (!limits.exports_per_month || remaining <= 0) {
    return json(
      { allowed: false, error: "upgrade_required", tier, request_id: null, export_remaining_this_month: remaining },
      402,
    );
  }
  return json({
    allowed: true,
    tier,
    request_id: randomId("req_", 6),
    export_remaining_this_month: remaining,
  });
}

async function handleExportConsume(env, request) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "unauthorized" }, 401);
  if (rateLimited(`export-consume:${user.email}`, 60)) return json({ error: "rate_limited" }, 429);
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_input" }, 400);
  }
  const requestId = typeof body.request_id === "string" ? body.request_id.trim() : "";
  const rows = Number(body.row_count || 0);
  if (!requestId || !Number.isFinite(rows) || rows < 0) return json({ error: "invalid_input" }, 400);
  const tier = await activeTier(env, user);
  const limits = (TIER_DEFS[tier] || TIER_DEFS.free).limits;
  if (!limits.exports_per_month) return json({ error: "upgrade_required" }, 402);
  if (env.DB) {
    try {
      const existing = await env.DB.prepare(
        "SELECT request_id FROM shipsite_usage_events WHERE user_email=? AND kind='export' AND request_id=?",
      ).bind(user.email, requestId).first();
      if (existing) return json({ error: "already_consumed" }, 409);
      await env.DB.prepare(
        `INSERT OR IGNORE INTO shipsite_usage_events (user_email, kind, request_id, row_count, exported, created_at)
         VALUES (?,?,?,?,1,?)`,
      ).bind(user.email, "export", requestId, rows, nowIso()).run();
    } catch {
      return json({ error: "db_unavailable" }, 503);
    }
  }
  const used = await bumpCounter(env, user.email, "export", monthKey(), 1);
  return json({ recorded: true, export_remaining_this_month: Math.max(0, (limits.exports_per_month || 0) - used) });
}

function cleanTemplateRow(row) {
  return {
    id: row.id,
    name: row.name,
    account: row.account,
    keywords: row.keywords,
    exact_phrase: row.exact_phrase,
    excluded_words: row.excluded_words,
    since: row.since,
    until: row.until,
    min_faves: Number(row.min_faves) || 0,
    min_retweets: Number(row.min_retweets) || 0,
    media: row.media,
    replies: row.replies,
    created_at: row.created_at,
  };
}

async function handleTemplates(request, env, pathname) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "unauthorized" }, 401);
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const tier = await activeTier(env, user);
  const limits = (TIER_DEFS[tier] || TIER_DEFS.free).limits;

  if (request.method === "GET" && pathname === "/api/templates") {
    if (rateLimited(`templates-get:${user.email}`, 120)) return json({ error: "rate_limited" }, 429);
    try {
      const { results } = await env.DB.prepare(
        "SELECT * FROM shipsite_templates WHERE user_email=? ORDER BY created_at DESC LIMIT 200",
      ).bind(user.email).all();
      return json({ templates: (results || []).map(cleanTemplateRow), template_limit: limits.templates });
    } catch {
      return json({ error: "db_unavailable" }, 503);
    }
  }

  if (request.method === "POST" && pathname === "/api/templates") {
    if (!limits.templates) return json({ error: "upgrade_required" }, 402);
    let body = {};
    try {
      body = await request.json();
    } catch {
      return json({ error: "invalid_input" }, 400);
    }
    const name = String(body.name || "").trim().slice(0, 120);
    if (!name) return json({ error: "invalid_input" }, 400);
    const fields = {
      account: String(body.account || "").trim().slice(0, 120),
      keywords: String(body.keywords || "").trim().slice(0, 300),
      exact_phrase: String(body.exact_phrase || "").trim().slice(0, 200),
      excluded_words: String(body.excluded_words || "").trim().slice(0, 200),
      since: String(body.since || "").trim().slice(0, 20),
      until: String(body.until || "").trim().slice(0, 20),
      media: String(body.media || "").trim().slice(0, 20),
      replies: String(body.replies || "").trim().slice(0, 20),
      min_faves: Math.max(0, Math.floor(Number(body.min_faves) || 0)),
      min_retweets: Math.max(0, Math.floor(Number(body.min_retweets) || 0)),
    };
    try {
      const count = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM shipsite_templates WHERE user_email=?",
      ).bind(user.email).first();
      if (Number(count?.n || 0) >= limits.templates) return json({ error: "template_limit_reached" }, 402);
      const id = randomId("tmpl_", 4);
      const createdAt = nowIso();
      await env.DB.prepare(
        `INSERT INTO shipsite_templates
         (id, user_email, user_sub, name, account, keywords, exact_phrase, excluded_words, since, until, min_faves, min_retweets, media, replies, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ).bind(
        id,
        user.email,
        user.sub,
        name,
        fields.account,
        fields.keywords,
        fields.exact_phrase,
        fields.excluded_words,
        fields.since,
        fields.until,
        fields.min_faves,
        fields.min_retweets,
        fields.media,
        fields.replies,
        createdAt,
      ).run();
      return json(
        {
          template: {
            id,
            name,
            ...fields,
            created_at: createdAt,
          },
          template_limit: limits.templates,
        },
        201,
      );
    } catch {
      return json({ error: "db_unavailable" }, 503);
    }
  }

  if (request.method === "DELETE" && pathname.startsWith("/api/templates/")) {
    const id = decodeURIComponent(pathname.slice("/api/templates/".length));
    if (!id) return json({ error: "invalid_input" }, 400);
    try {
      await env.DB.prepare("DELETE FROM shipsite_templates WHERE id=? AND user_email=?").bind(id, user.email).run();
      return json({ deleted: true, id });
    } catch {
      return json({ error: "db_unavailable" }, 503);
    }
  }

  return json({ error: "method_not_allowed" }, 405);
}

async function handleCheckout(request, env) {
  const url = new URL(request.url);
  const tier = tierForId(url.searchParams.get("plan") || url.searchParams.get("tier") || "");
  if (!tier || tier === "free") {
    return htmlPage("Choose a plan", "That plan link does not match a plan this site sells.", "/pricing/", "See the plans", 400);
  }
  const key = paymentKey(env);
  const priceId = priceIdFor(env, tier);
  if (!key || !projectsConfigured(env) || !priceId) {
    return htmlPage(
      "Checkout is not available right now",
      "Payments are not connected on this site yet. Nothing was charged. You can keep using the free builder.",
      "/pricing/",
      "Back to pricing",
      503,
    );
  }
  const user = await currentUser(request, env);
  const def = TIER_DEFS[tier];
  const orderId = randomId("ord_", 10);
  const now = nowIso();
  const mode = paymentMode(env);
  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO shipsite_pay_orders
         (id, provider, mode, project_id, tier_id, period, amount_usd, amount_minor, currency, status, user_sub, user_email, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ).bind(
        orderId,
        "stripe",
        mode,
        env.SHIPSITE_PROJECT_ID,
        tier,
        def.period || "one_time",
        def.id === "batch-pass" ? 7 : def.id === "pro" ? 12 : def.id === "pro-annual" ? 120 : def.id === "studio" ? 29 : 290,
        def.id === "batch-pass" ? 700 : def.id === "pro" ? 1200 : def.id === "pro-annual" ? 12000 : def.id === "studio" ? 2900 : 29000,
        "USD",
        "pending",
        user?.sub || null,
        user?.email || null,
        now,
        now,
      ).run();
    } catch {
      return htmlPage("Checkout is not available right now", "We could not start the order. Nothing was charged.", "/pricing/", "Back to pricing", 503);
    }
  }
  const origin = url.origin;
  const params = {
    mode: def.kind === "pass" ? "payment" : "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": 1,
    client_reference_id: orderId,
    success_url: `${origin}/api/pay/return?order=${encodeURIComponent(orderId)}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing/`,
    "metadata[shipsite_project_id]": env.SHIPSITE_PROJECT_ID,
    "metadata[order_id]": orderId,
    "metadata[shipsite_tier_id]": tier,
    "metadata[tier_id]": tier,
  };
  if (def.kind === "pass") {
    params["payment_intent_data[metadata][shipsite_project_id]"] = env.SHIPSITE_PROJECT_ID;
    params["payment_intent_data[metadata][order_id]"] = orderId;
    params["payment_intent_data[metadata][shipsite_tier_id]"] = tier;
  } else {
    params["subscription_data[metadata][shipsite_project_id]"] = env.SHIPSITE_PROJECT_ID;
    params["subscription_data[metadata][order_id]"] = orderId;
    params["subscription_data[metadata][shipsite_tier_id]"] = tier;
  }
  if (user?.email) params.customer_email = user.email;
  const couponKey = (mode === "test" ? "TEST_" : "") + "STRIPE_COUPON_PRO_INTRO";
  if (tier === "pro" && env[couponKey]) {
    const intro = String(env[couponKey]);
    if (intro.startsWith("promo_")) params["discounts[0][promotion_code]"] = intro;
    else params["discounts[0][coupon]"] = intro;
  }

  let result;
  try {
    result = await stripeFetch(key, "/checkout/sessions", { method: "POST", params });
  } catch {
    return htmlPage("Checkout is not available right now", "The payment provider could not be reached. Nothing was charged.", "/pricing/", "Back to pricing", 502);
  }
  if (!result.ok || !result.data?.url) {
    return htmlPage("Checkout is not available right now", "The payment provider refused the session. Nothing was charged.", "/pricing/", "Back to pricing", 502);
  }
  if (env.DB) {
    try {
      await env.DB.prepare("UPDATE shipsite_pay_orders SET session_id=?, updated_at=? WHERE id=?")
        .bind(result.data.id || null, nowIso(), orderId).run();
    } catch {
      /* session id recorded on return as well */
    }
  }
  return new Response(null, { status: 303, headers: { Location: result.data.url, "Cache-Control": "no-store" } });
}

async function findOrderByField(env, field, value) {
  if (!env.DB || !value) return null;
  const allowed = new Set(["id", "session_id", "subscription_id", "payment_id"]);
  if (!allowed.has(field)) return null;
  try {
    return await env.DB.prepare(`SELECT * FROM shipsite_pay_orders WHERE ${field}=? LIMIT 1`).bind(value).first();
  } catch {
    return null;
  }
}

async function handlePayReturn(request, env) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("order") || "";
  const sessionId = url.searchParams.get("session_id") || "";
  const key = paymentKey(env);
  const order = await findOrderByField(env, "id", orderId);
  if (!order || !key) {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  const lookupSession = sessionId || order.session_id;
  if (!lookupSession) {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  let sessionRes;
  try {
    sessionRes = await stripeFetch(key, `/checkout/sessions/${encodeURIComponent(lookupSession)}?expand[]=subscription`);
  } catch {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  const session = sessionRes.data;
  if (!sessionRes.ok || !session || session.id !== lookupSession) {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  const metaOrder = session.metadata?.order_id || session.client_reference_id || "";
  const metaProject = session.metadata?.shipsite_project_id || "";
  if (metaOrder && metaOrder !== order.id) {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  if (metaProject && metaProject !== env.SHIPSITE_PROJECT_ID) {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  const paid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
  if (!paid || session.status !== "complete") {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  if (typeof session.amount_total === "number" && session.amount_total < order.amount_minor) {
    return new Response(null, { status: 303, headers: { Location: "/?paid=pending", "Cache-Control": "no-store" } });
  }
  const subscription = session.subscription && typeof session.subscription === "object" ? session.subscription : null;
  const subscriptionId = subscription?.id || (typeof session.subscription === "string" ? session.subscription : null);
  const periodEndSec = subscription?.current_period_end;
  const periodEnd = typeof periodEndSec === "number" ? new Date(periodEndSec * 1000).toISOString() : null;
  await grantEntitlement(env, order, {
    sessionId: session.id,
    subscriptionId,
    paymentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || null,
    periodEnd,
  });
  return new Response(null, { status: 303, headers: { Location: "/?paid=1", "Cache-Control": "no-store" } });
}

async function handleWebhook(request, env) {
  const raw = await request.text();
  const secret = webhookSecret(env);
  if (!secret && env.SHIPSITE_ENVIRONMENT === "preview") {
    return json({ error: "direct_webhook_disabled" }, 403);
  }
  if (!secret) return json({ error: "webhook_not_configured" }, 503);
  const header = request.headers.get("stripe-signature") || "";
  const verified = await verifyStripeSignature(header, raw, secret);
  if (!verified) return json({ error: "invalid_signature" }, 401);
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  if (!event || typeof event !== "object" || typeof event.id !== "string" || !event.id.startsWith("evt_")) {
    return json({ error: "invalid_event" }, 400);
  }
  if (!env.DB) return json({ error: "db_unavailable" }, 503);

  try {
    const seen = await env.DB.prepare("SELECT event_id FROM shipsite_pay_events WHERE event_id=?").bind(event.id).first();
    if (seen) return json({ received: true, duplicate: true });
  } catch {
    return json({ error: "db_unavailable" }, 503);
  }

  let outcome = { received: true };
  const object = event.data?.object || {};
  const mode = paymentMode(env);

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const orderId = object.metadata?.order_id || object.client_reference_id || "";
      let order = await findOrderByField(env, "id", orderId);
      if (!order) order = await findOrderByField(env, "session_id", object.id);
      if (!order) {
        outcome = { received: true, ignored: true };
      } else {
        const metaProject = object.metadata?.shipsite_project_id || "";
        const projectMatch = !metaProject || metaProject === env.SHIPSITE_PROJECT_ID;
        const paid =
          object.payment_status === "paid" ||
          (object.payment_status === "no_payment_required" && object.amount_total === 0);
        if (!projectMatch || !paid || object.status !== "complete") {
          outcome = { received: true, pending: true };
        } else if (typeof object.amount_total === "number" && object.amount_total < order.amount_minor) {
          outcome = { received: true, mismatch: true };
        } else {
          const sub = object.subscription && typeof object.subscription === "object" ? object.subscription : null;
          const periodEndSec = sub?.current_period_end;
          await grantEntitlement(env, order, {
            sessionId: object.id,
            subscriptionId: sub?.id || (typeof object.subscription === "string" ? object.subscription : null),
            paymentId:
              typeof object.payment_intent === "string" ? object.payment_intent : object.payment_intent?.id || null,
            periodEnd: typeof periodEndSec === "number" ? new Date(periodEndSec * 1000).toISOString() : null,
          });
          await recordPurchaseEvent(env, event, order, "purchase");
        }
      }
    } else if (event.type === "invoice.paid") {
      const subscriptionId =
        typeof object.subscription === "string" ? object.subscription : object.subscription?.id || "";
      const order = subscriptionId ? await findOrderByField(env, "subscription_id", subscriptionId) : null;
      if (order) {
        const linePeriodEnd = object.lines?.data?.[0]?.period?.end;
        const periodEnd = typeof linePeriodEnd === "number" ? new Date(linePeriodEnd * 1000).toISOString() : null;
        await env.DB.prepare(
          `UPDATE shipsite_entitlements SET status='active', current_period_end=COALESCE(?, current_period_end), updated_at=?
           WHERE order_id=?`,
        ).bind(periodEnd, nowIso(), order.id).run();
        await env.DB.prepare("UPDATE shipsite_pay_orders SET status='paid', updated_at=? WHERE id=?")
          .bind(nowIso(), order.id).run();
      } else {
        outcome = { received: true, ignored: true };
      }
    } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const subscriptionId = object.id || "";
      const order = subscriptionId ? await findOrderByField(env, "subscription_id", subscriptionId) : null;
      if (order) {
        const cancelAtEnd = event.type === "customer.subscription.deleted" || object.status === "canceled";
        const periodEnd = typeof object.current_period_end === "number"
          ? new Date(object.current_period_end * 1000).toISOString()
          : null;
        await env.DB.prepare(
          `UPDATE shipsite_entitlements SET status=?, current_period_end=COALESCE(?, current_period_end), updated_at=?
           WHERE order_id=?`,
        ).bind(cancelAtEnd ? "canceled" : "active", periodEnd, nowIso(), order.id).run();
      }
    } else if (event.type === "charge.refunded") {
      const paymentId = object.payment_intent || object.id || "";
      const order = paymentId ? await findOrderByField(env, "payment_id", paymentId) : null;
      if (order) {
        await env.DB.prepare("UPDATE shipsite_pay_orders SET status='refunded', updated_at=? WHERE id=?")
          .bind(nowIso(), order.id).run();
        await env.DB.prepare("UPDATE shipsite_entitlements SET status='revoked', updated_at=? WHERE order_id=?")
          .bind(nowIso(), order.id).run();
        await recordPurchaseEvent(env, event, order, "refund");
      }
    } else {
      outcome = { received: true, ignored: true };
    }
  } catch {
    return json({ error: "fulfillment_failed" }, 503);
  }

  try {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO shipsite_pay_events (event_id, event_type, received_at) VALUES (?,?,?)",
    ).bind(event.id, String(event.type || "").slice(0, 80), nowIso()).run();
  } catch {
    /* dedupe insert failure does not undo a completed grant */
  }
  void mode;
  return json(outcome, 200);
}

async function recordPurchaseEvent(env, event, order, kind) {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      "INSERT INTO shipsite_events (name, path, props, created_at) VALUES (?,?,?,?)",
    ).bind(
      kind,
      "/api/pay/webhook",
      JSON.stringify({
        provider: "stripe",
        order_id: order.id,
        tier: order.tier_id,
        amount_usd: order.amount_usd,
        currency: "usd",
        event_type: event.type,
        ...(env.SHIPSITE_EVENT_VERSION ? { site_version_id: env.SHIPSITE_EVENT_VERSION } : {}),
      }),
      nowIso(),
    ).run();
  } catch {
    /* analytics is best effort */
  }
}

async function handlePortal(request, env) {
  const key = paymentKey(env);
  const user = await currentUser(request, env);
  const back = htmlPage(
    "Manage your plan",
    "Sign in on the site first, then open the billing portal from the account area to cancel or change your plan.",
    "/pricing/",
    "Back to pricing",
  );
  if (!key || !projectsConfigured(env) || !user || !env.DB) return back;
  let subscriptionId = "";
  try {
    const row = await env.DB.prepare(
      `SELECT subscription_id FROM shipsite_entitlements
       WHERE (user_sub=? OR user_email=?) AND status='active' AND subscription_id IS NOT NULL
       ORDER BY current_period_end DESC LIMIT 1`,
    ).bind(user.sub ? "user:" + user.sub : "", user.email).first();
    subscriptionId = row?.subscription_id || "";
  } catch {
    subscriptionId = "";
  }
  if (!subscriptionId) return back;
  const url = new URL(request.url);
  let result;
  try {
    result = await stripeFetch(key, "/billing_portal/sessions", {
      method: "POST",
      params: { customer: undefined, flow_data: undefined, return_url: `${url.origin}/pricing/` },
    });
  } catch {
    return back;
  }
  return result.data?.url
    ? new Response(null, { status: 303, headers: { Location: result.data.url, "Cache-Control": "no-store" } })
    : back;
}

async function handleContact(request, env) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_input" }, 400);
  }
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return json({ ok: false, error: "email_invalid" }, 400);
  }
  if (message.length < 2 || message.length > 5000) {
    return json({ ok: false, error: "message_invalid" }, 400);
  }
  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  const path = String(body.path || "/contact/").slice(0, 200);
  try {
    await env.DB.prepare("INSERT INTO shipsite_contact_messages (path, payload, created_at) VALUES (?,?,?)")
      .bind(path, JSON.stringify({ email, message, source: String(body.source || "contact-form").slice(0, 40) }), nowIso())
      .run();
    return json({ ok: true, stored: true });
  } catch {
    return json({ ok: false, error: "storage_unavailable" }, 503);
  }
}

const EVENT_NAMES = new Set([
  "page_view",
  "task_start",
  "task_complete",
  "task_error",
  "checkout_started",
  "cta_click",
  "paywall_shown",
  "price_view",
  "first_paid_use",
  "signup",
  "contact_submit",
]);

async function handleEvents(request, env) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ ok: true });
  }
  const name = String(body.name || "").slice(0, 60);
  if (!EVENT_NAMES.has(name)) return json({ ok: true, ignored: true });
  const path = String(body.path || "/").slice(0, 200);
  const rawProps = body.props && typeof body.props === "object" && !Array.isArray(body.props) ? body.props : {};
  const aggregate = !body.sid;
  const props = {};
  for (const [key, value] of Object.entries(rawProps)) {
    if (aggregate && (key === "sid" || key === "attempt_id" || key === "checkout_ref")) continue;
    if (["string", "number", "boolean"].includes(typeof value)) {
      props[key] = typeof value === "string" ? value.slice(0, 200) : value;
    }
  }
  if (!props.site_version_id && env.SHIPSITE_EVENT_VERSION) props.site_version_id = env.SHIPSITE_EVENT_VERSION;
  if (env.DB) {
    try {
      await env.DB.prepare("INSERT INTO shipsite_events (name, path, props, sid, created_at) VALUES (?,?,?,?,?)")
        .bind(name, path, JSON.stringify(props), aggregate ? null : String(body.sid).slice(0, 80), nowIso())
        .run();
    } catch {
      /* best effort */
    }
  }
  return json({ ok: true });
}

// ---------------------------------------------------------------------------
// Main router
// ---------------------------------------------------------------------------

export async function handleApi(request, env, ctx) {
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return null;
  }
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  if (!pathname.startsWith("/api/")) return null;

  // Platform kit modules own /api/auth/*, /api/session/* and /api/pay/relay.
  try {
    const authResponse = await handleShipsiteAuth(request, env, {});
    if (authResponse) return authResponse;
  } catch {
    /* fall through to the site's own routes */
  }
  try {
    const relayResponse = await handleShipsiteRelay(request, env, {
      projectId: env.SHIPSITE_PROJECT_ID || "",
      allowTestMode: paymentMode(env) !== "production",
      fulfill: async (event) => fulfillEvent(event, env),
    });
    if (relayResponse) return relayResponse;
  } catch {
    /* fall through */
  }

  const method = request.method.toUpperCase();

  try {
    // Auth fallback when the platform's sign-in bridge is not bound: the
    // account area still gets a valid answer (signed out, sign-in not ready).
    if (pathname === "/api/auth/config" && method === "GET") return json({ sign_in_ready: false }, 200);
    if (pathname === "/api/auth/me" && method === "GET") return json({ signedIn: false }, 401);
    if (pathname === "/api/auth/logout" && (method === "POST" || method === "GET")) return json({ ok: true }, 200);
    if (pathname === "/api/pay/plan" && method === "GET") return await handlePayPlan(env, request);
    if (pathname === "/api/pay/status" && method === "GET") return await handlePayStatus(env);
    if (pathname === "/api/pay/checkout" && (method === "GET" || method === "POST")) return await handleCheckout(request, env);
    if (pathname === "/api/pay/return" && method === "GET") return await handlePayReturn(request, env);
    if (pathname === "/api/pay/webhook" && method === "POST") return await handleWebhook(request, env);
    if (pathname === "/api/pay/portal" && method === "GET") return await handlePortal(request, env);
    if (pathname === "/api/entitlements" && method === "GET") return await handleEntitlements(env, request);
    if (pathname === "/api/batch/authorize" && method === "POST") return await handleBatchAuthorize(env, request);
    if (pathname === "/api/batch/consume" && method === "POST") return await handleBatchConsume(env, request);
    if (pathname === "/api/export/authorize" && method === "POST") return await handleExportAuthorize(env, request);
    if (pathname === "/api/export/consume" && method === "POST") return await handleExportConsume(env, request);
    if (pathname === "/api/templates" || pathname.startsWith("/api/templates/")) return await handleTemplates(request, env, pathname);
    if ((pathname === "/api/contact" || pathname === "/api/_site/contact") && method === "POST") return await handleContact(request, env);
    if ((pathname === "/api/_site/events" || pathname === "/api/events") && method === "POST") return await handleEvents(request, env);
    return json({ error: "not_found" }, 404);
  } catch {
    return json({ error: "internal_error" }, 500);
  }
}

// Shared fulfillment for relay-delivered signed Stripe events.
async function fulfillEvent(event, env) {
  if (!env.DB || !event || typeof event !== "object") return { received: false, error: "db_unavailable" };
  const object = event.data?.object || {};
  const type = String(event.type || "");
  try {
    if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
      const orderId = object.metadata?.order_id || object.client_reference_id || "";
      let order = await findOrderByField(env, "id", orderId);
      if (!order) order = await findOrderByField(env, "session_id", object.id);
      if (!order) return { received: true, ignored: true };
      const metaProject = object.metadata?.shipsite_project_id || "";
      if (metaProject && metaProject !== env.SHIPSITE_PROJECT_ID) return { received: false, error: "project_mismatch" };
      if (object.payment_status !== "paid" && object.payment_status !== "no_payment_required") {
        return { received: true, pending: true };
      }
      const sub = object.subscription && typeof object.subscription === "object" ? object.subscription : null;
      const periodEndSec = sub?.current_period_end;
      await grantEntitlement(env, order, {
        sessionId: object.id,
        subscriptionId: sub?.id || (typeof object.subscription === "string" ? object.subscription : null),
        paymentId: typeof object.payment_intent === "string" ? object.payment_intent : object.payment_intent?.id || null,
        periodEnd: typeof periodEndSec === "number" ? new Date(periodEndSec * 1000).toISOString() : null,
      });
      await recordPurchaseEvent(env, event, order, "purchase");
      return { received: true };
    }
    if (type === "invoice.paid") {
      const subscriptionId =
        typeof object.subscription === "string" ? object.subscription : object.subscription?.id || "";
      const order = subscriptionId ? await findOrderByField(env, "subscription_id", subscriptionId) : null;
      if (!order) return { received: true, ignored: true };
      const linePeriodEnd = object.lines?.data?.[0]?.period?.end;
      const periodEnd = typeof linePeriodEnd === "number" ? new Date(linePeriodEnd * 1000).toISOString() : null;
      await env.DB.prepare(
        `UPDATE shipsite_entitlements SET status='active', current_period_end=COALESCE(?, current_period_end), updated_at=?
         WHERE order_id=?`,
      ).bind(periodEnd, nowIso(), order.id).run();
      await env.DB.prepare("UPDATE shipsite_pay_orders SET status='paid', updated_at=? WHERE id=?")
        .bind(nowIso(), order.id).run();
      await recordPurchaseEvent(env, event, order, "purchase");
      return { received: true };
    }
    if (type === "customer.subscription.updated" || type === "customer.subscription.deleted") {
      const subscriptionId = object.id || "";
      const order = subscriptionId ? await findOrderByField(env, "subscription_id", subscriptionId) : null;
      if (!order) return { received: true, ignored: true };
      const cancelAtEnd = type === "customer.subscription.deleted" || object.status === "canceled";
      const periodEnd = typeof object.current_period_end === "number"
        ? new Date(object.current_period_end * 1000).toISOString()
        : null;
      await env.DB.prepare(
        `UPDATE shipsite_entitlements SET status=?, current_period_end=COALESCE(?, current_period_end), updated_at=?
         WHERE order_id=?`,
      ).bind(cancelAtEnd ? "canceled" : "active", periodEnd, nowIso(), order.id).run();
      return { received: true };
    }
    if (type === "charge.refunded") {
      const paymentId = object.payment_intent || object.id || "";
      const order = paymentId ? await findOrderByField(env, "payment_id", paymentId) : null;
      if (!order) return { received: true, ignored: true };
      await env.DB.prepare("UPDATE shipsite_pay_orders SET status='refunded', updated_at=? WHERE id=?")
        .bind(nowIso(), order.id).run();
      await env.DB.prepare("UPDATE shipsite_entitlements SET status='revoked', updated_at=? WHERE order_id=?")
        .bind(nowIso(), order.id).run();
      await recordPurchaseEvent(env, event, order, "refund");
      return { received: true };
    }
    return { received: true, ignored: true };
  } catch {
    return { received: false, error: "fulfillment_failed" };
  }
}

// Ensure tables exist lazily for routes that touch the DB on first call.
export async function ensureDb(env) {
  if (env.DB) await ensureSchema(env.DB);
}
