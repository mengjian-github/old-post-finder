import type { PageContent } from "@/lib/content";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { PageShell } from "@/components/site/SiteChrome";
import { Sections, Faq, Closing, RichText } from "@/components/native/Sections";
import { QueryTool } from "@/components/native/QueryTool";
import { ToolStyles } from "@/components/native/ToolStyles";

export default function SearchOperatorsPage({ content, config }: { content: PageContent; config: SiteConfig }) {
  const language = config.language ?? "en";
  const t = uiStringsFor(language);
  return (
    <PageShell config={config} language={language} currentPath="/searchers-want-the-full-list/">
      <ToolStyles />
      <section className="ss-hero ss-hero--compact" aria-labelledby="page-title">
        <div className="op-container">
          <h1 id="page-title" className="ss-h1">
            {content.h1}
          </h1>
        </div>
      </section>
      <section id="tool" className="ss-tool-section" aria-label="X search query builder">
        <div className="ss-tool-card">
          <QueryTool t={t} variant="home" />
        </div>
      </section>
      {content.heroText ? (
        <p className="ss-lede op-container">
          <RichText text={content.heroText} />
        </p>
      ) : null}
      <Sections content={content} t={t} />
      <Faq content={content} t={t} />
      <Closing t={t} href="#tool" />
    </PageShell>
  );
}
