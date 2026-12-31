"use client";

import { useEffect } from "react";
import siteConfig from "@/lib/site-config.json";

type PlausibleTags = { src?: string; domain?: string };
type AnalyticsTags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: PlausibleTags;
};

function appendScript(marker: string, src: string, setup?: (el: HTMLScriptElement) => void): void {
  if (document.querySelector(`script[data-shipsite-analytics="${marker}"]`)) return;
  const el = document.createElement("script");
  el.setAttribute("data-shipsite-analytics", marker);
  el.async = true;
  setup?.(el);
  el.src = src;
  document.head.appendChild(el);
}

export default function SiteAnalytics(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = (siteConfig as { analyticsTags?: AnalyticsTags }).analyticsTags;
    if (!tags) return;
    const w = window as unknown as Record<string, unknown>;

    if (typeof tags.gtm === "string" && tags.gtm) {
      w.dataLayer = (w.dataLayer as unknown[]) || [];
      (w.dataLayer as unknown[]).push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript("gtm", `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    if (typeof tags.ga4 === "string" && tags.ga4) {
      w.dataLayer = (w.dataLayer as unknown[]) || [];
      w.gtag = function gtag() {
        (w.dataLayer as unknown[]).push(arguments);
      };
      (w.gtag as (...args: unknown[]) => void)("js", new Date());
      (w.gtag as (...args: unknown[]) => void)("config", tags.ga4);
      appendScript("ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (typeof tags.clarity === "string" && tags.clarity) {
      w.clarity =
        w.clarity ||
        function clarity() {
          const existing = w.clarity as { q?: unknown[] };
          existing.q = existing.q || [];
          existing.q.push(arguments);
        };
      appendScript("clarity", `https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    if (typeof tags.cloudflare === "string" && tags.cloudflare) {
      appendScript("cloudflare", "https://static.cloudflareinsights.com/beacon.min.js", (el) => {
        el.setAttribute("data-cf-beacon", JSON.stringify({ token: tags.cloudflare }));
      });
    }

    const plausible = tags.plausible;
    if (plausible && typeof plausible.src === "string" && plausible.src) {
      let valid = false;
      try {
        valid = new URL(plausible.src).protocol === "https:";
      } catch {
        valid = false;
      }
      if (valid) {
        appendScript("plausible", plausible.src, (el) => {
          if (plausible.domain) el.setAttribute("data-domain", plausible.domain);
        });
      }
    }
  }, []);

  return null;
}
