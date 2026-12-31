"use client";

import { useEffect, useRef, useState } from "react";
import { buildQuery, normalizeHandle, parseQuery, type QueryInput } from "@/lib/tools";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";

export type QueryVariant = "home" | "date" | "finder";

type FieldKey = keyof QueryInput;
type FieldDef = {
  key: FieldKey;
  id: string;
  kind: "text" | "number" | "select";
  label: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
};

function fieldsFor(t: UiStrings): FieldDef[] {
  return [
    { key: "account", id: "account", kind: "text", label: t.qbAccount, placeholder: t.qbAccountPlaceholder },
    { key: "since", id: "since", kind: "text", label: t.qbSince, placeholder: t.qbDatePlaceholder },
    { key: "until", id: "until", kind: "text", label: t.qbUntil, placeholder: t.qbDatePlaceholder },
    { key: "keywords", id: "keywords", kind: "text", label: t.qbKeywords, placeholder: t.qbKeywordsPlaceholder },
    { key: "exactPhrase", id: "exact-phrase", kind: "text", label: t.qbExactPhrase, placeholder: t.qbExactPhrasePlaceholder },
    { key: "excludedWords", id: "excluded-words", kind: "text", label: t.qbExcludedWords, placeholder: t.qbExcludedWordsPlaceholder },
    { key: "minFaves", id: "min-faves", kind: "number", label: t.qbMinFaves },
    { key: "minRetweets", id: "min-retweets", kind: "number", label: t.qbMinRetweets },
    {
      key: "replies",
      id: "replies",
      kind: "select",
      label: t.qbReplies,
      options: [
        { value: "any", label: t.qbRepliesAny },
        { value: "exclude", label: t.qbRepliesExclude },
        { value: "only", label: t.qbRepliesOnly },
      ],
    },
    {
      key: "media",
      id: "media",
      kind: "select",
      label: t.qbMedia,
      options: [
        { value: "any", label: t.qbMediaAny },
        { value: "media", label: t.qbMediaOnly },
      ],
    },
  ];
}

const EMPTY: Record<FieldKey, string> = {
  account: "",
  keywords: "",
  exactPhrase: "",
  excludedWords: "",
  since: "",
  until: "",
  minFaves: "",
  minRetweets: "",
  replies: "any",
  media: "any",
};

type State = "idle" | "working" | "result" | "error";

export function QueryTool({
  t,
  variant = "home",
}: {
  t: UiStrings;
  variant?: QueryVariant;
  paidLine?: string;
}) {
  const all = fieldsFor(t);
  const order: Record<QueryVariant, string[]> = {
    home: ["account", "keywords", "exact-phrase", "excluded-words", "since", "until", "min-faves", "min-retweets", "replies", "media"],
    date: ["since", "until", "account", "keywords", "exact-phrase", "excluded-words", "min-faves", "min-retweets", "replies", "media"],
    finder: ["account", "since", "until", "keywords", "exact-phrase", "excluded-words", "min-faves", "min-retweets", "replies", "media"],
  };
  const ordered = order[variant].map((id) => all.find((f) => f.id === id)!).filter(Boolean);
  const [values, setValues] = useState<Record<FieldKey, string>>({ ...EMPTY });
  const [state, setState] = useState<State>("idle");
  const [result, setResult] = useState<{ query: string; searchUrl: string } | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const timer = useRef<number | null>(null);
  const prefilled = useRef(false);

  function setField(key: FieldKey, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (state === "result" || state === "error") {
      setState("idle");
      setCopied(false);
      setCopyError(false);
    }
  }

  function finish(input: Record<FieldKey, string>) {
    const res = buildQuery({
      account: input.account,
      keywords: input.keywords,
      exactPhrase: input.exactPhrase,
      excludedWords: input.excludedWords,
      since: input.since,
      until: input.until,
      minFaves: input.minFaves,
      minRetweets: input.minRetweets,
      replies: input.replies,
      media: input.media,
    });
    if (res.ok && !res.query) {
      setResult(null);
      setErrorKey("errEmpty");
      setState("error");
    } else if (res.ok) {
      setResult({ query: res.query, searchUrl: res.searchUrl });
      setErrorKey(null);
      setState("result");
    } else {
      setResult(null);
      setErrorKey(res.error.key);
      setState("error");
    }
  }

  function run() {
    setCopied(false);
    setCopyError(false);
    setState("working");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => finish(values), 30);
  }

  // A link can carry a written query (?q=...): read it back into the fields and,
  // when the link asks for it (?run=1), build it right away.
  useEffect(() => {
    if (prefilled.current) return;
    prefilled.current = true;
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("q");
    if (!raw) return;
    const parsed = parseQuery(raw);
    const next: Record<FieldKey, string> = { ...EMPTY };
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string") next[key as FieldKey] = value;
    }
    setValues(next);
    setResult(null);
    setErrorKey(null);
    setCopied(false);
    setCopyError(false);
    if (params.get("run") === "1") {
      setState("working");
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => finish(next), 30);
    }
  }, []);

  function applySample() {
    setValues({ ...EMPTY, account: t.qbSampleAccount, keywords: t.qbSampleKeywords, since: t.qbSampleSince, until: t.qbSampleUntil });
    setResult(null);
    setErrorKey(null);
    setCopied(false);
    setCopyError(false);
    setState("idle");
  }

  function clearAll() {
    setValues({ ...EMPTY });
    setState("idle");
    setResult(null);
    setErrorKey(null);
    setCopied(false);
    setCopyError(false);
  }

  async function copyQuery() {
    if (!result) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(result.query);
      } else {
        throw new Error("no clipboard");
      }
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  function errorText(key: string): string {
    switch (key) {
      case "errHandle":
        return t.errHandle;
      case "errNumber":
        return t.errNumber;
      case "errDateFormat":
        return t.errDateFormat;
      case "errDateOrder":
        return t.errDateOrder;
      case "errCopy":
        return t.qbCopyFailed;
      default:
        return t.qbEmptyQuery;
    }
  }

  const dateNote =
    values.since.trim() && values.until.trim() && state === "result"
      ? formatMessage(t.qbReadyDates, { since: values.since.trim(), untilInclusive: values.until.trim() })
      : "";

  const handleOk = normalizeHandle(values.account) !== null;

  return (
    <div
      className="op-capability"
      data-capability="query-builder"
      data-operation="tool-spec"
      data-state={state}
      data-variant={variant}
    >
      <div className="op-fields">
        {ordered.map((field) => {
          const fieldId = `qb-${field.id}`;
          return (
            <label key={field.id} className="op-field" htmlFor={fieldId}>
              <span className="op-label">{field.label}</span>
              {field.kind === "select" ? (
                <select
                  id={fieldId}
                  className="op-select"
                  data-tool-input={field.id}
                  value={values[field.key] ?? "any"}
                  onChange={(e) => setField(field.key, e.target.value)}
                >
                  {field.options!.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={fieldId}
                  className="op-input"
                  data-tool-input={field.id}
                  type={field.kind === "number" ? "number" : "text"}
                  inputMode={field.kind === "number" ? "numeric" : undefined}
                  min={field.kind === "number" ? 0 : undefined}
                  step={field.kind === "number" ? 1 : undefined}
                  placeholder={field.placeholder}
                  value={values[field.key] ?? ""}
                  onChange={(e) => setField(field.key, e.target.value)}
                  {...(field.id === "since" || field.id === "until" ? { autoComplete: "off", spellCheck: false } : {})}
                />
              )}
            </label>
          );
        })}
      </div>

      <div className="op-actions op-run">
        <button
          type="button"
          className="op-btn op-btn-primary"
          data-jtbd-action
          data-primary-action
          onClick={run}
          aria-busy={state === "working"}
        >
          {t.qbBuild}
        </button>
        <button type="button" className="op-quiet-link" onClick={applySample}>
          {t.qbSample}
        </button>
        <button type="button" className="op-quiet-link" onClick={clearAll}>
          {t.qbReset}
        </button>
      </div>
      <p className="op-note">{t.qbDateHint}</p>

      <div className="op-output" data-tool-output aria-live="polite">
        {state === "idle" ? <p className="op-status">{t.qbIdle}</p> : null}
        {state === "working" ? <p className="op-status">…</p> : null}
        {state === "error" && errorKey ? (
          <div className="op-result">
            <p className="op-error" role="alert">
              {errorText(errorKey)}
            </p>
          </div>
        ) : null}
        {state === "result" && result ? (
          <div className="op-result">
            <p className="op-label">{t.qbQueryLabel}</p>
            <code className="op-query">{result.query}</code>
            <p className="op-status">
              {t.qbReady} {dateNote}
            </p>
            <p className="op-label">{t.qbLinkLabel}</p>
            <a className="op-link" href={result.searchUrl} target="_blank" rel="noopener noreferrer">
              {result.searchUrl}
            </a>
            <div className="op-actions" style={{ marginTop: 4 }}>
              <a className="op-btn op-btn-primary" href={result.searchUrl} target="_blank" rel="noopener noreferrer">
                {t.qbOpenX}
              </a>
              <button
                type="button"
                className="op-btn op-btn-secondary"
                onClick={copyQuery}
                aria-label={copied ? t.qbCopied : t.qbCopy}
                {...(handleOk ? {} : { "data-no-handle": "true" })}
              >
                {copied ? t.qbCopied : t.qbCopy}
              </button>
            </div>
            {copyError ? (
              <p className="op-error" role="alert">
                {t.qbCopyFailed}
              </p>
            ) : null}
            <p className="op-note">{t.qbQueryPreviewNote}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
