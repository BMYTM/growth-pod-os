// ===== Growth Pod OS — UI =====
const KEY = 'growth-pod-os-v1';
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || SEED(); } catch (e) { S = SEED(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: keep in memory */ } };

// ---------- helpers ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const thb = (x) => {
  if (x === Infinity) return 'n/a';
  const neg = x < 0; const a = Math.abs(x);
  const s = a >= 1e6 ? (a / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'm' : a >= 1000 ? Math.round(a / 1000) + 'k' : Math.round(a).toString();
  return (neg ? '−' : '') + 'THB ' + s;
};
const pct = (x, d = 1) => (x * 100).toFixed(d).replace(/\.0$/, '') + '%';
const n1 = (x) => (Number.isFinite(x) ? (Math.round(x * 10) / 10).toString() : '∞');
const getP = (p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), S);
const setP = (p, v) => { const ks = p.split('.'); const last = ks.pop(); const o = ks.reduce((o, k) => o[k], S); o[last] = v; };
const inp = (path, type = 'num', attrs = '') => {
  const v = getP(path);
  if (type === 'bool') return `<input type="checkbox" data-k="${path}" data-t="bool" ${v ? 'checked' : ''} ${attrs}>`;
  if (type === 'pct') return `<span class="pctwrap"><input type="number" step="0.1" data-k="${path}" data-t="pct" value="${Math.round(v * 1000) / 10}" ${attrs}>%</span>`;
  if (type === 'num') return `<input type="number" data-k="${path}" data-t="num" value="${v}" ${attrs}>`;
  if (type.startsWith('sel:')) return `<select data-k="${path}" data-t="text" ${attrs}>${type.slice(4).split('|').map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  return `<input type="text" data-k="${path}" data-t="text" value="${esc(v)}" ${attrs}>`;
};
const card = (title, body, cls = '') => `<section class="card ${cls}">${title ? `<h3>${title}</h3>` : ''}${body}</section>`;
const plain = (html) => `<div class="plain"><b>In plain words:</b> ${html}</div>`;
const badge = (ok, yes = 'PASS', no = 'FAIL') => `<span class="badge ${ok ? 'ok' : 'bad'}">${ok ? yes : no}</span>`;
const kpi = (label, value, sub = '', cls = '') => `<div class="kpi ${cls}"><div class="kv">${value}</div><div class="kl">${label}</div>${sub ? `<div class="ks">${sub}</div>` : ''}</div>`;
const table = (heads, rows, cls = '') => `<div class="tw"><table class="${cls}"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const log = (agent, summary) => { S.agentLog.unshift({ t: new Date().toLocaleString(), agent, summary }); S.agentLog = S.agentLog.slice(0, 50); };

// In-page dialog (browser prompt/confirm are blocked in some sandboxes)
function ask(msg, def, withInput = true, big = false) {
  return new Promise((res) => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="mbox"><p>${esc(msg)}</p>${withInput ? (big ? `<textarea rows="10">${esc(def || '')}</textarea>` : `<input type="text" value="${esc(def || '')}">`) : ''}<div class="row"><button class="run" data-ok>OK</button>${big ? '<button data-copy>Copy</button>' : ''}<button data-cancel>Cancel</button></div></div>`;
    document.body.appendChild(m); const f = m.querySelector('input,textarea'); if (f) f.focus();
    const done = (v) => { m.remove(); res(v); };
    m.querySelector('[data-ok]').onclick = (e) => { e.stopPropagation(); done(f ? f.value.trim() || null : true); };
    m.querySelector('[data-cancel]').onclick = (e) => { e.stopPropagation(); done(null); };
    const c = m.querySelector('[data-copy]'); if (c) c.onclick = (e) => { e.stopPropagation(); f.select(); try { navigator.clipboard.writeText(f.value).then(() => { c.textContent = 'Copied'; }, () => document.execCommand('copy')); } catch (er) { document.execCommand('copy'); } };
    if (f && !big) f.onkeydown = (e) => { if (e.key === 'Enter') done(f.value.trim() || null); if (e.key === 'Escape') done(null); };
  });
}

// ---------- navigation ----------
const TABS = [
  ['home', 'Start here'], ['offers', 'Offer map'], ['growth', 'Growth architecture'], ['discovery', 'Discovery & blueprint'],
  ['pipeline', 'Pipeline OS'], ['planner', 'Reverse planner'], ['scenarios', 'Scenario lab'], ['economics', 'Deal economics'],
  ['tracker', '30/60/90 tracker'], ['evidence', 'Evidence vault'], ['agents', 'Agents'], ['teamos', 'Team OS & handover'],
  ['scorecard', 'Weekly scorecard'], ['tests', 'Validation tests'], ['answers', 'Answer sheet'],
];
let current = (location.hash || '#home').slice(1);
const CORE = ['home', 'economics', 'scenarios', 'planner', 'tests', 'answers'];
function nav() {
  let n = 0;
  const a = (k) => { const i = TABS.findIndex((t) => t[0] === k); n += 1; return `<a href="#${k}" class="${k === current ? 'on' : ''}"><span class="num">${String(n).padStart(2, '0')}</span>${TABS[i][1]}</a>`; };
  const core = CORE.map(a).join(''); const ext = TABS.filter((t) => !CORE.includes(t[0])).map((t) => a(t[0])).join('');
  $('#nav').innerHTML = `<a href="../" class="back">← Back to Deal Desk</a><button data-act="gstart" class="tourbtn">▶ Guided tour</button><div class="ng">Core asset · 10 min</div>${core}<div class="ng">Extensions · optional</div>${ext}`;
}
function render() {
  if (!TABS.find((t) => t[0] === current)) current = 'home';
  nav();
  $('#main').innerHTML = page();
  window.scrollTo(0, 0);
}
function ensure() {
  if (!S.qual) S.qual = { items: [['Pain tied to a P&L number', .2, 2], ['Sponsor with budget', .15, 2], ['Buying committee mapped', .1, 2], ['Data & integration access', .15, 1], ['Measurable KPI agreed', .15, 1], ['Fit with repeatable offer', .1, 3], ['Commercial terms workable', .1, 1], ['Timeline realistic', .05, 2]].map(([n, w, sc]) => ({ n, weight: w, score: sc })), nogo: [false, false, false, false] };
  if (!S.lever) S.lever = { prop: 1, win: 0.25, deal: 2000000, cycle: 120 };
}
function page() { ensure(); if (current === 'economics' && S.sel === 1) S.seenAlt = true; return guideBar() + narr(current) + VIEWS[current](); }
window.addEventListener('hashchange', () => { current = location.hash.slice(1); render(); });
document.addEventListener('change', (e) => {
  const el = e.target; const k = el.dataset.k; if (!k) return;
  const t = el.dataset.t; let v;
  if (t === 'bool') v = el.checked; else if (t === 'pct') v = parseFloat(el.value) / 100; else if (t === 'num') v = el.value === '' ? '' : parseFloat(el.value); else v = el.value;
  if ((t === 'num' || t === 'pct') && el.value !== '' && !Number.isFinite(v)) { el.classList.add('err'); return; }
  setP(k, v); save(); const y = window.scrollY; $('#main').innerHTML = page(); window.scrollTo(0, y);
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const [act, arg] = b.dataset.act.split(':');
  if (!ACTIONS[act]) return;
  Promise.resolve(ACTIONS[act](arg, b)).then(() => { save(); const y = window.scrollY; nav(); $('#main').innerHTML = page(); window.scrollTo(0, y); });
});

// ---------- derived numbers used across views ----------
const B = () => S.brief;
const recon = () => Engine.reconcile(B());
const capFor = (cycleDays, propPerWeek) => { const r = recon(); return Engine.capacity({ weeks: Math.round(B().months * 52 / 12), cycleDays, discPerWeek: B().discPerWeek, propPerWeek: propPerWeek ?? B().propPerWeek, existingQualified: B().qualified, pendingDisc: r.pendingDisc, discToQual: r.discToQual, winRate: B().winRate, dealSize: B().dealSize }); };
const fc = () => Engine.forecast(S.deals, B().winRate);
const sectorRank = () => S.sectors.map((s) => ({ ...s, p: Engine.priority(s.scores, S.weights) })).sort((a, b) => b.p - a.p);

// ---------- charts (hand-drawn SVG) ----------
function barsH(items, max, fmtv = (v) => v) {
  const w = 560, rh = 34, h = items.length * rh + 6;
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="bar chart">${items.map((it, i) => {
    const bw = max > 0 ? Math.max(2, (it.v / max) * 330) : 2;
    return `<text x="0" y="${i * rh + 21}" class="cl">${esc(it.l)}</text><rect x="170" y="${i * rh + 6}" width="${bw}" height="22" rx="4" class="${it.c || 'b1'}"></rect><text x="${178 + bw}" y="${i * rh + 22}" class="cv">${fmtv(it.v)}</text>`;
  }).join('')}</svg>`;
}
function cashChart(tl) {
  const w = 640, h = 220, pad = 34; const ws = tl.weeks;
  const vals = ws.map((x) => x.balance).concat([tl.lowPoint, 0]);
  const mx = Math.max(...vals), mn = Math.min(...vals); const rng = mx - mn || 1;
  const y = (v) => pad + (mx - v) / rng * (h - 2 * pad); const bw = (w - 60) / ws.length;
  const bars = ws.map((x, i) => { const y0 = y(0), y1 = y(x.balance); return `<rect x="${50 + i * bw + 2}" y="${Math.min(y0, y1)}" width="${bw - 4}" height="${Math.max(1, Math.abs(y1 - y0))}" class="${x.balance < 0 ? 'neg' : 'pos'}"><title>Week ${x.week}: ${thb(x.balance)}</title></rect><text x="${50 + i * bw + bw / 2}" y="${h - 8}" class="ax" text-anchor="middle">${x.week}</text>`; }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="cash balance by week"><line x1="46" x2="${w}" y1="${y(0)}" y2="${y(0)}" class="zero"/>${bars}<text x="0" y="${y(0) + 4}" class="ax">0</text><text x="0" y="${y(tl.lowPoint) + 4}" class="ax neg-t">${thb(tl.lowPoint).replace('THB ', '')}</text><text x="${w / 2}" y="14" class="ax" text-anchor="middle">Our cash position by week (week 0 = signing, week 12 = acceptance)</text></svg>`;
}

// ---------- actions ----------
const ACTIONS = {
  reset: async () => { if (await ask('Reset all data to the assignment demo?', '', false)) { S = SEED(); } },
  export: async () => { const txt = JSON.stringify(S, null, 2); try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = 'growth-pod-os-data.json'; a.click(); } catch (e) { /* download blocked */ } await ask('Your data as JSON (a download was also attempted). Copy and keep it to import later.', txt, true, true); },
  import: () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json'; f.onchange = () => { const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (!d.brief || !d.deals) throw 0; S = d; save(); render(); } catch (e) { ask('That is not a valid Growth Pod OS file.', '', false); } }; r.readAsText(f.files[0]); }; f.click(); },
  addDeal: () => { const i = S.deals.length + 1; S.deals.push({ id: 'N' + i, name: 'New opportunity ' + i, value: B().dealSize, ev: {}, ageDays: 0, nextStep: '', nextDate: '', status: 'Open', owner: '', source: 'Direct' }); },
  dq: async (id) => { const d = S.deals.find((x) => x.id === id); const why = await ask('Reason for disqualifying ' + d.name + '?', 'No budget owner'); if (why) { d.status = 'Disqualified'; S.winLoss.unshift({ date: new Date().toISOString().slice(0, 10), deal: d.name, outcome: 'Disqualified', reason: why }); } },
  reopen: (id) => { const d = S.deals.find((x) => x.id === id); d.status = 'Open'; },
  lost: async (id) => { const d = S.deals.find((x) => x.id === id); const why = await ask('Why was ' + d.name + ' lost?', 'Lost on price'); if (why) { d.status = 'Lost'; S.winLoss.unshift({ date: new Date().toISOString().slice(0, 10), deal: d.name, outcome: 'Lost', reason: why }); } },
  addWeek: () => { S.scorecard.push({ week: 'W' + (S.scorecard.length + 1), discoveries: 0, proposals: 0, qualIn: 0, qualOut: 0, pipeline: 0, weighted: 0, committed: 0, signed: 0, revenue: 0, directCost: 0, cashIn: 0, cashOut: 0 }); },
  fillWeek: () => { const f = fc(); const w = S.scorecard[S.scorecard.length - 1]; w.pipeline = f.unweighted; w.weighted = f.weighted; w.committed = f.committed; },
  addUse: async () => { const u = await ask('Who used the asset? (name or role)', 'BD 1'); if (!u) return; const deal = await ask('On which deal?', 'F&B Chain B'); S.assetUses.push({ date: new Date().toISOString().slice(0, 10), user: u, asset: 'Deal desk calculator', deal: deal || '', note: '' }); },
  addFeedback: async () => { const t = await ask('Customer feedback (paraphrase, no personal data):', ''); if (t) S.feedback.push({ date: new Date().toISOString().slice(0, 10), text: t }); },
  addEvidence: () => S.evidence.push({ area: 'New evidence', before: '', after: '', period: '', label: 'To collect', source: '' }),
  addAttr: () => S.attributionRows.push({ deal: 'Q' + (S.attributionRows.length + 1), value: B().dealSize, sourcedBy: 'Direct', influencedBy: [], registeredDate: '', firstMeetingDate: '' }),
  addAccount: () => S.accountPlans.push({ account: 'Account ' + String.fromCharCode(65 + S.accountPlans.length), sector: 'retail', committee: '', play: '', nextStep: '', value: B().dealSize }),
  promote: (id) => { const s = S.sectors.find((x) => x.id === id); s.status = s.status === 'Validated' ? 'Hypothesis' : 'Validated'; },
  agent: (k) => AGENTS[k].run(),
  runTests: () => {},
};

// =====================================================================
const VIEWS = {};

VIEWS.home = () => {
  const e = Engine.economics(S.structures[0]); const r = recon(); const c = capFor(120);
  const map = [
    ['Part 1 · ICP, entry offer, qualification, discovery, facts vs assumptions', 'growth', 'discovery'],
    ['Part 1 · Client-ready narrative: outcome tree, measurement, phases, data flow, build/buy/integrate', 'discovery', ''],
    ['Part 1 · 30/60/90 GTM experiment with owners, budget, stop/scale', 'growth', 'tracker'],
    ['Part 2 · Reconcile THB 12m with the funnel; unweighted / weighted / committed', 'scenarios', 'pipeline'],
    ['Part 2 · Capacity vs 90–150-day cycle: what can really close', 'scenarios', 'planner'],
    ['Part 2 · Pilot contribution, cash exposure, accept/renegotiate, two alternatives', 'economics', ''],
    ['Part 2 · 15% discount + fixed 6-week go-live response; weekly scorecard', 'economics', 'scorecard'],
    ['Part 3 · Operating rhythm, sign-offs, escalation, handover, rainmaker, absence', 'teamos', ''],
    ['Part 3 · Partner co-sell: registration, ownership, attribution without double counting', 'teamos', 'evidence'],
    ['Part 3 · Usable reusable asset with sample I/O, instructions, validation, owner, learning', 'home', 'tests'],
    ['Part 3 · Sanitized past-work evidence, clearly labelled', 'evidence', ''],
    ['JD · Growth architecture: sectors, ICPs, offers, account plans, hypotheses vs validated', 'offers', 'growth'],
    ['JD · Growth operating system: qualification, CRM hygiene, stage evidence, forecasting, win/loss', 'pipeline', 'agents'],
    ['JD · First 30/60/90 days: tracking, action and validation', 'tracker', ''],
    ['Pod · 2 BD + 1 Solution + 0.5 Marketing: agents that add capacity', 'agents', ''],
  ];
  const link = (k) => (k ? `<a href="#${k}">${TABS.find((t) => t[0] === k)[1]}</a>` : '');
  return `
  <div class="hero"><div class="eyebrow">Lightweight prototype · Test assignment · Fictional inputs only</div>
  <h1>Growth Pod OS</h1><p class="lead">One place for a solution-consulting pod to choose where to play, qualify honestly, price safely, plan backwards from a target and prove progress — built for the Jenosize Head of Business Growth Architect &amp; Solution Consulting assignment.</p></div>
  <div class="kpis">${kpi('Pilot as offered', pct(e.contributionPct), 'contribution · guardrail 35%', 'bad')}${kpi('Cash we fund before acceptance', thb(-e.netPreAcc), 'as offered', 'bad')}${kpi('Qualified deals needed', r.qualNeeded, 'have ' + B().qualified)}${kpi('Realistic 6-month bookings', thb(c.bookings), '120-day cycle, 1 proposal/week', 'warn')}</div>
  <div class="startbox"><div><b>New here?</b> The guided tour narrates the assignment step by step: what is asked, what to do on each page, and the answer — ${GUIDE.length} steps, about 10 minutes.</div><button data-act="gstart" class="run big">Start guided tour →</button></div>
  ${card('What to review first', `<p><b>The core asset is the Deal Desk</b>: Deal economics, Scenario lab, Reverse planner and Validation tests (left menu, top group). It answers the brief's request for a pricing / qualification calculator with sample input and output, instructions, validation, owner and learning loop. <b>Everything under “Extensions” is optional</b> — it shows how the same logic grows into a team operating system (pipeline, 30/60/90 tracker, agents). Reviewers can skip it.</p>`)}
  ${card('Try it in 2 minutes', `<ol class="steps">
    <li><a href="#economics">Deal economics</a> — see why the pilot is renegotiated, week by week, in plain words.</li>
    <li><a href="#planner">Reverse planner</a> — change the target or a conversion rate and watch the required calls, MQLs and SQLs move.</li>
    <li><a href="#agents">Agents</a> — run the Deal Desk and Capacity agents on the case.</li>
    <li><a href="#tests">Validation tests</a> — every number in the deck re-derived and checked.</li></ol>`)}
  ${card('Where each requirement is answered', table(['Requirement (brief or JD)', 'Module', 'Also'], map.map(([a, b, c2]) => [a, link(b), link(c2)])))}
  <div class="grid2">
  ${card('How to use (for a colleague)', `<ul>
    <li>Blue-bordered fields are inputs; everything else is calculated. Change an input and every page updates.</li>
    <li>Data stays in this browser only (local storage). Use <b>Export</b> to save a copy, <b>Import</b> to load one, <b>Reset</b> to return to the assignment demo.</li>
    <li>Nothing counts as progress without evidence: stages, milestones and evidence entries all need proof fields filled.</li>
    <li>Monthly: the version owner reviews the win/loss log and evidence vault, then updates default rates and weights and bumps the version.</li></ul>`)}
  ${card('Version, owner and disclosure', `<ul>
    <li><b>Version</b> ${esc(S.version)} · <b>Owner</b> ${esc(S.meta.owner)} · <b>Deputy</b> ${esc(S.meta.deputy)}</li>
    <li><b>Inputs:</b> all assignment numbers are the brief's fictional inputs. No client data, no client contact.</li>
    <li><b>Jenosize offerings</b> are taken from the public website (<a href="${S.offerings.source}" target="_blank" rel="noopener">jenosize.com</a>, read 30 Nov 2026).</li>
    <li><b>Agents</b> are rule-based and deterministic: same input, same output, every rule visible. No AI model runs in this portal and no data leaves the browser.</li>
    <li><b>AI disclosure:</b> Claude (Anthropic) helped write the code and wording. Every formula is checked by the validation tests against hand calculations in the deck's Appendix A.</li></ul>`)}
  </div>`;
};

VIEWS.offers = () => {
  const o = S.offerings; const rk = sectorRank();
  const chips = (arr, cls = '') => arr.map((x) => `<span class="chip ${cls}">${esc(x)}</span>`).join(' ');
  return `<h2>Offer map — what Jenosize sells today, and where it repeats</h2>
  <p class="sub">Source: <a href="${o.source}" target="_blank" rel="noopener">jenosize.com</a> (read 30 Nov 2026). The point: the same few assets recombine into one packaged offer per sector — that is what makes it repeatable instead of bespoke.</p>
  <div class="grid2">${card('Solutions', chips(o.solutions))}${card('Services', chips(o.services))}${card('Own products / platforms', chips(o.products, 'p'))}${card('Partners (co-sell routes)', chips(o.partners, 'g'))}</div>
  ${card('Sector × packaged offer (built from the same assets)', table(['Rank', 'Sector', 'Buyer problem', 'Packaged entry offer', 'Jenosize assets reused', 'Status'], rk.map((s, i) => [i + 1, `<b>${esc(s.sector)}</b>`, esc(s.problem), esc(s.offer), esc(s.assets), `<span class="tag ${s.status === 'Validated' ? 'ok' : 'hyp'}">${s.status}</span>`])))}
  ${plain('Six sectors, but only six assets doing the work: Growth Cloud, LINE OA, Loyalty, AIEM, SaleSync and Retail Media. Each sector gets one fixed-scope entry offer built from them. Every row starts as a <i>hypothesis</i> until live discovery proves demand (see Growth architecture).')}`;
};

VIEWS.growth = () => {
  const rk = sectorRank(); const wsum = Object.values(S.weights).reduce((a, b) => a + b, 0);
  const gtmBudget = S.gtm.reduce((a, g) => a + (+g.budget || 0), 0);
  return `<h2>Growth architecture — priority sectors, ICPs, offers, account plans</h2>
  ${card('Prioritise sectors (score 1–5, edit freely)', `<div class="weights">Weights: ${Object.keys(S.weights).map((k) => `${k} ${inp('weights.' + k, 'pct')}`).join(' ')} ${Math.abs(wsum - 1) < 1e-6 ? badge(true, 'Weights = 100%') : badge(false, '', 'Weights = ' + pct(wsum, 0) + ' — fix to 100%')}</div>` +
    table(['Sector', 'Market size', 'Fit to Jenosize assets', 'Reference strength', 'Deal size', 'Cycle speed', 'Priority', 'Demand'], S.sectors.map((s, i) => [esc(s.sector), ...['size', 'fit', 'reference', 'dealSize', 'cycle'].map((k) => inp(`sectors.${i}.scores.${k}`, 'num', 'min="1" max="5" class="sm"')), `<b>${Engine.priority(s.scores, S.weights).toFixed(2)}</b>`, `<button data-act="promote:${s.id}" class="tag ${s.status === 'Validated' ? 'ok' : 'hyp'}">${s.status}</button>`])) +
    `<p class="note">Top 3 now: <b>${rk.slice(0, 3).map((s) => s.sector).join(' · ')}</b>. Marking a sector <i>Validated</i> needs evidence below — the evidence column is what separates hypothesis from validated demand.</p>`)}
  ${card('ICP, buyer problem and offer — with evidence', table(['Sector', 'ICP', 'Buyer problem', 'Offer', 'Evidence of demand (hypothesis until filled)'], S.sectors.map((s, i) => [esc(s.sector), inp(`sectors.${i}.icp`, 'text'), inp(`sectors.${i}.problem`, 'text'), inp(`sectors.${i}.offer`, 'text'), inp(`sectors.${i}.evidence`, 'text')]), 'dense'))}
  ${card('Account plans (fictional accounts — no real targets named)', table(['Account', 'Sector', 'Buying committee', 'Play', 'Next step', 'Value (THB)'], S.accountPlans.map((a, i) => [inp(`accountPlans.${i}.account`, 'text'), inp(`accountPlans.${i}.sector`, 'sel:' + S.sectors.map((s) => s.id).join('|')), inp(`accountPlans.${i}.committee`, 'text'), inp(`accountPlans.${i}.play`, 'text'), inp(`accountPlans.${i}.nextStep`, 'text'), inp(`accountPlans.${i}.value`)])) + `<button data-act="addAccount">+ Add account</button>`)}
  ${card('30/60/90-day GTM portfolio', `<div class="row">${badge(gtmBudget <= B().budget, 'Budget ' + thb(gtmBudget) + ' of ' + thb(B().budget), 'Over budget: ' + thb(gtmBudget) + ' > ' + thb(B().budget))}</div>` +
    table(['Window', 'Experiment / action', 'Owner', 'Budget (THB)', 'Metric', 'Target', 'Actual', 'Status'], S.gtm.map((g, i) => [esc(g.window), inp(`gtm.${i}.action`, 'text'), inp(`gtm.${i}.owner`, 'text'), inp(`gtm.${i}.budget`), esc(g.metric), inp(`gtm.${i}.target`, 'num', 'class="sm"'), inp(`gtm.${i}.actual`, 'num', 'class="sm"'), g.target ? (g.actual >= g.target ? badge(true, 'Hit') : `<span class="tag hyp">${Math.round((g.actual / g.target) * 100)}%</span>`) : '—'])) +
    `<div class="grid2"><div class="ok-box"><b>Scale if</b> ${esc(S.stopScale.scale)}</div><div class="bad-box"><b>Stop / pivot if</b> ${esc(S.stopScale.stop)}</div></div>`)}`;
};

VIEWS.discovery = () => {
  const bbi = S.bbi; const scored = bbi.options.map((o) => ({ ...o, s: Object.keys(bbi.criteria).reduce((a, k) => a + o[k] * bbi.criteria[k], 0) })); const best = scored.reduce((a, b) => (b.s > a.s ? b : a));
  const qi = [['Pain tied to a P&L number', .2, 2], ['Sponsor with budget', .15, 2], ['Buying committee mapped', .1, 2], ['Data & integration access', .15, 1], ['Measurable KPI agreed', .15, 1], ['Fit with repeatable offer', .1, 3], ['Commercial terms workable', .1, 1], ['Timeline realistic', .05, 2]];
  if (!S.qual) S.qual = { items: qi.map(([n, w, s]) => ({ n, weight: w, score: s })), nogo: [false, false, false, false] };
  const q = Engine.qualify(S.qual.items, S.qual.nogo);
  const nogoL = ['Wants guaranteed uplift', 'No data access before go-live', 'Fixed date before integration discovery, no flexibility', 'Price below guardrail with no approval path'];
  return `<h2>Discovery &amp; blueprint — anchor deal: 80-store retail group</h2>
  ${card('Buying committee map', table(['Role', 'Goal', 'KPI they care about', 'Influence', 'Stance', 'Evidence'], S.committee.map((c, i) => [`<b>${c.role}</b>`, esc(c.goal), esc(c.kpi), esc(c.influence), inp(`committee.${i}.stance`, 'sel:Supportive|Cautious|Unknown|Opposed'), inp(`committee.${i}.evidence`, 'text')])))}
  <div class="grid2">${card('5 discovery questions', `<ol>${S.discoveryQs.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`)}${card('Evidence that would change my mind', `<ul>${S.changeMind.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="note">Any one of these moves the deal to a smaller paid diagnostic — or to no-go.</p>`)}</div>
  ${card('Growth blueprint (insight → KPI)', table(['Layer', 'Content'], S.blueprint.map((b, i) => [`<b>${b.layer}</b>`, inp(`blueprint.${i}.content`, 'text')])))}
  ${card('Capability streams integrated', table(['Stream', 'Scope in pilot', 'Owner', 'Needs'], S.streams.map((s) => [`<b>${esc(s.stream)}</b>`, esc(s.scope), esc(s.owner), `<span class="tag hyp">${esc(s.validate)}</span>`])))}
  ${card('Build / buy / integrate — scored with technical specialists', table(['Option', ...Object.keys(bbi.criteria).map((k) => k + ' (' + pct(bbi.criteria[k], 0) + ')'), 'Score'], scored.map((o, i) => [esc(o.name), ...Object.keys(bbi.criteria).map((k) => inp(`bbi.options.${i}.${k}`, 'num', 'min="1" max="5" class="sm"')), `<b>${o.s.toFixed(2)}</b>${o === best ? ' ' + badge(true, 'Pick') : ''}`])) + `<p class="note">Scores 1–5, higher is better (lock-in: 5 = least lock-in). The technical owner signs the final choice.</p>`)}
  ${card('Phased scope and data flow', table(['Phase', 'Scope', 'Exit gate'], [['0 · Wk 1–4 Discovery', 'Data audit, PDPA consent check, 12-month POS baseline, holdout design', 'CTO approves data path; KPI signed'], ['1 · Wk 5–10 Activate', 'Hashed ID match in client cloud; 2 journeys; 10 test vs 10 holdout stores', 'Journeys live; weekly match rate'], ['2 · Wk 11–12 Readout', 'Lift vs holdout, incremental margin, cost per repeat visit', 'Scale / adjust / stop; KPI tracked post-launch']]) +
    `<div class="flow">${['POS · e-com · LINE OA', 'Read-only hashed staging (client cloud)', 'ID match', 'Segments', 'Journeys', 'Holdout measurement'].map((x) => `<span>${x}</span>`).join('<b>→</b>')}</div>
    <p class="note"><b>Dependencies:</b> named data owner, POS export, LINE OA admin, consent basis. <b>Excluded:</b> 80-store integration, POS changes, media spend, guaranteed uplift. <b>Next decision:</b> CEO + CTO sign paid Phase 0 within 2 weeks.</p>`)}
  ${card('Qualification scorecard (anchor deal)', table(['Criterion', 'Weight', 'Score 0–3'], S.qual.items.map((it, i) => [esc(it.n), inp(`qual.items.${i}.weight`, 'pct', 'class="sm"'), inp(`qual.items.${i}.score`, 'num', 'min="0" max="3" class="sm"')])) +
    `<div class="row">${nogoL.map((l, i) => `<label class="chk">${inp(`qual.nogo.${i}`, 'bool')} No-go: ${l}</label>`).join('')}</div>
    <div class="verdict ${q.result === 'GO' ? 'ok' : q.result === 'CONDITIONAL' ? 'warn' : 'bad'}">Result: ${q.result} · score ${pct(q.score)} ${Math.abs(q.wsum - 1) > 1e-6 ? '· weights total ' + pct(q.wsum) : ''}</div>
    ${plain('Go at 70%+, conditional at 50–70%. Conditional means: run the paid Phase 0 or collect the missing evidence before spending a detailed-proposal slot — those slots are the scarcest resource in the pod.')}`)}`;
};

VIEWS.pipeline = () => {
  const f = fc(); const st = Engine.STAGES;
  const rows = S.deals.map((d, i) => {
    const stage = Engine.dealStage(d.ev); const cat = Engine.forecastCategory(d.ev);
    return [`<b>${esc(d.id)}</b> ${inp(`deals.${i}.name`, 'text', 'class="md"')}`, inp(`deals.${i}.value`, 'num', 'class="md"'), ...st.map((s) => inp(`deals.${i}.ev.${s.key}`, 'bool')), `<span class="tag">${stage}</span>`, `<span class="tag ${cat === 'Commit' || cat === 'Won' ? 'ok' : cat === 'Pipeline' ? '' : 'hyp'}">${cat}</span>`, inp(`deals.${i}.ageDays`, 'num', 'class="sm" placeholder="?"'), inp(`deals.${i}.nextStep`, 'text', 'class="md"'), inp(`deals.${i}.nextDate`, 'text', 'class="sm" placeholder="yyyy-mm-dd"'), inp(`deals.${i}.source`, 'text', 'class="sm"'),
      d.status === 'Open' ? `<button data-act="dq:${d.id}" class="mini">Disqualify</button> <button data-act="lost:${d.id}" class="mini">Lost</button>` : `<span class="tag bad">${d.status}</span> <button data-act="reopen:${d.id}" class="mini">Re-open</button>`];
  });
  return `<h2>Pipeline OS — stage evidence, hygiene, honest forecast</h2>
  <div class="kpis">${kpi('Unweighted pipeline', thb(f.unweighted), f.count.pipeline + ' deals at Qualified or later')}${kpi('Probability-weighted', thb(f.weighted), 'pipeline × ' + pct(B().winRate, 0) + ', commit × 90%')}${kpi('Committed forecast', thb(f.committed), 'verbal yes + procurement', f.committed ? '' : 'bad')}${kpi('CRM hygiene', pct(f.hygiene, 0), 'age + next step + date', f.hygiene >= 0.8 ? 'ok' : 'warn')}</div>
  ${card('Deals (tick evidence in order — a stage cannot be skipped)', table(['Deal', 'Value', ...st.map((s) => `<span title="${s.label}">${s.label.split(' ')[0]}…</span>`), 'Stage', 'Forecast', 'Age (days)', 'Next step', 'Date', 'Source', ''], rows, 'dense') + `<button data-act="addDeal">+ Add deal</button> <span class="note">Plus ${S.rawLeads} raw leads not yet in discovery (stages are nested: 40 leads ⊃ 10 discoveries ⊃ 6 qualified).</span>`)}
  ${card('Evidence rules', table(['Evidence (in order)', 'Moves deal to'], st.map((s) => [s.label, s.stage])))}
  ${card('Flags — prioritise and disqualify rather than inflate', f.flags.length ? `<ul class="flags">${f.flags.map((x) => `<li><b>${x.id}</b> ${esc(x.msg)}</li>`).join('')}</ul>` : '<p>No flags.</p>')}
  ${card('Win / loss log (learning)', S.winLoss.length ? table(['Date', 'Deal', 'Outcome', 'Reason'], S.winLoss.map((w) => [w.date, esc(w.deal), w.outcome, esc(w.reason)])) : '<p class="note">Empty. Disqualify or mark a deal lost to log the reason — the monthly review updates the qualification weights from this log.</p>')}`;
};

VIEWS.planner = () => {
  const p = S.planner; const r = recon();
  const res = Engine.reversePlan({ ...p, credit: p.useCredit ? { qualified: B().qualified, sql: r.pendingDisc, mql: S.rawLeads } : { qualified: 0, sql: 0, mql: 0 }, discPerWeek: B().discPerWeek, propPerWeek: B().propPerWeek });
  if (!res.valid) return `<h2>Reverse planner</h2>${card('Fix these inputs', `<ul class="flags">${res.errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>`)}${plannerInputs()}`;
  const max = Math.max(res.calls, res.mql, res.sql, res.qualified, res.deals);
  return `<h2>Reverse planner — from target back to calls</h2>
  ${plannerInputs()}
  <div class="grid2">${card('What it takes', barsH([{ l: 'Calls / outreach', v: res.calls, c: 'b4' }, { l: 'Meetings (MQL)', v: res.mql, c: 'b3' }, { l: 'Discoveries (SQL)', v: res.sql, c: 'b2' }, { l: 'Qualified opps', v: res.qualified, c: 'b1' }, { l: 'Signed deals', v: res.deals, c: 'b0' }], max) + (p.useCredit ? `<p class="note">Credit taken for today's funnel: ${B().qualified} qualified, ${r.pendingDisc} discoveries pending, ${S.rawLeads} raw leads. New work needed: ${res.newQualified} qualified, ${res.newSql} discoveries, ${res.newMql} meetings, ${res.calls} calls.</p>` : ''))}
  ${card('Per week, in the weeks that can still close', `<div class="kpis k2">${kpi('Calls / week', n1(res.perWeek.calls))}${kpi('Meetings / week', n1(res.perWeek.mql))}${kpi('Discoveries / week', n1(res.perWeek.sql), 'capacity ' + B().discPerWeek, res.perWeek.sql > B().discPerWeek ? 'bad' : 'ok')}${kpi('Proposals / week', n1((res.newQualified + B().qualified) / Math.max(1, res.sellingWeeks)), 'capacity ' + B().propPerWeek, (res.newQualified + B().qualified) / Math.max(1, res.sellingWeeks) > B().propPerWeek ? 'bad' : 'ok')}</div>
    <p class="note">${res.weeks} weeks in the timeframe − ${res.cycleWeeks} weeks of sales cycle = <b>${res.sellingWeeks} weeks</b> in which new deals can still be qualified and close. Calls and meetings must happen even earlier, so treat these weekly numbers as the minimum.</p>
    ${res.warnings.length ? `<ul class="flags">${res.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : badge(true, 'Feasible with current capacity')}`)}</div>
  ${plain(`To sign <b>${thb(p.target)}</b> in <b>${p.months} months</b> at <b>${thb(p.dealSize)}</b> a deal, you need <b>${res.deals} wins</b>. If 1 in ${n1(1 / p.rates.win)} qualified deals wins, that means <b>${res.qualified} qualified deals</b>. Working backwards with your conversion rates: <b>${res.sql} discoveries</b>, <b>${res.mql} meetings</b> and about <b>${res.calls} calls</b>${p.useCredit ? ' (less what is already in the funnel)' : ''}. ${res.feasible ? 'The pod can carry this.' : 'The pod cannot carry this at today\'s capacity — change the target, the timeframe, or add capacity (see Agents).'}`)}`;
};
function plannerInputs() {
  return card('Inputs (all configurable)', `<div class="form">
    <label>Target bookings (THB) ${inp('planner.target')}</label><label>Timeframe (months) ${inp('planner.months')}</label><label>Average deal size (THB) ${inp('planner.dealSize')}</label><label>Sales cycle (days) ${inp('planner.cycleDays')}</label>
    <label>Qualified → win ${inp('planner.rates.win', 'pct')}</label><label>Discovery (SQL) → qualified ${inp('planner.rates.sqlToQual', 'pct')}</label><label>Meeting (MQL) → discovery ${inp('planner.rates.mqlToSql', 'pct')}</label><label>Call → meeting ${inp('planner.rates.callToMql', 'pct')}</label>
    <label class="chk">${inp('planner.useCredit', 'bool')} Count today's funnel (6 qualified, 4 discoveries, 30 leads)</label></div>
    <p class="note">Defaults: win 25% (brief), discovery→qualified 60% and meeting→discovery 25% (observed in the brief's funnel: 6/10 and 10/40), call→meeting 10% (assumption — replace with your own data).</p>`);
}

VIEWS.scenarios = () => {
  const r = recon(); const b = B();
  if (!S.lever) S.lever = { prop: 1, win: 0.25, deal: 2000000, cycle: 120 };
  const L = S.lever;
  const lev = Engine.capacity({ weeks: Math.round(b.months * 52 / 12), cycleDays: L.cycle, discPerWeek: b.discPerWeek, propPerWeek: L.prop, existingQualified: b.qualified, pendingDisc: r.pendingDisc, discToQual: r.discToQual, winRate: L.win, dealSize: L.deal });
  const caps = [90, 120, 150].map((d) => [d, capFor(d)]);
  return `<h2>Scenario lab — the brief's numbers, reconciled and stress-tested</h2>
  ${card('Assignment inputs (edit to test)', `<div class="form">
    <label>Target (THB) ${inp('brief.target')}</label><label>Months ${inp('brief.months')}</label><label>Deal size ${inp('brief.dealSize')}</label><label>Win rate ${inp('brief.winRate', 'pct')}</label>
    <label>Raw leads ${inp('brief.leads')}</label><label>Discoveries ${inp('brief.discoveries')}</label><label>Qualified ${inp('brief.qualified')}</label><label>Committed deals ${inp('brief.committedDeals')}</label>
    <label>Discoveries / week ${inp('brief.discPerWeek')}</label><label>Proposals / week ${inp('brief.propPerWeek')}</label><label>Budget (THB) ${inp('brief.budget')}</label><label>Guardrail ${inp('brief.guard', 'pct')}</label></div>
    ${b.discoveries > b.leads || b.qualified > b.discoveries ? `<ul class="flags"><li>Stages are nested: qualified ≤ discoveries ≤ leads. Fix the counts.</li></ul>` : ''}`)}
  <div class="grid2">${card('Reconciliation', table(['Line', 'Value'], [
    ['Wins needed', `${r.wins}`], ['Qualified needed at ' + pct(b.winRate, 0), `${r.qualNeeded} (${thb(r.qualValueNeeded)})`],
    ['Unweighted qualified pipeline', thb(r.unweighted)], ['Probability-weighted', thb(r.weighted)], ['Committed forecast', thb(r.committed)],
    ['Gap: more qualified deals', r.gapQual], ['→ discoveries needed (' + pct(r.discToQual, 0) + ' qualify)', r.discNeeded], ['→ raw leads needed (' + pct(r.leadToDisc, 0) + ' reach discovery)', r.leadsNeeded]]))}
  ${card('Capacity × cycle: what can close in 6 months', table(['', '90 days', '120 days', '150 days'], [
    ['Last week to qualify', ...caps.map(([, c]) => c.cutoff)], ['Qualified available', ...caps.map(([, c]) => c.available)], ['Proposal slots', ...caps.map(([, c]) => c.slots)],
    ['Binding constraint', ...caps.map(([, c]) => c.binding)], ['Expected bookings', ...caps.map(([, c]) => `<b>${thb(c.bookings)}</b>`)], ['With 2 proposals / week', ...[90, 120, 150].map((d) => thb(capFor(d, 2).bookings))]]) +
    barsH(caps.map(([d, c]) => ({ l: d + '-day cycle', v: c.bookings, c: 'b1' })).concat([{ l: 'Target', v: b.target, c: 'b4' }]), b.target, thb))}</div>
  ${card('Levers — what would it take?', `<div class="form">
    <label>Proposals / week ${inp('lever.prop')}</label><label>Win rate ${inp('lever.win', 'pct')}</label><label>Deal size (THB) ${inp('lever.deal')}</label><label>Cycle (days) ${inp('lever.cycle')}</label></div>
    <div class="kpis k2">${kpi('Expected bookings', thb(lev.bookings), lev.binding + ' is the limit', lev.bookings >= b.target ? 'ok' : 'warn')}${kpi('Gap to target', thb(Math.max(0, b.target - lev.bookings)))}</div>`)}
  ${plain(`We need ${r.wins} signed deals. Only about 1 in 4 qualified deals signs, so we need ${r.qualNeeded} qualified deals — we have ${b.qualified}. But the bigger problem is time: a deal takes ~4 months to close, and the team can write only ${b.propPerWeek} detailed proposal a week. So only deals qualified in the first ~${capFor(120).cutoff} weeks can sign in time, and only ~${capFor(120).slots} can get a proposal. Realistic: <b>${thb(capFor(120).bookings)}</b>, not ${thb(b.target)}. Commit to the realistic number and work the levers (faster proposals, bigger deals) — never inflate the pipeline.`)}`;
};

VIEWS.economics = () => {
  if (S.sel == null) S.sel = 0; const s = S.structures[S.sel]; const e = Engine.economics(s); const tl = Engine.cashTimeline(s);
  const all = S.structures.map((x) => [x, Engine.economics(x)]);
  return `<h2>Deal economics — the pilot, explained simply</h2>
  <div class="tabs2">${S.structures.map((x, i) => `<button data-act="pick:${i}" class="${i === S.sel ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div>
  <div class="grid2">${card('Inputs: ' + esc(s.name), `<div class="form">
    <label>Price (THB) ${inp(`structures.${S.sel}.price`)}</label><label>Direct delivery cost ${inp(`structures.${S.sel}.cost`)}</label><label>Partner fee % of price ${inp(`structures.${S.sel}.partnerPct`, 'pct')}</label><label>Partner paid ${inp(`structures.${S.sel}.partnerTiming`, 'sel:Signing|Pro-rata|Acceptance')}</label>
    <label>Client pays at signing ${inp(`structures.${S.sel}.pSign`, 'pct')}</label><label>…at milestone (wk 4) ${inp(`structures.${S.sel}.pMile`, 'pct')}</label><label>…at acceptance (wk 12) ${inp(`structures.${S.sel}.pAcc`, 'pct')}</label><label>Cost spent before acceptance ${inp(`structures.${S.sel}.fundedPct`, 'pct')}</label></div><p class="note">${esc(s.note)}</p>
    ${e.valid ? '' : `<ul class="flags">${e.errors.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}`)}
  ${card('The story in five lines', e.valid ? `<ol class="story">
    <li>The client pays <b>${thb(s.price)}</b>.</li>
    <li>We spend <b>${thb(s.cost)}</b> to deliver and pay the partner <b>${thb(e.partnerFee)}</b>.</li>
    <li>We keep <b>${thb(e.contribution)}</b> — that is <b>${pct(e.contributionPct)}</b> of the price. Our rule is at least ${pct(s.guard, 0)}. ${badge(e.passGuard)}</li>
    <li>Before the client accepts, we receive <b>${thb(e.cashInPreAcc)}</b> but pay out <b>${thb(e.partnerPreAcc + e.costPreAcc)}</b>.</li>
    <li>So until acceptance we are <b class="${e.netPreAcc < 0 ? 'neg-t' : 'pos-t'}">${e.netPreAcc < 0 ? 'out of pocket by ' + thb(-e.netPreAcc) : 'ahead by ' + thb(e.netPreAcc)}</b>. ${e.netPreAcc < 0 ? 'If acceptance slips or fails, that is our money at risk.' : 'The client\'s money funds the work.'}</li></ol>
    <p class="note">To pass ${pct(s.guard, 0)} with the same cost and fee %: price ≥ <b>${thb(e.minPrice)}</b>, or keep the price and cut scope so cost ≤ <b>${thb(e.maxCost)}</b>.</p>` : '<p>Fix the inputs first.</p>')}</div>
  ${card('Cash, week by week', e.valid ? cashChart(tl) + table(['Week', 'Money in', 'Money out', 'Our position', 'What happens'], tl.weeks.filter((w) => w.notes.length || w.week === tl.lowWeek).map((w) => [w.week, thb(w.inn), thb(w.out), `<b class="${w.balance < 0 ? 'neg-t' : ''}">${thb(w.balance)}</b>`, esc(w.notes.join('; ')) + (w.week === tl.lowWeek && tl.lowPoint < 0 ? ' — <b>lowest point ' + thb(tl.lowPoint) + ' just before acceptance pay</b>' : '')])) : '')}
  ${card('All four structures side by side', table(['', ...S.structures.map((x) => esc(x.name))], [
    ['Price', ...all.map(([x]) => thb(x.price))], ['Delivery cost', ...all.map(([x]) => thb(x.cost))], ['Partner fee (not waived)', ...all.map(([, r]) => thb(r.partnerFee))],
    ['Contribution', ...all.map(([, r]) => `<b>${thb(r.contribution)} · ${pct(r.contributionPct)}</b>`)], ['Guardrail', ...all.map(([, r]) => badge(r.passGuard))],
    ['Payments sign / milestone / accept', ...all.map(([x]) => [x.pSign, x.pMile, x.pAcc].map((v) => Math.round(v * 100)).join(' / '))], ['Partner paid', ...all.map(([x]) => x.partnerTiming)],
    ['Net cash before acceptance', ...all.map(([, r]) => `<b class="${r.netPreAcc < 0 ? 'neg-t' : 'pos-t'}">${thb(r.netPreAcc)}</b>`)]]))}
  <div class="grid2">${card('Decision: RENEGOTIATE', `<ul><li><b>Lead with Alt A:</b> same scope, ${thb(S.structures[1].price)}, 40/30/30, partner paid as cash arrives. Trade-off: client pays more, but pays by milestone. If the partner insists on payment at signing, net cash is still ${thb(Engine.economics({ ...S.structures[1], partnerTiming: 'Signing' }).netPreAcc)}.</li><li><b>Fallback Alt B:</b> budget stays ${thb(S.structures[2].price)}; scope shrinks. Cost must be re-estimated by Delivery — never assumed.</li><li><b>Decline</b> only if the client refuses both and insists on 20/80 with our cash at risk.</li></ul>`)}
  ${card('Client asks: 15% off + fixed 6-week go-live before discovery', `<ul><li><b>Decision owner:</b> Head of Solution proposes; CEO/CCO + Finance approve anything under ${pct(B().guard, 0)}; Tech lead signs the date and cost cap.</li><li><b>Evidence needed:</b> POS sample file, written delivery re-estimate, the client's reason for the date.</li><li><b>Option 1 (recommend):</b> 6 weeks on a starter scope at 2.4m (batch file, 1 journey, cost ≤ ${thb(Engine.economics(S.structures[0]).maxCost)}).</li><li><b>Option 2:</b> 2.04m only if cost ≤ ${thb(Engine.economics(S.structures[3]).maxCost)}; date fixed after a 2-week data check.</li><li><b>Option 3:</b> paid Phase 0 first (Alt A); date fixed at its exit.</li></ul>
    <blockquote>“We’ll hit 6 weeks on a starter scope at 2.4m — or fix a full-scope date after a 2-week data check. Fixing it blind means one of us pays for the guess.”</blockquote>`)}</div>`;
};
ACTIONS.pick = (i) => { S.sel = +i; };

VIEWS.tracker = () => {
  const f = fc(); const wsum = (S.qual ? S.qual.items.reduce((a, b) => a + b.weight, 0) : 1);
  const users = new Set(S.assetUses.map((u) => u.user)).size;
  const auto = {
    baseline: () => S.deals.filter((d) => d.status === 'Open').every((d) => d.ageDays !== '' && d.ageDays != null),
    segments: () => S.sectors.some((s) => s.status === 'Validated'),
    qualrules: () => Math.abs(wsum - 1) < 1e-6 && B().discPerWeek > 0 && B().propPerWeek > 0,
    hygiene: () => f.hygiene >= 0.8, asset1: () => S.assetUses.length >= 1, asset2: () => S.assetUses.length >= 2 && users >= 2, commit: () => f.count.commit + f.count.won >= 1, manual: () => null,
  };
  const rows = S.milestones.map((m, i) => {
    const a = auto[m.check](); const can = a === null ? !!m.evidence : a && !!m.evidence;
    const status = m.done && can ? badge(true, 'Done') : m.done && !can ? badge(false, '', 'Blocked: evidence missing') : `<span class="tag hyp">Open</span>`;
    return [`Day ${m.day}`, esc(m.item), esc(m.owner), esc(m.evidenceReq) + (a === null ? '' : ' ' + (a ? badge(true, 'System check ✓') : badge(false, '', 'System check ✗'))), inp(`milestones.${i}.evidence`, 'text', 'placeholder="link or note"'), inp(`milestones.${i}.done`, 'bool'), status];
  });
  const sc = S.scorecard; const tot = (k) => sc.reduce((a, w) => a + (+w[k] || 0), 0);
  const handoverQ = Engine.handoverScore(S.handover.fields);
  const doneCount = S.milestones.filter((m, i) => m.done && (auto[m.check]() === null ? !!m.evidence : auto[m.check]() && !!m.evidence)).length;
  return `<h2>30 / 60 / 90 tracker — tracking, action and validation</h2>
  <p class="sub">A milestone only counts as done when (1) evidence is entered and (2) the system check passes where one exists. Numerical targets, reporting line, team size and approval authority are agreed with leadership — none is asserted here.</p>
  <div class="kpis">${kpi('Milestones validated', doneCount + ' / ' + S.milestones.length)}${kpi('Qualified pipeline', thb(f.unweighted))}${kpi('Signed value', thb(tot('signed')))}${kpi('Realized margin', thb(tot('revenue') - tot('directCost')), 'recognized revenue − direct cost')}${kpi('Cash collected', thb(tot('cashIn')))}${kpi('Forecast quality', S.forecastActual ? pct(1 - Math.abs(S.forecastActual - (S.forecastCall || 0)) / Math.max(1, S.forecastActual)) : '—', 'set below')}${kpi('Handover quality', pct(handoverQ.pct, 0), handoverQ.n + '/7 fields')}${kpi('Asset adoption', S.assetUses.length + ' uses', users + ' people')}</div>
  ${card('Milestones', table(['When', 'Milestone', 'Owner', 'Evidence required', 'Evidence provided', 'Mark done', 'Status'], rows, 'dense'))}
  <div class="grid2">${card('Asset adoption log', table(['Date', 'User', 'Asset', 'Deal'], S.assetUses.map((u) => [u.date, esc(u.user), esc(u.asset), esc(u.deal)])) + `<button data-act="addUse">+ Log a use</button>`)}
  ${card('Customer feedback', (S.feedback.length ? table(['Date', 'Feedback'], S.feedback.map((x) => [x.date, esc(x.text)])) : '<p class="note">None yet — target ≥ 3 by day 90.</p>') + `<button data-act="addFeedback">+ Add feedback</button>`)}</div>
  ${card('Forecast quality (call vs actual for the quarter)', `<div class="form"><label>Forecast called at start (THB) <input type="number" data-k="forecastCall" data-t="num" value="${S.forecastCall || ''}"></label><label>Actual signed (THB) <input type="number" data-k="forecastActual" data-t="num" value="${S.forecastActual || ''}"></label></div>`)}`;
};

VIEWS.evidence = () => {
  const at = Engine.attribution(S.attributionRows);
  return `<h2>Evidence vault — protect the claims</h2>
  <p class="sub">Every claim carries a label: <span class="tag ok">Sanitized — own record</span> <span class="tag hyp">To collect</span> <span class="tag bad">Illustrative — not a result</span>. A proposed asset or a forecast is never shown as an implemented result.</p>
  ${card('Before / after evidence', table(['Area', 'Before', 'After', 'Period', 'Label', 'Source'], S.evidence.map((e, i) => [inp(`evidence.${i}.area`, 'text'), inp(`evidence.${i}.before`, 'text'), inp(`evidence.${i}.after`, 'text'), inp(`evidence.${i}.period`, 'text', 'class="md"'), inp(`evidence.${i}.label`, 'sel:Sanitized — own record|To collect|Illustrative — not a result'), inp(`evidence.${i}.source`, 'text')]), 'dense') + `<button data-act="addEvidence">+ Add evidence</button>`)}
  ${card('Sector offer / partner motion — attributable economics without double counting', table(['Deal', 'Bookings (THB)', 'Sourced by (exactly one)', 'Influenced by', 'Partner registered', 'First meeting'], S.attributionRows.map((r, i) => [inp(`attributionRows.${i}.deal`, 'text', 'class="sm"'), inp(`attributionRows.${i}.value`), inp(`attributionRows.${i}.sourcedBy`, 'text'), esc((r.influencedBy || []).join(', ')), inp(`attributionRows.${i}.registeredDate`, 'text', 'class="sm" placeholder="yyyy-mm-dd"'), inp(`attributionRows.${i}.firstMeetingDate`, 'text', 'class="sm" placeholder="yyyy-mm-dd"')])) + `<button data-act="addAttr">+ Add deal</button>
    <div class="row">${badge(at.noDoubleCount, 'Sourced totals = total bookings (' + thb(at.totalBookings) + ')', 'Attribution issues')}</div>${at.issues.length ? `<ul class="flags">${at.issues.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <p class="note">By source: ${Object.entries(at.sourced).map(([k, v]) => `${esc(k)} ${thb(v)}`).join(' · ')}. Influence is logged and recognised, not paid and not booked: one sourced owner, bookings counted once. Sourced fee is paid as the client pays and scales down with discounts.</p>`)}`;
};

// ---------- Agents (rule-based, deterministic) ----------
const AGENTS = {
  qualifier: { name: 'Qualifier Agent', role: 'Works for the 2 BD consultants', jd: '“Own pipeline qualification… prioritize and disqualify rather than inflate pipeline.”', run() {
    const out = S.deals.filter((d) => d.status === 'Open').map((d) => {
      const nextEv = Engine.STAGES.find((s) => !d.ev[s.key]); const age = d.ageDays === '' || d.ageDays == null ? null : +d.ageDays;
      let rec = 'Advance: get "' + (nextEv ? nextEv.label : '—') + '"';
      if (age === null) rec = 'Re-qualify: stage age unknown';
      if (age !== null && age > 150) rec = 'Disqualify or re-open with new evidence (older than cycle)';
      if (!d.ev.sponsor && age !== null && age > 60) rec = 'Disqualify: no sponsor after 60 days';
      return { d, stage: Engine.dealStage(d.ev), rec };
    });
    this.out = table(['Deal', 'Stage', 'Recommendation'], out.map((o) => [o.d.id, o.stage, esc(o.rec)]));
    log(this.name, out.length + ' deals reviewed; ' + out.filter((o) => o.rec.startsWith('Re-qualify')).length + ' need re-qualification');
  } },
  forecast: { name: 'Forecast Agent', role: 'Works for the Head', jd: '“Forecasting… Separate unweighted pipeline, probability-weighted expectation and committed forecast.”', run() {
    const f = fc(); const claimed = S.deals.filter((d) => d.status === 'Open').reduce((a, d) => a + d.value, 0);
    this.out = `<ul><li>Everything open (what a rep might claim): <b>${thb(claimed)}</b></li><li>Evidence-based unweighted: <b>${thb(f.unweighted)}</b></li><li>Weighted: <b>${thb(f.weighted)}</b></li><li>Committed: <b>${thb(f.committed)}</b></li><li>Inflation removed: <b>${thb(claimed - f.unweighted)}</b></li></ul>`;
    log(this.name, 'Weighted ' + thb(f.weighted) + ', committed ' + thb(f.committed));
  } },
  capacity: { name: 'Capacity Planner Agent', role: 'Works for Solution consultant + shared Eng/PM', jd: '“Make capacity and sales-cycle constraints visible.” Pod: 2 discovery workshops + 1 detailed proposal per week.', run() {
    const cut = capFor(S.planner.cycleDays || 120).cutoff; const q = S.deals.filter((d) => d.status === 'Open' && ['Qualified'].includes(Engine.dealStage(d.ev))).sort((a, b) => b.value - a.value);
    const disc = S.deals.filter((d) => d.status === 'Open' && Engine.dealStage(d.ev) === 'Discovery');
    const rows = q.map((d, i) => { const wk = Math.floor(i / B().propPerWeek) + 1; return [d.id, 'Proposal', 'Week ' + wk, wk <= cut ? badge(true, 'Can close in window') : badge(false, '', 'Misses 6-month window')]; })
      .concat(disc.map((d, i) => { const wk = Math.floor(i / B().discPerWeek) + 1; return [d.id, 'Qualification workshop', 'Week ' + wk, wk <= cut ? badge(true, 'OK') : badge(false, '', 'Too late')]; }));
    this.out = table(['Deal', 'Slot', 'Scheduled', 'Fits ' + cut + '-week cutoff?'], rows);
    log(this.name, q.length + ' proposals and ' + disc.length + ' workshops scheduled against cutoff week ' + cut);
  } },
  dealdesk: { name: 'Deal Desk Agent', role: 'Works for Finance + Head', jd: '“Validate pricing, delivery cost, margin, partner economics, payment terms and scope before making commitments.”', run() {
    this.out = table(['Structure', 'Contribution', 'Cash before acceptance', 'Verdict', 'Fix'], S.structures.map((x) => { const e = Engine.economics(x); const fix = e.passGuard ? (e.netPreAcc < 0 ? 'Move payments to 30/30/40 → ' + thb(Engine.economics({ ...x, pSign: .3, pMile: .3, pAcc: .4 }).netPreAcc) : '—') : 'Price ≥ ' + thb(e.minPrice) + ' or cost ≤ ' + thb(e.maxCost); return [esc(x.name), pct(e.contributionPct), thb(e.netPreAcc), e.passGuard && e.netPreAcc >= 0 ? badge(true, 'Approve') : badge(false, '', 'Escalate'), fix]; }));
    log(this.name, S.structures.length + ' structures checked');
  } },
  proposal: { name: 'Proposal Drafter Agent', role: 'Works for the Solution consultant', jd: '“Turn discoveries… into offer modules, pricing logic, proposal tools and AI-supported workflows.”', run() {
    const s = S.structures[1]; const e = Engine.economics(s); const missing = S.committee.filter((c) => c.stance === 'Unknown').map((c) => c.role);
    this.out = `<div class="doc"><h4>Proposal outline — Retail Group A · Customer Growth Pilot</h4><ol>
      <li><b>Your goals:</b> ${S.committee.slice(0, 3).map((c) => c.role + ' — ' + esc(c.goal)).join('; ')}.</li>
      <li><b>Approach:</b> ${S.blueprint.map((b) => esc(b.layer)).join(' → ')}.</li><li><b>Phases:</b> 0 Discovery (wk 1–4) · 1 Activate (wk 5–10) · 2 Readout (wk 11–12).</li>
      <li><b>Measurement:</b> 10 test vs 10 holdout stores; KPIs: ${esc(S.blueprint[5].content)}.</li><li><b>Investment:</b> ${thb(s.price)}; payments ${[s.pSign, s.pMile, s.pAcc].map((v) => Math.round(v * 100)).join('/')} (signing / data sign-off / acceptance).</li>
      <li><b>Excluded:</b> 80-store integration, POS changes, media spend, guaranteed uplift.</li></ol>
      <p><b>Checks before sending:</b> ${e.passGuard ? badge(true, 'Guardrail') : badge(false, '', 'Guardrail')} ${e.netPreAcc >= 0 ? badge(true, 'Cash positive') : badge(false, '', 'Cash negative')} ${missing.length ? badge(false, '', 'Stance unknown: ' + missing.join(', ')) : badge(true, 'Committee mapped')}</p></div>`;
    log(this.name, 'Draft built from blueprint + Alt A; ' + missing.length + ' committee gaps flagged');
  } },
  handover: { name: 'Handover Checker Agent', role: 'Works for PM / Delivery', jd: '“Maintain clear handover and expansion accountability.” Fixes the rainmaker rework problem.', run() {
    const h = Engine.handoverScore(S.handover.fields); const miss = Engine.HANDOVER_FIELDS.filter((x) => !S.handover.fields[x]);
    this.out = `<p>${h.n}/7 fields complete. ${h.complete ? badge(true, 'PM can accept') : badge(false, '', 'PM acceptance blocked')}</p>${miss.length ? '<ul class="flags">' + miss.map((m) => `<li>Missing: ${m}</li>`).join('') + '</ul>' : ''}`;
    log(this.name, h.n + '/7 handover fields');
  } },
  attribution: { name: 'Partner Attribution Agent', role: 'Works for Marketing (0.5 FTE) + partners', jd: '“Lead registration… sourced-versus-influenced attribution without double counting.”', run() {
    const a = Engine.attribution(S.attributionRows); this.out = `<p>${badge(a.noDoubleCount, 'No double counting', 'Issues found')}</p>${a.issues.length ? '<ul class="flags">' + a.issues.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>' : ''}<p class="note">By source: ${Object.entries(a.sourced).map(([k, v]) => `${esc(k)} ${thb(v)}`).join(' · ')}</p>`;
    log(this.name, a.issues.length + ' attribution issues');
  } },
};
VIEWS.agents = () => {
  const hrs = Object.values(S.agentHours).reduce((a, b) => a + (+b || 0), 0);
  return `<h2>Agents — extra capacity for a small pod</h2>
  <p class="sub">The pod is 2 BD, 1 Solution consultant, 0.5 Marketing, with shared Eng/PM for 2 workshops and 1 proposal a week. These agents do the checking and drafting so people spend time with clients. They are <b>rule-based and deterministic</b>: every rule is visible, the same input always gives the same output, and no data leaves the browser.</p>
  <div class="kpis k2">${kpi('Hours a week returned to the pod', n1(hrs), 'estimate — edit per agent below; not a measured result', 'warn')}${kpi('Agent runs logged', S.agentLog.length)}</div>
  <div class="agents">${Object.entries(AGENTS).map(([k, a]) => `<section class="card agent"><div class="ah"><h3>${a.name}</h3><button data-act="agent:${k}" class="run">Run</button></div><p class="role">${a.role}</p><p class="jd">JD: ${a.jd}</p><label class="note">Est. hours saved / week ${inp('agentHours.' + k, 'num', 'class="sm"')}</label>${a.out ? `<div class="aout">${a.out}</div>` : ''}</section>`).join('')}</div>
  ${card('Agent log', S.agentLog.length ? table(['Time', 'Agent', 'Result'], S.agentLog.map((l) => [esc(l.t), esc(l.agent), esc(l.summary)])) : '<p class="note">Run an agent to see its log.</p>')}`;
};

VIEWS.teamos = () => {
  const h = Engine.handoverScore(S.handover.fields);
  return `<h2>Team operating system, partner co-sell and handover</h2>
  ${card('Weekly rhythm', table(['When', 'Forum', 'Owner', 'Who signs'], [['Monday', 'Pipeline review: score, stage evidence, disqualify', 'BD lead', 'Head'], ['Wednesday', 'Proposal review: scope, cost, price', 'Solution consultant', 'Eng signs technical · Finance signs price'], ['Within 48h', 'Escalation: below guardrail or risky terms', 'Head', 'CEO / CCO'], ['At signing', 'Handover pack to PM / Delivery', 'BD', 'PM accepts (7/7 fields)'], ['Monthly', 'Win/loss review; update asset version', 'Head', 'Marketing records'], ['Quarterly', 'QA standards, career paths, coaching', 'Head', 'Team leads']]))}
  ${card('Roles (R = does, A = accountable, C = consulted)', table(['Activity', 'BD', 'Solution', 'Engineering', 'PM / Delivery', 'Marketing', 'Finance'], [['Qualification', 'R', 'C', '', '', 'C', ''], ['Discovery', 'R', 'A', 'C', '', '', ''], ['Proposal & pricing', 'C', 'R', 'C', 'C', '', 'A'], ['Commercial sign-off', 'C', 'R', '', '', '', 'A'], ['Technical sign-off', '', 'C', 'A', 'C', '', ''], ['Handover', 'R', 'C', '', 'A', '', ''], ['Partner registration', 'R', '', '', '', 'A', 'C']]))}
  <div class="grid2">${card('Coaching the rainmaker', '<ol><li>Show the rework hours his handovers cause, in numbers.</li><li>Agree the 7-field handover pack; PM acceptance is the gate.</li><li>Pair with the Solution consultant on the next two deals.</li><li>Release part of variable pay at PM acceptance.</li><li>Credit him publicly when a clean handover lands.</li></ol>')}
  ${card('If I am absent', '<ul><li>Solution consultant chairs Monday and Wednesday.</li><li>Written approval matrix: who signs what, at what threshold.</li><li>Logic lives in this portal and the CRM, not in my head.</li><li>Two client contacts per account.</li></ul>')}</div>
  ${card('Partner co-sell rules', table(['Rule', 'How it works'], [['Lead registration', 'In CRM before the first meeting; valid 90 days; timestamp decides'], ['Client ownership', 'First valid registration owns the relationship; we own delivery'], ['Economics', 'Sourced: 10% of price. Influenced: paid services only, no share of bookings'], ['Attribution', 'Exactly one “sourced by” per deal; bookings counted once (checked in Evidence vault)'], ['Conflict', 'Deal desk decides in 5 working days from CRM timestamps; CCO final'], ['Consent & data', 'Partner gets no personal data without client consent and a data processing agreement (PDPA)']]))}
  ${card('Handover pack — ' + esc(S.handover.deal), table(['Field', 'Content'], Engine.HANDOVER_FIELDS.map((f) => [f, `<input type="text" data-k="handover.fields.${f}" data-t="text" value="${esc(S.handover.fields[f] || '')}">`])) + `<div class="verdict ${h.complete ? 'ok' : 'bad'}">${h.n}/7 complete — ${h.complete ? 'PM can accept' : 'PM acceptance blocked until complete'}</div>`)}`;
};

VIEWS.scorecard = () => {
  const cols = [['discoveries', 'Activity: discoveries'], ['proposals', 'Activity: proposals'], ['qualIn', 'Qualified in'], ['qualOut', 'Disqualified'], ['pipeline', 'Pipeline (unweighted)'], ['weighted', 'Weighted'], ['committed', 'Committed'], ['signed', 'BOOKINGS: signed'], ['revenue', 'REVENUE: recognized'], ['directCost', 'Direct cost + partner'], ['cashIn', 'CASH in'], ['cashOut', 'CASH out']];
  const sc = S.scorecard; const tot = (k) => sc.reduce((a, w) => a + (+w[k] || 0), 0);
  return `<h2>Weekly scorecard — five layers kept apart</h2>
  <p class="sub">Activity ≠ bookings ≠ recognized revenue ≠ gross profit ≠ cash. Bookings are signed contract value; revenue is only accepted milestones; cash is money in the bank.</p>
  ${card('', table(['Week', ...cols.map((c) => c[1]), 'GROSS PROFIT', 'NET CASH'], sc.map((w, i) => [esc(w.week), ...cols.map(([k]) => inp(`scorecard.${i}.${k}`, 'num', 'class="sm"')), `<b>${thb((+w.revenue || 0) - (+w.directCost || 0))}</b>`, `<b>${thb((+w.cashIn || 0) - (+w.cashOut || 0))}</b>`]).concat([['<b>Total</b>', ...cols.map(([k]) => ['pipeline', 'weighted', 'committed'].includes(k) ? '<i>latest</i>' : `<b>${['discoveries', 'proposals', 'qualIn', 'qualOut'].includes(k) ? tot(k) : thb(tot(k))}</b>`), `<b>${thb(tot('revenue') - tot('directCost'))}</b>`, `<b>${thb(tot('cashIn') - tot('cashOut'))}</b>`]]), 'dense') + `<button data-act="addWeek">+ Add week</button> <button data-act="fillWeek">Fill latest week's forecast from Pipeline OS</button>`)}`;
};

VIEWS.tests = () => {
  const res = Tests(Engine); const fails = res.filter((r) => !r.pass).length;
  const live = [
    ['GTM budget within THB ' + B().budget.toLocaleString(), S.gtm.reduce((a, g) => a + (+g.budget || 0), 0) <= B().budget],
    ['Sector weights total 100%', Math.abs(Object.values(S.weights).reduce((a, b) => a + b, 0) - 1) < 1e-6],
    ['Funnel stages nested (qualified ≤ discoveries ≤ leads)', B().qualified <= B().discoveries && B().discoveries <= B().leads],
    ['Every deal structure has payments = 100%', S.structures.every((x) => Engine.economics(x).errors.every((e) => !e.startsWith('Client payments')))],
    ['Attribution: no double counting', Engine.attribution(S.attributionRows).noDoubleCount],
    ['No partner fee silently waived', S.structures.every((x) => x.partnerPct >= 0.1)],
    ['No cost silently lowered (Alt B flagged for re-estimate)', S.structures.every((x) => x.cost >= 1500000 || /re-estimated/i.test(x.note))],
  ];
  return `<h2>Validation tests</h2>
  <div class="kpis k2">${kpi('Engine tests', (res.length - fails) + ' / ' + res.length + ' passed', 'fixed assignment numbers', fails ? 'bad' : 'ok')}${kpi('Live data checks', live.filter((l) => l[1]).length + ' / ' + live.length + ' passed', 'your current data', live.every((l) => l[1]) ? 'ok' : 'warn')}</div>
  ${card('Live data checks (re-run on every change)', table(['Check', 'Result'], live.map(([n, ok]) => [esc(n), badge(ok)])))}
  ${card('Engine tests — every number in the deck re-derived', table(['Group', 'Test', 'Expected', 'Got', 'Result'], res.map((r) => [r.group, esc(r.name), fmtT(r.want), fmtT(r.got), badge(r.pass)])))}`;
};
const fmtT = (v) => (typeof v === 'number' ? (Math.abs(v) >= 1000 ? thb(v) : Math.abs(v) < 1 && v !== 0 ? pct(v, 2) : String(Math.round(v * 100) / 100)) : String(v));

// ---------- boot ----------
document.addEventListener('DOMContentLoaded', () => {
  $('#tools').innerHTML = `<button data-act="export">Export</button><button data-act="import">Import</button><button data-act="reset">Reset demo</button>`;
  render();
});
