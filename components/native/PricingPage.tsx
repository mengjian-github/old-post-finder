"use client";

import { useEffect, useState } from "react";
import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";
import { PageShell } from "@/components/site/SiteChrome";
import { Sections, Faq , RichText } from "./Sections";
import { ToolStyles } from "./ToolStyles";
import { uiStringsFor } from "@/lib/ui-strings";

type Row = { recordKey?: string; cells: string[] };

function money(cell: string): number | null {
  const m = cell.match(/\$([\d.,]+)/);
  if (!m) return null;
  return Number(m[1].replace(/,/g, ""));
}

function fmt(n: number): string {
  return "$" + (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.00$/, ""));
}

export default function PricingPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const t = uiStringsFor(config.language ?? "en");
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  // The checkout control is exported in markup; when the Worker reports keys
  // unbound after hydration it is replaced by a disabled state.
  const [checkoutReady, setCheckoutReady] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/pay/status", { headers: { accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (!alive) return;
        if (body && body.keysBound === true && body.ready !== false) setCheckoutReady(true);
        else setCheckoutReady(false);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const table = (content.sections ?? []).map((s) => s.table).find((x) => x && x.rows);
  const rows: Row[] = (table?.rows ?? []) as Row[];
  const row = (key: string) => rows.find((r) => r.recordKey === key)?.cells ?? null;

  const free = row("plan-free");
  const proM = row("plan-pro-monthly");
  const proY = row("plan-pro-yearly");
  const stuM = row("plan-studio-monthly");
  const stuY = row("plan-studio-yearly");
  const pass = row("plan-pass");

  function card(
    cells: string[] | null,
    periodKind: "monthly" | "yearly" | "onetime",
    product: string | null,
    cta: string,
    recommended?: boolean,
    monthlyCells?: string[] | null
  ) {
    if (!cells) return null;
    const name = (cells[0] ?? "").replace(/\s*\(yearly\)$/i, "");
    const priceCell = cells[1] ?? "";
    const amount = money(priceCell);
    const cols = table?.columns ?? [];
    let big = "";
    let per = "";
    let was = "";
    let sub = "";
    if (periodKind === "yearly" && amount !== null) {
      const monthly = Math.round((amount / 12) * 100) / 100;
      big = fmt(monthly);
      per = t.pricingPerMonth;
      const regMonthly = money((monthlyCells ?? [])[1] ?? "");
      const base = regMonthly && regMonthly > 0 ? regMonthly : null;
      const savePct = base ? Math.round((1 - amount / (base * 12)) * 100) : 0;
      sub =
        t.pricingBilledYearly.replace("{amount}", fmt(amount)) +
        (savePct > 0 ? " · " + t.pricingSave.replace("{percent}", String(savePct)) : "");
    } else if (amount !== null) {
      const intro = priceCell.match(/\(\$([\d.,]+) for your first month/i);
      if (intro) {
        big = fmt(Number(intro[1].replace(/,/g, "")));
        per = t.pricingPerMonth;
        was = fmt(amount);
        sub = t.pricingThen.replace("{amount}", fmt(amount)) + " · " + t.pricingNewCustomers;
      } else {
        big = fmt(amount);
        per = periodKind === "monthly" ? t.pricingPerMonth : "";
        sub = priceCell
          .replace(/\$\s?[\d.,]+/, "")
          .replace(/^[\s,;.\-]+/, "")
          .trim();
      }
    }
    if (product === null && (amount === null || amount === 0)) {
      big = "Free";
      per = "";
      sub = "";
    }
    const limits = cells.slice(2);
    return (
      <article
        key={name + periodKind}
        className={"pp-card" + (recommended ? " pp-card-rec" : "")}
        data-plan-card
        data-product={product ?? "free"}
        data-billing={periodKind}
      >
        <h3 className="pp-name">
          {name}
          {recommended ? <span className="pp-badge">{t.pricingRecommended}</span> : null}
        </h3>
        <p className="pp-price">
          <span className="pp-amount">{big}</span>
          {per ? <span className="pp-per">{per}</span> : null}
          {was ? <span className="pp-was">{was}</span> : null}
        </p>
        {sub ? <p className="pp-intro">{sub}</p> : null}
        <ul className="pp-limits">
          {limits.map((l, i) => (
            <li key={i}>
              <span className="pp-lbl">{cols[i + 2] ?? ""}</span>
              <strong className="pp-val">{l}</strong>
            </li>
          ))}
        </ul>
        {product ? (
          <a
            className={
              "ss-primary pp-cta" +
              (recommended ? "" : " pp-cta-alt") +
              (checkoutReady === false ? " pp-cta-off" : "")
            }
            href={`/api/pay/checkout?plan=${product}`}
            rel="nofollow"
            data-shipsite-checkout
            data-product={product}
            data-shipsite-cta
            data-shipsite-moment="page"
            data-shipsite-offer={product}
            aria-disabled={checkoutReady === false ? "true" : undefined}
            onClick={checkoutReady === false ? (e) => e.preventDefault() : undefined}
          >
            {cta}
          </a>
        ) : (
          <a className="ss-secondary pp-cta" href="/#tool">
            {cta}
          </a>
        )}
      </article>
    );
  }

  return (
    <PageShell config={config} language={config.language ?? "en"} className="ss-pricing-page">
      <ToolStyles />
      <section className="ss-hero ss-hero-page">
        <div className="ss-wrap op-container">
          <h1 className="ss-h1">{content.h1}</h1>
        </div>
      </section>

      <div className="ss-wrap op-container">
        {content.heroText ? (
          <p className="ss-lede" style={{ marginLeft: 0 }}>
            <RichText text={content.heroText} />
          </p>
        ) : null}

        <div className="pp-toggle" role="group" aria-label={t.pricingBillingLabel}>
          <button
            type="button"
            className={"pp-tab" + (period === "monthly" ? " pp-tab-on" : "")}
            aria-pressed={period === "monthly"}
            onClick={() => setPeriod("monthly")}
          >
            {t.pricingMonthly}
          </button>
          <button
            type="button"
            className={"pp-tab" + (period === "yearly" ? " pp-tab-on" : "")}
            aria-pressed={period === "yearly"}
            onClick={() => setPeriod("yearly")}
          >
            {t.pricingYearly}
          </button>
        </div>

        {checkoutReady === false ? <p className="pp-note">{t.checkoutPending}</p> : null}

        <div className="pp-grid" data-period="monthly" data-plan-set="monthly" hidden={period !== "monthly"}>
          {card(free, "monthly", null, t.pricingFreeCta)}
          {card(proM, "monthly", "pro", t.pricingProCta, true)}
          {card(stuM, "monthly", "studio", t.pricingStudioCta)}
        </div>
        <div className="pp-grid" data-period="yearly" data-plan-set="yearly" hidden={period !== "yearly"}>
          {card(free, "monthly", null, t.pricingFreeCta)}
          {card(proY, "yearly", "pro-annual", t.pricingProYearlyCta, true)}
          {card(stuY, "yearly", "studio-annual", t.pricingStudioYearlyCta)}
        </div>
        <div className="pp-grid pp-grid-single">{card(pass, "onetime", "batch-pass", t.pricingPassCta)}</div>

        <Sections content={content} t={t} />
        {content.faq && content.faq.length ? <Faq content={content} t={t} /> : null}
      </div>
    </PageShell>
  );
}
