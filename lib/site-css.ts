export const siteCss = `
:root{
  --field:#7C0D22;--wine:#3B0710;--background:#F8EDEF;--surface:#FFFFFF;--surface-alt:#FBEDF0;
  --text:#17131A;--text-muted:#5A4A50;--accent:#A8142F;--on-accent:#FFFFFF;--line:#8E1128;--field-line:#6B5560;--radius-control:9px;
  --ink-soft:#5C4A50;--notready-fill:#C98A96;--notready-ink:#5A1622;--radius:14px;
  --display:"Besley",Georgia,"Times New Roman",serif;
  --body:"Karla","Helvetica Neue",Arial,sans-serif;
  --mono:ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;
  --gap:28px;--gap-lg:56px;
}
*{box-sizing:border-box}
html{color-scheme:light;scroll-behavior:smooth}
body{background:var(--background);color:var(--text);font-family:var(--body);font-size:17px;line-height:1.6;margin:0}
img{max-width:100%;height:auto}
a{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
a:hover{text-decoration-thickness:2px}
h1,h2,h3{font-family:var(--display);font-weight:700;letter-spacing:-0.01em;line-height:1.15;text-wrap:balance}
p{text-wrap:pretty}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.op-container{width:100%;max-width:1200px;margin:0 auto;padding:0}
/* inside <main> every block sits flush on the page's one content edge (frame.css sets the feature line) */
main .op-container,main .ss-wrap,main .ss-hero-inner,main .ss-tool-section,main .op-section-inner,main .lg-wrap,main .op-closing{max-width:none;margin-left:0;margin-right:0;padding-left:0;padding-right:0}
.ss-skip{position:fixed;left:16px;top:-120px;background:var(--surface);color:var(--text);padding:10px 16px;z-index:60;border-radius:0 0 8px 0}
.ss-skip:focus{top:8px}
/* header */
.ss-header{background:var(--field);color:#fff;position:relative;z-index:20}
.ss-header-inner{display:flex;align-items:center;gap:16px;min-height:64px;flex-wrap:nowrap}
.ss-brand{display:inline-flex;align-items:center;gap:10px;font-family:var(--display);font-weight:700;font-size:19px;color:#fff;text-decoration:none;min-width:0;flex:0 1 auto;line-height:1.15}
.ss-brand span{min-width:0;overflow-wrap:anywhere}
.ss-brand img{width:32px;height:32px;flex:none}
.ss-header a{color:#fff;text-decoration:none}
.ss-header a:hover{text-decoration:underline;text-underline-offset:4px}
.qnav{display:flex;align-items:center;gap:26px;margin-left:18px}
.qnav a,.qnav summary{font-weight:700;font-size:15.5px;color:#fff;text-decoration:none;cursor:pointer;padding:10px 0;display:inline-flex;align-items:center;min-height:44px}
.qnav a[aria-current="page"]{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}
.qnav details{position:relative}
.qnav summary{list-style:none}
.qnav summary::-webkit-details-marker{display:none}
.qnav summary::after{content:"";width:7px;height:7px;margin-left:6px;border-right:2px solid #fff;border-bottom:2px solid #fff;transform:rotate(45deg) translateY(-2px)}
.qnav-panel{position:absolute;top:100%;left:0;background:var(--surface);border-radius:10px;padding:8px;min-width:190px;border:1px solid var(--line);display:flex;flex-direction:column;z-index:30}
.ss-header .qnav-panel a{color:var(--text);padding:10px 12px;border-radius:8px;min-height:44px}
.ss-header .qnav-panel a:hover{background:var(--surface-alt);color:var(--accent);text-decoration:none}
.ss-header-actions{margin-left:auto;display:flex;align-items:center;gap:12px}
.ss-header-actions .ss-header-cta{background:#fff;color:var(--field);font-weight:700;padding:9px 16px;border-radius:9px;min-height:40px;display:inline-flex;align-items:center}
.ss-header-actions .ss-header-cta:hover{background:var(--surface-alt);text-decoration:none}
.cf-mobile-menu{display:none;margin-left:auto;position:relative}
.cf-mobile-menu summary{list-style:none;cursor:pointer;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;border:2px solid rgba(255,255,255,.75);border-radius:9px;color:#fff;font-weight:700;font-size:14px;padding:0 10px}
.cf-mobile-menu summary::-webkit-details-marker{display:none}
.cf-mobile-panel{position:absolute;right:0;top:calc(100% + 8px);background:var(--surface);border-radius:12px;padding:10px;min-width:220px;max-width:calc(100vw - 32px);box-sizing:border-box;display:flex;flex-direction:column;gap:2px;border:1px solid var(--line);z-index:40}
.cf-mobile-panel *{min-width:0}
.ss-header .cf-mobile-panel a,.cf-mobile-panel span{white-space:normal;overflow-wrap:anywhere}
.ss-header .cf-mobile-panel a{color:var(--text);padding:11px 12px;border-radius:8px;min-height:44px;display:flex;align-items:center;font-weight:700}
.ss-header .cf-mobile-panel a:hover{background:var(--surface-alt);text-decoration:none}
.cf-mobile-panel .cf-mobile-group{font-size:13px;font-weight:700;color:var(--ink-soft);padding:10px 12px 4px;text-transform:none}
@media (max-width:860px){
  .qnav,.ss-header-actions,.ss-header-account{display:none}
  .cf-mobile-menu{display:block}
}
/* hero */
.ss-hero{background:var(--field);color:#fff;padding:34px 0 72px}
.ss-hero-inner{max-width:1120px}
.ss-h1{font-size:clamp(30px,4.6vw,52px);margin:0;color:#fff;max-width:24ch}
.ss-hero--compact{padding:26px 0 56px}
.ss-hero--compact .ss-h1{font-size:clamp(26px,3.6vw,40px);max-width:30ch}
.ss-tool-section{max-width:1120px;margin:-44px auto 0;padding:0 20px;position:relative;z-index:5}
.ss-tool-card{background:var(--surface);border:2px solid var(--line);border-radius:var(--radius);padding:28px}
.ss-tool-more{background:var(--surface-alt);border-radius:10px;padding:4px 14px;margin-top:6px}
.ss-tool-more summary{font-weight:700;color:var(--text);cursor:pointer;min-height:44px;display:flex;align-items:center}
.ss-tool-more summary:hover{color:var(--accent)}
.ss-field-label{font-weight:700;color:var(--text);display:block;margin-bottom:6px;font-size:15px}
.ss-field-control{width:100%;background:#fff;border:2px solid var(--field-line);border-radius:9px;color:var(--text);font-family:var(--body);font-size:16px;min-height:46px;padding:9px 12px}
.ss-field-control:hover{border-color:var(--accent)}
.ss-field-control:focus-visible{outline:3px solid var(--accent);outline-offset:1px;border-color:var(--accent)}
.ss-field-control:disabled{background:#F3E9EB;border-color:#B79AA2;color:var(--ink-soft)}
.ss-field-control::placeholder{color:#7A6670}
.ss-primary{min-height:50px;background:var(--accent);color:var(--on-accent);border:2px solid var(--accent);border-radius:9px;font-family:var(--body);font-weight:700;font-size:16px;cursor:pointer;padding:0 22px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.ss-primary:hover{background:#8C1027;border-color:#8C1027}
.ss-primary:active{background:#750D21;border-color:#750D21}
.ss-primary[aria-disabled="true"],.ss-primary:disabled{background:var(--notready-fill);border-color:var(--notready-fill);color:var(--notready-ink)}
.ss-secondary{min-height:46px;display:inline-flex;align-items:center;justify-content:center;background:#fff;color:var(--text);border:2px solid var(--text);border-radius:9px;font-family:var(--body);font-weight:700;font-size:16px;text-decoration:none;cursor:pointer;padding:0 18px}
.ss-secondary:hover{background:var(--surface-alt);border-color:var(--accent);color:var(--accent)}
.ss-secondary:active{background:#F3DDE1}
.ss-lede{max-width:68ch;margin:34px 0 0;font-size:18px;color:var(--text);text-align:left}
/* sections */
.op-section{padding:40px 0}
.op-section--tone{background:var(--surface-alt)}
.op-section-inner{max-width:880px;margin:0;padding:0}
.op-h2{font-size:clamp(24px,2.8vw,32px);margin:0 0 14px}
.op-p{max-width:68ch;margin:0 0 16px}
.op-steps{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:18px}
.op-step h3,.op-item h3{font-size:19px;margin:0 0 4px}
.op-step p,.op-item p{margin:0;max-width:66ch;color:var(--text)}
.op-items{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:18px}
.op-figure{margin:22px 0 0}
.op-figure figcaption{margin-top:8px;color:var(--ink-soft);font-size:14.5px}
.op-note{color:var(--ink-soft);font-size:14.5px}
.op-table-wrap{overflow-x:auto;margin:22px 0 10px;border-radius:10px;background:var(--surface);max-width:100%}
.op-table{width:100%;border-collapse:collapse;font-size:15.5px}
.op-table th,.op-table td{padding:11px 14px;text-align:left;vertical-align:top;border-bottom:1px solid #EAD4D9}
.op-table th{background:var(--field);color:#fff;font-family:var(--body);font-weight:700;font-size:14.5px}
.op-table tr:last-child td{border-bottom:none}
.op-table td:first-child{font-weight:700}
.op-faq{display:grid;gap:10px;margin-top:18px}
.op-faq details{background:var(--surface);border-radius:10px;padding:2px 16px}
.op-faq summary{cursor:pointer;font-weight:700;min-height:48px;display:flex;align-items:center;font-size:17px}
.op-faq details[open] summary{color:var(--accent)}
.op-faq p{margin:0 0 14px;max-width:70ch}
.op-closing{margin:56px 0 0;padding:0 0 56px}
.op-closing-inner{background:var(--wine);color:#fff;border-radius:var(--radius);padding:34px;text-align:center;display:grid;gap:10px;justify-items:center}
.op-closing-inner h2{margin:0;font-size:clamp(24px,2.6vw,30px)}
.op-closing-inner p{margin:0;max-width:56ch;color:#FBEDF0}
.op-closing-inner .op-btn-primary{background:#fff;color:var(--field);border-color:#fff;margin-top:8px}
.op-closing-inner .op-btn-primary:hover{background:var(--surface-alt);border-color:var(--surface-alt)}
.op-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border-radius:9px;font-weight:700;text-decoration:none;font-size:16px}
.op-btn-primary{background:var(--accent);color:#fff;border:2px solid var(--accent)}
/* pricing */
.pp-toggle{display:inline-flex;background:var(--surface-alt);border:2px solid var(--line);border-radius:10px;padding:4px;gap:4px;margin:22px 0 0}
.pp-toggle button{appearance:none;border:none;background:transparent;font-family:var(--body);font-weight:700;font-size:15.5px;color:var(--text);padding:0 18px;min-height:44px;border-radius:7px;cursor:pointer}
.pp-toggle button:hover{background:#F3DDE1}
.pp-toggle button[aria-pressed="true"]{background:var(--field);color:#fff}
.pp-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:26px 0 0;align-items:stretch}
@media (max-width:980px){.pp-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:560px){.pp-grid{grid-template-columns:1fr}}
.pp-card{background:var(--surface);border-radius:var(--radius);padding:22px 18px;display:flex;flex-direction:column;gap:12px;border:2px solid transparent}
.pp-card--rec{border-color:var(--field)}
.pp-tag{align-self:flex-start;background:var(--field);color:#fff;font-size:13px;font-weight:700;padding:3px 10px;border-radius:999px}
.pp-name{font-family:var(--display);font-weight:700;font-size:21px;margin:0}
.pp-price{font-family:var(--display);font-weight:700;font-size:34px;line-height:1.05;margin:0}
.pp-price small{font-family:var(--body);font-weight:700;font-size:14.5px;color:var(--ink-soft)}
.pp-after{margin:0;color:var(--ink-soft);font-size:14px;min-height:20px}
.pp-list{list-style:disc;padding-left:20px;margin:0;display:grid;gap:6px;font-size:15.5px;flex:1}
.pp-cta{margin-top:6px;width:100%;text-align:center}
.pp-note{font-size:13.5px;color:var(--ink-soft);margin:0}
/* contact */
.ct-grid{display:grid;grid-template-columns:1.2fr .8fr;gap:28px;margin-top:8px}
@media (max-width:820px){.ct-grid{grid-template-columns:1fr}}
.ct-form{display:grid;gap:14px}
.ct-field label{display:block;margin-bottom:6px;font-weight:700;font-size:15px}
.ct-form textarea{min-height:150px;resize:vertical}
.ct-status{margin:0;min-height:24px;font-size:15px;color:var(--ink-soft)}
.ct-status[data-state="ok"]{color:#0F5C2E;font-weight:700}
.ct-status[data-state="error"]{color:var(--accent);font-weight:700}
.ct-aside{background:var(--surface-alt);border-radius:var(--radius);padding:22px;display:grid;gap:10px;align-content:start}
.ct-aside h2{font-size:21px;margin:0}
/* legal */
.lg-wrap{max-width:880px;margin:0;padding:0}
.lg-body{padding:36px 0 12px}
.lg-body section{padding:18px 0}
.lg-body h2{font-size:23px;margin:0 0 8px}
.lg-body p{margin:0 0 12px;max-width:70ch}
.lg-back{display:inline-flex;margin:8px 0 40px}
/* footer */
.ss-footer{background:var(--wine);color:#FBEDF0;margin-top:0;padding:44px 0 28px}
.ss-footer a{color:#FBEDF0;text-decoration:none}
.ss-footer a:hover{text-decoration:underline;text-underline-offset:4px}
.pp-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px}
.pp-was{color:var(--ink-soft);text-decoration:line-through;font-size:16px;font-weight:600;margin-left:4px}
.pp-limits{list-style:none;padding:0;margin:12px 0 16px;display:flex;flex-direction:column;gap:7px}
.pp-limits li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:14px;line-height:1.35}
.pp-lbl{color:var(--ink-soft)}
.pp-val{font-variant-numeric:tabular-nums;white-space:nowrap}
.ss-footer-inner{display:grid;grid-template-columns:1.2fr 2fr;gap:32px}
@media (max-width:720px){.ss-footer-inner{grid-template-columns:1fr}}
.ss-footer-groups{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
@media (max-width:560px){.ss-footer-groups{grid-template-columns:1fr;gap:18px}}
.ss-footer h2{font-size:16px;margin:0 0 10px;color:#fff;font-family:var(--body);font-weight:700}
.ss-footer ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.ss-footer li a{display:inline-flex;align-items:center;min-height:30px;font-size:15.5px}
.ss-footer-note{margin:26px 0 0;padding-top:18px;font-size:14px;color:#EBCFD5;max-width:90ch}
.ss-footer-brand{font-family:var(--display);font-weight:700;font-size:20px;color:#fff;display:inline-flex;align-items:center;gap:10px}
.ss-footer-brand img{width:28px;height:28px}
.ss-header a,.ss-footer a,.ss-brand,.ss-footer-brand,.op-btn,.ss-primary,.ss-secondary,.ss-skip,.pp-cta{text-decoration:none}
@media (max-width:560px){
  .op-container{padding:0 16px}
  .ss-tool-card{padding:16px}
  .ss-tool-section{margin-top:-36px;padding:0 14px}
  .op-table{font-size:14.5px}
}
`;
