"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteCss } from "@/lib/site-css";
import { SiteEvents } from "@/components/SiteEvents";
import { AccountArea } from "@/components/AccountArea";

function words(language: string) {
  const t = uiStringsFor(language) as unknown as Record<string, string>;
  return {
    menu: t.navMenu || "Menu",
    mainNav: t.navPrimary || "Main",
    footerNav: t.footerGroupsLabel || "Footer",
    skip: t.skipToContent || "Skip to content",
    credit: t.shipsiteCredit || "Built with ShipSite",
  };
}

function isCurrent(href: string, current: string) {
  if (href === "/") return current === "/";
  const clean = href.replace(/\/$/, "");
  return current === clean || current.startsWith(clean + "/");
}

export function SiteHeader({
  config,
  language,
  currentPath,
}: {
  config: SiteConfig;
  language: string;
  currentPath?: string;
}) {
  const pathname = usePathname();
  const w = words(language);
  const current = currentPath ?? pathname ?? "/";
  const nav = config.nav ?? [];
  const groups = config.navGroups ?? [];

  return (
    <header className="ss-header">
      <div className="ss-header-inner op-container">
        <a className="ss-brand" href="/">
          {config.brandLogo ? <img src={config.brandLogo} alt="" width={32} height={32} /> : null}
          <span>{config.brandName}</span>
        </a>
        <nav className="qnav" aria-label={w.mainNav}>
          {nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={isCurrent(item.href, current) ? "page" : undefined}>
              {item.label}
            </a>
          ))}
          {groups.map((group) => (
            <details key={group.label}>
              <summary>{group.label}</summary>
              <div className="qnav-panel">
                {group.items.map((item) => (
                  <a key={item.href} href={item.href} aria-current={isCurrent(item.href, current) ? "page" : undefined}>
                    {item.label}
                  </a>
                ))}
              </div>
            </details>
          ))}
        </nav>
        <div className="ss-header-account"><AccountArea /></div>
        <details className="cf-mobile-menu">
          <summary aria-label={w.menu}>{w.menu}</summary>
          <div className="cf-mobile-panel">
            {nav.map((item) => (
              <a key={item.href} href={item.href} aria-current={isCurrent(item.href, current) ? "page" : undefined}>
                {item.label}
              </a>
            ))}
            {groups.map((group) => (
              <div key={group.label}>
                <div className="cf-mobile-group">{group.label}</div>
                {group.items.map((item) => (
                  <a key={item.href} href={item.href} aria-current={isCurrent(item.href, current) ? "page" : undefined}>
                    {item.label}
                  </a>
                ))}
              </div>
            ))}
            <AccountArea layout="list" />
          </div>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter({ config, language }: { config: SiteConfig; language: string }) {
  const w = words(language);
  const groups = config.footerGroups ?? [];
  return (
    <footer className="ss-footer">
      <div className="op-container">
        <div className="ss-footer-inner">
          <div>
            <a className="ss-footer-brand" href="/">
              {config.brandLogo ? <img src={config.brandLogo} alt="" width={28} height={28} /> : null}
              <span>{config.brandName}</span>
            </a>
          </div>
          <nav className="ss-footer-groups" aria-label={w.footerNav}>
            {groups.map((group) => (
              <div key={group.title}>
                <h2>{group.title}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        {config.footerNote ? <p className="ss-footer-note">{config.footerNote}</p> : null}
        <p className="ss-footer-note">
          <a href="https://shipsite.ai" target="_blank" rel="noopener noreferrer">
            {w.credit}
          </a>
        </p>
      </div>
    </footer>
  );
}

export function PageShell({
  config,
  language,
  currentPath,
  className,
  children,
}: {
  config: SiteConfig;
  language: string;
  currentPath?: string;
  className?: string;
  children: ReactNode;
}) {
  const w = words(language);
  return (
    <>
      <style>{siteCss}</style>
      <SiteEvents />
      <a className="ss-skip" href="#main">
        {w.skip}
      </a>
      <SiteHeader config={config} language={language} currentPath={currentPath} />
      <main id="main" className={className}>{children}</main>
      <SiteFooter config={config} language={language} />
    </>
  );
}
