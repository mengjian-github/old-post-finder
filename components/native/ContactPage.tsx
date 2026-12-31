import type { NativeRouteProps } from "./registry";
import { PageShell } from "@/components/site/SiteChrome";
import { Sections, Faq , RichText } from "./Sections";
import ContactForm from "./ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";

export default function ContactPage({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language ?? "en");
  return (
    <PageShell config={config} language={config.language ?? "en"}>
      <section className="ss-hero ss-hero-page">
        <div className="ss-wrap">
          <h1 className="ss-h1">{content.h1}</h1>
        </div>
      </section>
      <article className="ss-wrap">
        <div className="cf-layout">
          <div className="cf-copy">
            <p className="ss-lede"><RichText text={content.heroText} /></p>
            <ContactForm language={config.language ?? "en"} />
          </div>
          <aside className="cf-aside ss-band" aria-label="Other ways to reach us">
            <h2 className="ss-h3">Billing and refunds</h2>
            <p>
              Paid plans are billed through Stripe. Use the same form for a refund request within 14 days of your
              first charge — see the <a href="/refund/">refund policy</a> for what qualifies.
            </p>
            <h2 className="ss-h3">Before you write</h2>
            <p>
              Old Post Finder builds search links and never stores posts; if a search shows empty results on X, open{" "}
              <a href="/twitter-search-by-date/">Search by Date</a> and check that your end date is included.
            </p>
          </aside>
        </div>
        <Sections content={content} t={t} />
        {content.faq && content.faq.length ? <Faq content={content} t={t} /> : null}
      </article>
    </PageShell>
  );
}
