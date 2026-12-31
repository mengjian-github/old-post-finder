import type { ReactNode } from "react";
import type { PageContent } from "@/lib/content";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";

/** Inline copy: [label](/href) links and `code` spans. */
export function RichText({ text }: { text: string }) {
  const source = String(text ?? "");
  const parts = source.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/g).filter((p) => p !== "");
  const nodes: ReactNode[] = parts.map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = link[2];
      const external = /^https?:\/\//i.test(href);
      return (
        <a key={i} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {link[1]}
        </a>
      );
    }
    const code = /^`([^`]+)`$/.exec(part);
    if (code) return <code key={i}>{code[1]}</code>;
    return <span key={i}>{part}</span>;
  });
  return <>{nodes}</>;
}

type TableData = NonNullable<PageContent["sections"][number]["table"]>;

export function DataTable({ table, t }: { table: TableData; t: UiStrings }) {
  return (
    <>
      <div className="op-table-wrap">
        <table className="op-table">
          {table.caption ? <caption className="op-note" style={{ textAlign: "left", padding: "10px 14px 0" }}>{table.caption}</caption> : null}
          <thead>
            <tr>
              {table.columns.map((col, i) => (
                <th key={i} scope="col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r}>
                {row.cells.map((cell, c) => (
                  <td key={c}>
                    <RichText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt ? (
        <p className="op-note">
          <time dateTime={table.lastCheckedAt}>{formatMessage(t.lastChecked, { date: table.lastCheckedAt })}</time>
        </p>
      ) : null}
    </>
  );
}

/** Renders content.<key>.sections in array order, on the page's own system. */
export function Sections({ content, t, tone = true }: { content: PageContent; t: UiStrings; tone?: boolean }) {
  const hasFaq = (content.faq ?? []).length > 0;
  const sections = (content.sections ?? []).filter((s) => !(hasFaq && s.id === "faq"));
  return (
    <>
      {sections.map((s, index) => (
        <section key={s.id} id={s.id} className={`op-section${tone && index % 2 === 1 ? " op-section--tone" : ""}`} aria-labelledby={`${s.id}-h`}>
          <div className="op-section-inner">
            <h2 id={`${s.id}-h`} className="op-h2">
              {s.title}
            </h2>
            {s.body ? (
              <p className="op-p">
                <RichText text={s.body} />
              </p>
            ) : null}
            {s.steps && s.steps.length > 0 ? (
              <ol className="op-steps">
                {s.steps.map((step, i) => (
                  <li key={i} className="op-step">
                    <h3>{step.title}</h3>
                    <p>
                      <RichText text={step.body} />
                    </p>
                  </li>
                ))}
              </ol>
            ) : null}
            {s.items && s.items.length > 0 ? (
              <ul className="op-items">
                {s.items.map((item, i) => (
                  <li key={i} className="op-item">
                    <h3>{item.title}</h3>
                    <p>
                      <RichText text={item.body} />
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
            {s.table ? <DataTable table={s.table} t={t} /> : null}
            {s.image ? (
              <figure className="op-figure">
                <img src={s.image.src} alt={s.image.alt} loading="lazy" />
                {s.image.caption ? <figcaption className="op-note">{s.image.caption}</figcaption> : null}
              </figure>
            ) : null}
          </div>
        </section>
      ))}
    </>
  );
}

export function Faq({ content, t }: { content: PageContent; t: UiStrings }) {
  const faq = content.faq ?? [];
  if (faq.length === 0) return null;
  const section = (content.sections ?? []).find((s) => s.id === "faq");
  const heading = section?.title || t.faqHeading;
  return (
    <section id="faq" className="op-section" aria-labelledby="faq-h">
      <div className="op-section-inner">
        <h2 id="faq-h" className="op-h2">
          {heading}
        </h2>
        {section?.body ? (
          <p className="op-p">
            <RichText text={section.body} />
          </p>
        ) : null}
        <div className="op-faq">
          {faq.map((item, i) => (
            <details key={i} className="faq-row">
              <summary>{item.question}</summary>
              <p>
                <RichText text={item.answer} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing({ t, href = "#tool" }: { t: UiStrings; href?: string }) {
  return (
    <section className="op-closing" aria-labelledby="closing-h">
      <div className="op-closing-inner">
        <h2 id="closing-h">{t.closingHeading}</h2>
        <p>{t.closingBody}</p>
        <a className="op-btn op-btn-primary" href={href}>
          {t.backToTool}
        </a>
      </div>
    </section>
  );
}
