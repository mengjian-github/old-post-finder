# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-12-31 · 首屏仪器卡到站为空：字段空、主按钮为 aria-disabled 未就绪态、查询纸条不预填查询与链接；样例只由卡内「Try a sample」填入。构建时「Open search on X」必须写成真实 https://x.com/search?q=… 并加 rel="noopener"（草稿里写作 #tool 只为过渲染门禁）。 — why: P32 与冻结文案要求；render_draft 拒绝外部链接，容易被误当成最终 href 保留下来。 (from run_093e965a-62a-design)
- 2026-12-31 · Old Post Finder 设计系统：深橄榄棕 #2A2718 场 + 一阶色块 #332F1E + 纸白仪器卡 #FAF6EE + 卡内深色查询纸条 #1F1B10；强调色 #B4DC4C 只用于主按钮、区间括号两端与查询串里的日期操作符（从不上纸面文字色）。字体 Instrument Sans（题名）/ Be Vietnam Pro（正文）/ IBM Plex Mono（仅字面查询串与链接）。 — why: 设计阶段定稿并通过 check_design 的 design_system/variant_defaults/visual_recipe，构建与后续改版以此为准，避免首屏与内页走形。 (from run_093e965a-62a-design)

## Product decisions
_(none yet)_

## Open issues
- 2026-12-31 · Old Post Finder (prj_8dd0f5e9-db2) live payments are not set up: the live Stripe account has 0 products/prices/coupons/promotion codes for this project, [env.production.vars] in wrangler.toml has no STRIPE_PRICE_* or STR — why: Re-verified 2027-01-01 on release ver_02b94248-19b: Stripe live scan (209 products/200 active, 252 prices, 41 coupons, 29 promo codes, 16 webhooks/15 enabled, 0 direct) found zero products/prices for prj_8dd0f5e9-db2; production GET /api/pay/status keysBound=false, ready=false, mode=live, products={}; PAYMENT_SECRET_KEY and STRIPE_PRICE_* unbound. Payment bindings (from run_55cac4a3-30e)

## Lessons
- 2026-12-31 · Old Post Finder 的设计阶段只完成了首页首屏草稿的源码自检（浏览器渲染在本阶段不可用，没有截图）。构建时必须以真实渲染核对 1440 与 390 两种宽度：页眉之下只有一行题名与一整块白色仪器卡，字段列与查询条带同卡；手机首屏内工具与主按钮可达、长链接折行、表格转带列名的行卡。 — why: 设计阶段的 render_draft 因浏览器额度不可用而未能出图，只有 self_check_draft 的源码结论（无发现），所以首屏的视觉与手机端位置没有被实测过。 (from run_8b980e46-379)
