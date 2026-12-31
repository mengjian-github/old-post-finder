export function ToolStyles() {
  return (
    <style>{`
.op-container{width:100%;max-width:1200px;margin:0 auto;padding:0}
.op-capability{display:flex;flex-direction:column;gap:16px;font-family:var(--body);color:var(--text)}
.op-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}
.op-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.op-field--wide{grid-column:1 / -1}
.op-label{font-family:var(--body);font-weight:700;font-size:14px;color:var(--ink-soft);line-height:1.3}
.op-input,.op-select,.op-textarea{box-sizing:border-box;width:100%;min-height:50px;padding:10px 12px;background:#fff;border:2px solid var(--field-line);border-radius:9px;color:var(--text);font-family:var(--body);font-size:16px;line-height:1.4}
.op-textarea{min-height:96px;resize:vertical}
.op-input:hover,.op-select:hover,.op-textarea:hover{border-color:var(--accent)}
.op-input:focus-visible,.op-select:focus-visible,.op-textarea:focus-visible{outline:3px solid var(--accent);outline-offset:1px;border-color:var(--accent)}
.op-input::placeholder,.op-textarea::placeholder{color:#7A6670}
.op-select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--text) 50%),linear-gradient(135deg,var(--text) 50%,transparent 50%);background-position:calc(100% - 18px) 50%,calc(100% - 12px) 50%;background-size:6px 6px,6px 6px;background-repeat:no-repeat;padding-right:36px}
.op-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.op-run{gap:8px 18px}
.op-run .op-btn-primary{flex:1 1 100%;min-height:56px;font-size:18px}
.op-quiet-link{box-sizing:border-box;display:inline-flex;align-items:center;min-height:24px;padding:0;background:none;border:none;font-family:var(--body);font-weight:600;font-size:15px;color:var(--text);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.op-quiet-link:hover{color:var(--accent)}
.op-quiet-link:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.op-btn{box-sizing:border-box;min-height:48px;padding:10px 20px;border-radius:9px;font-family:var(--body);font-weight:700;font-size:16px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.op-btn-primary{background:var(--accent);color:var(--on-accent);border:2px solid var(--accent)}
.op-btn-primary:hover{background:#8C1027;border-color:#8C1027}
.op-btn-primary:active{background:#750D21;border-color:#750D21}
.op-btn-primary:focus-visible{outline:3px solid var(--text);outline-offset:2px}
.op-btn-primary[aria-disabled="true"]{background:var(--notready-fill);border-color:var(--notready-fill);color:var(--notready-ink)}
.op-btn-secondary{background:#fff;color:var(--text);border:2px solid var(--text)}
.op-btn-secondary:hover{background:var(--surface-alt);border-color:var(--accent);color:var(--accent)}
.op-btn-secondary:active{background:#F3DDE1}
.op-btn-secondary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.op-note{font-size:14px;color:var(--ink-soft);margin:0}
.op-status{font-size:15px;color:var(--ink-soft);margin:0}
.op-output{display:flex;flex-direction:column;gap:10px}
.op-result{display:flex;flex-direction:column;gap:10px;padding-top:4px}
.op-query{font-family:var(--mono);font-size:15px;line-height:1.5;word-break:break-word;background:var(--surface-alt);border-radius:10px;padding:12px 14px;color:var(--text);margin:0}
.op-link{color:var(--accent);word-break:break-all;font-family:var(--mono);font-size:14px}
.op-error{font-size:15px;font-weight:700;color:var(--accent);margin:0}
.op-table-wrap{overflow-x:auto;max-width:100%}
.op-table{width:100%;border-collapse:collapse;font-size:15px}
.op-table th,.op-table td{text-align:left;padding:8px 10px;vertical-align:top}
.op-table th{font-weight:700;color:var(--ink-soft);background:var(--surface-alt)}
.op-table code{font-family:var(--mono);font-size:13px;word-break:break-word}
.ss-tool-section{max-width:1160px;margin:24px auto 0;padding:0 20px}
.ss-tool-card{background:#fff;border:2px solid var(--line);border-radius:var(--radius);padding:28px}
.ss-hero--compact{padding:20px 0 8px;background:transparent;color:var(--text)}
.ss-hero--compact .ss-h1{color:var(--text);margin:0;font-size:clamp(26px,3vw,36px);line-height:1.15}
.ss-lede{max-width:75ch;margin:18px 0 0;color:var(--ink-soft);font-size:17px;line-height:1.55}
.ss-hero-page{padding:28px 0 6px;background:transparent;color:var(--text)}
.ss-hero-page .ss-h1{color:var(--text);margin:0;font-size:clamp(26px,2.9vw,36px);line-height:1.12;max-width:none}

/* Pricing */
.pp-toggle{display:inline-flex;gap:6px;padding:4px;background:var(--surface-alt);border-radius:12px;margin:18px 0 22px}
.pp-tab{min-height:44px;padding:8px 18px;border-radius:9px;border:2px solid transparent;background:transparent;color:var(--text);font-family:var(--body);font-weight:700;font-size:15px;cursor:pointer}
.pp-tab:hover{border-color:var(--accent);color:var(--accent)}
.pp-tab:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.pp-tab-on,.pp-tab-on:hover{background:var(--ai, var(--accent));background:var(--accent);color:var(--on-accent);border-color:var(--accent)}
.pp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:stretch}
.pp-grid[hidden]{display:none}
.pp-grid-single{grid-template-columns:minmax(0,1fr);margin-top:18px;max-width:420px}
.pp-card{display:flex;flex-direction:column;gap:12px;background:#fff;border:2px solid var(--line);border-radius:var(--radius);padding:22px;min-width:0}
.pp-card-rec{border-color:var(--accent);background:var(--surface-alt)}
.pp-badge{margin-left:8px;padding:3px 9px;border-radius:999px;background:var(--accent);color:var(--on-accent);font-family:var(--body);font-size:13px;font-weight:700;vertical-align:middle;white-space:nowrap;display:inline-block}
.pp-name{margin:0;font-size:22px;line-height:1.2}
.pp-price{display:flex;align-items:baseline;gap:6px;margin:0;flex-wrap:wrap}
.pp-amount{font-family:var(--display);font-size:36px;font-weight:700;line-height:1;color:var(--text)}
.pp-per{font-size:15px;color:var(--ink-soft)}
.pp-intro{margin:0;font-size:14px;color:var(--ink-soft);line-height:1.45}
.pp-limits{list-style:disc;padding-left:20px;margin:0;display:flex;flex-direction:column;gap:8px;font-size:15px;line-height:1.45;color:var(--text)}
.pp-limits li::marker{color:var(--accent)}
.pp-cta{margin-top:auto;width:100%;justify-content:center;text-align:center}
.pp-cta-alt{background:#fff;color:var(--text);border:2px solid var(--text)}
.pp-cta-alt:hover{background:var(--surface-alt);border-color:var(--accent);color:var(--accent)}
@media (max-width:860px){
  .op-container{padding:0 16px}
  .op-fields{grid-template-columns:minmax(0,1fr)}
  .ss-tool-card{padding:16px}
  .ss-tool-section{padding:0 14px;margin-top:16px}
  .pp-grid{grid-template-columns:minmax(0,1fr)}
  .pp-grid-single{max-width:none}
}
`}</style>
  );
}
