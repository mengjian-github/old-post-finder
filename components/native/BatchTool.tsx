"use client";

import { useEffect, useRef, useState } from "react";
import { batchToCsv, buildBatch, type BatchResult } from "@/lib/tools";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";

type State = "idle" | "working" | "result" | "error";

const EMPTY = { accounts: "", firstYear: "", lastYear: "" };

export function BatchTool({ t }: { t: UiStrings }) {
  const [accounts, setAccounts] = useState(EMPTY.accounts);
  const [firstYear, setFirstYear] = useState(EMPTY.firstYear);
  const [lastYear, setLastYear] = useState(EMPTY.lastYear);
  const [state, setState] = useState<State>("idle");
  const [outcome, setOutcome] = useState<BatchResult | null>(null);
  const timer = useRef<number | null>(null);

  function applySample() {
    setAccounts(t.bbSampleAccounts);
    setFirstYear(t.bbSampleFirst);
    setLastYear(t.bbSampleLast);
    setState("idle");
    setOutcome(null);
  }

  function reset() {
    if (state === "result" || state === "error") {
      setState("idle");
      setOutcome(null);
    }
  }

  function compute() {
    if (timer.current) window.clearTimeout(timer.current);
    const res = buildBatch(accounts, firstYear, lastYear);
    if (res.ok && res.rows.length === 0) {
      setOutcome({ ok: false, rows: [], skipped: res.skipped, error: { key: "bbNeedAccounts" } });
      setState("error");
      return;
    }
    setOutcome(res);
    setState(res.ok ? "result" : "error");
  }

  function run() {
    setState("working");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(compute, 40);
  }

  // The rows are the tool's answer: show them as soon as the inputs can produce one.
  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    const ready = accounts.trim() !== "" && firstYear.trim() !== "" && lastYear.trim() !== "";
    if (!ready) {
      setState("idle");
      setOutcome(null);
      return;
    }
    setState("working");
    timer.current = window.setTimeout(compute, 40);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts, firstYear, lastYear]);

  function errorText(key: string): string {
    if (key === "bbNeedAccounts") return t.bbNeedAccounts;
    if (key === "errYearOrder") return t.errYearOrder;
    if (key === "errYearSpan") return t.errYearSpan;
    return t.errYearRange;
  }

  function exportCsv() {
    if (!outcome) return;
    const csv = batchToCsv(outcome.rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "old-post-finder-batch.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  const rows = outcome?.rows ?? [];
  const skipped = outcome?.skipped ?? [];

  return (
    <div
      className="op-capability"
      data-capability="batch-builder"
      data-operation="tool-spec"
      data-state={state}
    >
      <div className="op-fields">
        <label className="op-field op-field--wide" htmlFor="bb-accounts">
          <span className="op-label">{t.bbAccounts}</span>
          <textarea
            id="bb-accounts"
            className="op-textarea"
            data-tool-input="accounts"
            placeholder={t.bbAccountsPlaceholder}
            value={accounts}
            onChange={(e) => {
              setAccounts(e.target.value);
              reset();
            }}
          />
        </label>
        <label className="op-field" htmlFor="bb-first-year">
          <span className="op-label">{t.bbFirstYear}</span>
          <input
            id="bb-first-year"
            className="op-input"
            data-tool-input="first-year"
            type="number"
            inputMode="numeric"
            placeholder={t.bbYearPlaceholder}
            value={firstYear}
            onChange={(e) => {
              setFirstYear(e.target.value);
              reset();
            }}
          />
        </label>
        <label className="op-field" htmlFor="bb-last-year">
          <span className="op-label">{t.bbLastYear}</span>
          <input
            id="bb-last-year"
            className="op-input"
            data-tool-input="last-year"
            type="number"
            inputMode="numeric"
            placeholder={t.bbYearPlaceholder}
            value={lastYear}
            onChange={(e) => {
              setLastYear(e.target.value);
              reset();
            }}
          />
        </label>
      </div>

      <div className="op-actions">
        <button type="button" className={`op-btn ${state === "result" ? "op-btn-secondary" : "op-btn-primary"}`} data-jtbd-action data-primary-action onClick={run} aria-busy={state === "working"}>
          {t.bbBuild}
        </button>
        <button type="button" className="op-btn op-btn-secondary" onClick={applySample}>
          {t.bbSample}
        </button>
      </div>

      <div className="op-output" data-tool-output aria-live="polite">
        {state === "idle" ? <p className="op-status">{t.bbIdle}</p> : null}
        {state === "error" && outcome && !outcome.ok ? (
          <div className="op-result">
            <p className="op-error" role="alert">
              {errorText(outcome.error.key)}
            </p>
          </div>
        ) : null}
        {outcome && skipped.length > 0 && (state === "result" || state === "error") ? (
          <div className="op-result">
            <p className="op-label">{t.bbSkipped}</p>
            {skipped.map((row, i) => (
              <p key={i} className="op-error" role="status">
                {row.raw} — {row.reason || t.bbSkippedReason}
              </p>
            ))}
          </div>
        ) : null}
        {state === "result" && outcome && outcome.ok ? (
          <div className="op-result">
            <p className="op-label" role="status">
              {rows.length === 1 ? t.bbReady : formatMessage(t.bbReadyMany, { count: rows.length })}
            </p>
            <div className="op-table-wrap" style={{ marginTop: 10 }}>
              <table className="op-table">
                <thead>
                  <tr>
                    <th scope="col">{t.bbColumnsAccount}</th>
                    <th scope="col">{t.bbColumnsYear}</th>
                    <th scope="col">{t.bbColumnsQuery}</th>
                    <th scope="col">{t.bbColumnsLink}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <td>@{row.account}</td>
                      <td>{row.year}</td>
                      <td>
                        <code>{row.query}</code>
                      </td>
                      <td>
                        <a className="op-link" style={{ margin: 0 }} href={row.searchUrl} target="_blank" rel="noopener noreferrer">
                          {row.searchUrl}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="op-actions">
              <button type="button" className="op-btn op-btn-secondary" onClick={exportCsv}>
                {t.bbExportCsv}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
