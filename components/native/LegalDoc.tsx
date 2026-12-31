import type { NativeRouteProps } from "./registry";
import { PageShell } from "@/components/site/SiteChrome";
import { Sections , RichText } from "./Sections";
import { uiStringsFor } from "@/lib/ui-strings";

export default function LegalDoc({ content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language ?? "en");
  return (
    <PageShell config={config} language={config.language ?? "en"}>
      <section className="ss-hero ss-hero-page">
        <div className="ss-wrap">
          <h1 className="ss-h1">{content.h1}</h1>
        </div>
      </section>
      <div className="ss-wrap ss-legal">
        {content.heroText ? <p className="ss-lede"><RichText text={content.heroText} /></p> : null}
        <Sections content={content} t={t} />
        <p className="ss-legal-back">
          <a href="/">Back to the search builder</a>
        </p>
      </div>
    </PageShell>
  );
}
