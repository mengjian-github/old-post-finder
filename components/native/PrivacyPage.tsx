import type { NativeRouteProps } from "./registry";
import { PageShell } from "@/components/site/SiteChrome";
import { Sections, Faq, RichText } from "./Sections";
import { uiStringsFor } from "@/lib/ui-strings";

export default function PrivacyPage({ content, config }: NativeRouteProps) {
  const language = config.language ?? "en";
  const t = uiStringsFor(language);
  return (
    <PageShell config={config} language={language}>
      <section className="ss-hero ss-hero-page">
        <div className="ss-wrap">
          <h1 className="ss-h1">{content.h1}</h1>
        </div>
      </section>
      <div className="ss-wrap ss-legal">
        {content.heroText ? (
          <p className="ss-lede">
            <RichText text={content.heroText} />
          </p>
        ) : null}
        <Sections content={content} t={t} />
        {content.faq && content.faq.length ? <Faq content={content} t={t} /> : null}
        <p className="ss-legal-back">
          <a href="/">Back to the search builder</a>
        </p>
      </div>
    </PageShell>
  );
}
