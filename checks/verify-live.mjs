// The site's own functional gate. Runs against SHIPSITE_URL in Chromium or WebKit.
// Drives every control a visitor can use on every page that carries a tool or form.
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/+$/, "");
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";

if (!BASE) {
  console.error("SHIPSITE_URL is not set");
  process.exit(2);
}

const engine = BROWSER === "webkit" ? webkit : chromium;

const controls = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];

function record(name, ok, detail) {
  controls.push({ name, ok: !!ok, detail: String(detail || "").slice(0, 160) });
}

function watch(page) {
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text() || "";
    if (/\[Report Only\]|report-only mode/i.test(text)) return;
    consoleErrors.push(`${page.url()} :: ${text.slice(0, 200)}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (!url.startsWith(BASE)) return;
    failedRequests.push(`${url} :: ${req.failure()?.errorText || "failed"}`);
  });
  page.on("response", (res) => {
    const url = res.url();
    if (!url.startsWith(BASE)) return;
    if (res.status() >= 400) failedRequests.push(`${url} :: HTTP ${res.status()}`);
  });
}

async function openPage(context, path, tag) {
  const page = await context.newPage();
  watch(page);
  const res = await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 45000 });
  if (!res || res.status() >= 400) {
    record(`${tag} page loads`, false, `${path} answered ${res ? res.status() : "no response"}`);
  } else {
    record(`${tag} page loads`, true, `${path} ${res.status()}`);
  }
  await page.waitForTimeout(400);
  return page;
}

async function checkOverflow(page, tag, width) {
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  const ok = sw <= width + 1;
  if (!ok) overflow.push(`${tag}@${width}: scrollWidth ${sw}`);
  record(`${tag} no horizontal overflow`, ok, `scrollWidth ${sw} vs ${width}`);
}

// Fill every text/number input of the first tool root and press its primary action.
async function driveQueryTool(page, tag, values) {
  const root = page.locator('[data-capability="query-builder"]').first();
  if ((await root.count()) === 0) {
    record(`${tag} tool root present`, false, "no [data-capability=query-builder]");
    return;
  }
  record(`${tag} tool root present`, true, "found");
  for (const [id, value] of Object.entries(values)) {
    const input = page.locator(`[data-tool-input="${id}"]`).first();
    if ((await input.count()) === 0) {
      record(`${tag} input ${id}`, false, "missing");
      continue;
    }
    await input.fill(String(value));
    record(`${tag} input ${id}`, true, `filled ${value}`);
  }
  const primary = page.locator("[data-primary-action]").first();
  if ((await primary.count()) === 0) {
    record(`${tag} primary action`, false, "missing [data-primary-action]");
    return;
  }
  await primary.click();
  await page.waitForFunction(
    () => {
      const root = document.querySelector('[data-capability="query-builder"]');
      if (!root) return false;
      const state = root.getAttribute("data-state");
      if (state === "result") return true;
      const out = root.querySelector("[data-tool-output]");
      return !!out && out.textContent.trim().length > 30;
    },
    null,
    { timeout: 15000 },
  );
  const output = await root.locator("[data-tool-output]").first().innerText();
  record(`${tag} produces result`, output.trim().length > 20, output.replace(/\s+/g, " ").slice(0, 120));
  return output;
}

async function runDesktop() {
  const browser = await engine.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  // ---- Home: query builder ----
  const home = await openPage(context, "/", "home");
  const out = await driveQueryTool(home, "home query", {
    account: "nasa",
    keywords: "wildfire",
    since: "2025-01-01",
    until: "2025-01-31",
  });
  const q = out || "";
  const expectedBits = ["wildfire", "from:nasa", "since:2025-01-01", "until:2025-02-01"];
  for (const bit of expectedBits) {
    record(`home query contains ${bit}`, q.includes(bit), q.replace(/\s+/g, " ").slice(0, 120));
  }
  record(
    "home query opens x.com search",
    /x\.com\/search\?q=/.test(await home.locator('[data-tool-output] a').first().getAttribute("href").catch(() => "") || ""),
    "search link",
  );

  // Copy control (clipboard may be unavailable; both paths must answer visibly).
  const copyBtn = home.locator('[data-tool-output] button').first();
  if ((await copyBtn.count()) > 0) {
    await copyBtn.click();
    await home.waitForTimeout(300);
    const label = (await copyBtn.innerText({ timeout: 5000 }).catch(() => "")).trim();
    const state = await home.locator('[data-capability="query-builder"]').first().getAttribute("data-state");
    record(
      "home copy answers",
      label.length > 0 && (state === "result" || state === "error"),
      `label "${label.slice(0, 40)}" state ${state}`,
    );
  } else {
    record("home copy answers", false, "copy button missing");
  }

  // Sample action fills the inputs and reset clears them again.
  const sampleBtn = home.locator("button", { hasText: /sample/i }).first();
  if ((await sampleBtn.count()) > 0) {
    await sampleBtn.click();
    await home.waitForTimeout(200);
    const filled = await home.locator('[data-tool-input="account"]').first().inputValue();
    record("home sample fills inputs", filled.length > 0, `account ${filled}`);
    await sampleBtn.click();
  }
  const resetBtn = home.locator("button", { hasText: /(reset|clear)/i }).first();
  if ((await resetBtn.count()) > 0) {
    await resetBtn.click();
    await home.waitForTimeout(200);
    const after = await home.locator('[data-tool-input="account"]').first().inputValue();
    record("home reset clears inputs", after === "", `account "${after}"`);
  }

  // Empty input must answer with a visible error, never a blank result.
  await home.locator("[data-primary-action]").first().click();
  await home.waitForTimeout(400);
  const emptyState = await home.locator('[data-capability="query-builder"]').first().getAttribute("data-state");
  const emptyOut = (await home.locator("[data-tool-output]").first().innerText()).trim();
  record("home empty query explains itself", emptyState === "error" && emptyOut.length > 5, `${emptyState} "${emptyOut.slice(0, 60)}"`);

  // Invalid handle must answer with an error beside the field.
  await home.locator('[data-tool-input="account"]').first().fill("bad handle!!");
  await home.locator("[data-primary-action]").first().click();
  await home.waitForTimeout(400);
  const badState = await home.locator('[data-capability="query-builder"]').first().getAttribute("data-state");
  record("home invalid handle rejected", badState === "error", `state ${badState}`);

  await checkOverflow(home, "home", 1440);
  await home.close();

  // ---- /twitter-search-by-date/ ----
  const datePage = await openPage(context, "/twitter-search-by-date/", "search-by-date");
  const dateOut = await driveQueryTool(datePage, "date query", {
    since: "2024-03-01",
    until: "2024-03-31",
    keywords: "eclipse",
  });
  record("date query has since", (dateOut || "").includes("since:2024-03-01"), (dateOut || "").slice(0, 80));
  record("date query has until next day", (dateOut || "").includes("until:2024-04-01"), (dateOut || "").slice(0, 80));
  await checkOverflow(datePage, "search-by-date", 1440);
  await datePage.close();

  // ---- /old-tweet-finder/ ----
  const finder = await openPage(context, "/old-tweet-finder/", "old-tweet-finder");
  const finderOut = await driveQueryTool(finder, "finder query", {
    account: "nasa",
    since: "2020-01-01",
    until: "2020-12-31",
  });
  record("finder query has from:", (finderOut || "").includes("from:nasa"), (finderOut || "").slice(0, 80));

  // Batch builder, if present: fill its inputs and press its primary action.
  const batchRoot = finder.locator('[data-capability="batch-builder"]').first();
  if ((await batchRoot.count()) > 0) {
    record("batch tool root present", true, "found");
    const batchText = batchRoot.locator('input[type="text"], input:not([type]), textarea').first();
    if ((await batchText.count()) > 0) {
      await batchText.fill("nasa");
      record("batch accepts accounts", true, "filled nasa");
    }
    const batchPrimary = batchRoot.locator("[data-primary-action]").first();
    if ((await batchPrimary.count()) > 0) {
      await batchPrimary.click();
      await finder.waitForTimeout(600);
      const batchOut = (await batchRoot.innerText()).trim();
      record("batch produces rows", batchOut.length > 40, batchOut.replace(/\s+/g, " ").slice(0, 120));
    } else {
      record("batch produces rows", false, "no primary action inside batch root");
    }
  } else {
    record("batch tool root present", false, "not found on /old-tweet-finder/");
  }
  await checkOverflow(finder, "old-tweet-finder", 1440);
  await finder.close();

  // ---- /pricing/ ----
  const pricing = await openPage(context, "/pricing/", "pricing");
  const planCards = await pricing.locator("[data-plan-card], [data-product], [data-shipsite-plan]").count();
  record("pricing shows plan cards", planCards > 0, `${planCards} plan-marked elements`);
  const yearlyToggle = pricing.locator("button", { hasText: /annual|year/i }).first();
  if ((await yearlyToggle.count()) > 0) {
    await yearlyToggle.click();
    await pricing.waitForTimeout(200);
    const yearlyVisible = await pricing.locator('[data-billing="yearly"], [data-plan-set="yearly"]').first().isVisible().catch(() => false);
    record("pricing annual toggle switches the cards", yearlyVisible, `yearly set visible: ${yearlyVisible}`);
    const monthlyToggle = pricing.locator("button", { hasText: /month/i }).first();
    if ((await monthlyToggle.count()) > 0) {
      await monthlyToggle.click();
      await pricing.waitForTimeout(200);
    }
  } else {
    record("pricing annual toggle switches the cards", false, "no annual toggle button");
  }
  await checkOverflow(pricing, "pricing", 1440);
  await pricing.close();

  // ---- /contact/ ----
  const contact = await openPage(context, "/contact/", "contact");
  const form = contact.locator("form[data-shipsite-contact]").first();
  if ((await form.count()) === 0) {
    record("contact form present", false, "no form[data-shipsite-contact]");
  } else {
    record("contact form present", true, "found");
    await contact.locator('form[data-shipsite-contact] input[type="email"]').first().fill("visitor@example.com");
    await contact.locator('form[data-shipsite-contact] textarea[name="message"]').first().fill(
      "Automated verify-live message: checking that the contact form stores and answers.",
    );
    await contact.locator('form[data-shipsite-contact] button[type="submit"], form[data-shipsite-contact] button').first().click();
    await contact.waitForFunction(
      () => {
        const el = document.querySelector("[data-shipsite-status]");
        return !!el && el.textContent.trim().length > 0;
      },
      null,
      { timeout: 15000 },
    ).catch(() => {});
    const status = (await contact.locator("[data-shipsite-status]").first().innerText()).trim();
    record("contact form answers in its status line", status.length > 0, status.slice(0, 120));
  }
  await checkOverflow(contact, "contact", 1440);
  await contact.close();

  // ---- legal + cookies + refund pages ----
  for (const [path, tag] of [
    ["/privacy/", "privacy"],
    ["/terms/", "terms"],
    ["/cookies/", "cookies"],
    ["/refund/", "refund"],
  ]) {
    const page = await openPage(context, path, tag);
    const h1 = await page.locator("h1").first().innerText().catch(() => "");
    record(`${tag} has h1`, h1.trim().length > 0, h1.trim().slice(0, 80));
    await checkOverflow(page, tag, 1440);
    await page.close();
  }

  await context.close();
  await browser.close();
}

async function runPhone() {
  const browser = await engine.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  if (BROWSER === "chromium") {
    await context.addInitScript(() => {
      delete Navigator.prototype.gpu;
    });
  }
  const home = await openPage(context, "/", "phone home");
  const out = await driveQueryTool(home, "phone query", {
    account: "nasa",
    keywords: "wildfire",
    since: "2025-01-01",
    until: "2025-01-31",
  });
  record("phone query result", (out || "").includes("from:nasa"), (out || "").replace(/\s+/g, " ").slice(0, 100));
  await checkOverflow(home, "phone home", 390);
  await home.close();

  // Header menu at 390 wide: the drawer opens and lists the site's pages.
  const home2 = await openPage(context, "/", "phone menu page");
  const menuBtn = home2.locator(".cf-mobile-menu summary").first();
  if ((await menuBtn.count()) > 0) {
    await menuBtn.click();
    await home2.waitForTimeout(250);
    const opened = await home2.locator("header nav a, header [role=menu] a, header a").count();
    record("phone menu opens", opened >= 3, `${opened} header links after press`);
  } else {
    record("phone menu opens", false, "no header button");
  }
  await home2.close();

  const pricing = await openPage(context, "/pricing/", "phone pricing");
  await checkOverflow(pricing, "phone pricing", 390);
  await pricing.close();

  await context.close();
  await browser.close();
}

let fatal = null;
try {
  await runDesktop();
  await runPhone();
} catch (err) {
  fatal = err;
  record("script ran to completion", false, String(err && err.stack ? err.stack : err).slice(0, 300));
}

const ok =
  !fatal &&
  controls.every((c) => c.ok) &&
  overflow.length === 0 &&
  consoleErrors.length === 0 &&
  failedRequests.length === 0;

console.log(
  "VERIFY_LIVE " +
    JSON.stringify({
      controls,
      overflow,
      consoleErrors,
      failedRequests,
    }),
);

process.exit(ok ? 0 : 1);
