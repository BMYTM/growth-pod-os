// ===== Growth Command: end-to-end growth operating portal (fictional data only) =====
const GC_KEY = 'growth-command-v1';
const THB = v => !v ? 'THB 0' : 'THB ' + (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2).replace(/\.00$/, '') + 'm' : Math.round(v / 1000) + 'k');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = s => document.querySelector(s);

// ---------- Seed: one fictional dataset that matches the assignment ----------
const GC_SEED = () => ({
  week: 4,
  icp: { minOutlets: 50, maxOutlets: 300 },
  signals: [
    { id: 's1', acct: 'Retail Group A', type: 'New CMO hired; brief to “prove campaign ROI”', src: 'Press + LinkedIn', fit: 3, pain: 3, reach: 2, state: 'Routed' },
    { id: 's2', acct: 'F&B Chain B', type: 'Opening 20 outlets; loyalty relaunch', src: 'Earnings call', fit: 3, pain: 2, reach: 2, state: 'Routed' },
    { id: 's3', acct: 'Fashion Group E', type: 'Member growth stalled two quarters', src: 'Annual report', fit: 3, pain: 3, reach: 1, state: 'Routed' },
    { id: 's4', acct: 'Beauty Chain I', type: 'Tender: CRM & LINE OA partner', src: 'Procurement portal', fit: 3, pain: 2, reach: 1, state: 'New' },
    { id: 's5', acct: 'Pharmacy Chain C', type: 'New CTO; data platform review', src: 'LinkedIn', fit: 2, pain: 2, reach: 2, state: 'New' },
    { id: 's6', acct: 'Home Living J', type: 'Same-store sales down 4%', src: 'SET filing', fit: 3, pain: 3, reach: 0, state: 'New' },
    { id: 's7', acct: 'Bakery Chain D', type: 'Launched delivery app', src: 'News', fit: 1, pain: 2, reach: 2, state: 'Parked' },
    { id: 's8', acct: 'Convenience Chain F', type: '900 outlets: outside ICP size', src: 'News', fit: 0, pain: 2, reach: 1, state: 'Parked' },
  ],
  accounts: [
    { n: 'Retail Group A', seg: 'Specialty retail', out: 80, tier: 'T1', owner: 'BD 1', stage: 'Proposal', warm: 'Partner (POS vendor) intro', anchor: true,
      com: [['CEO', 'Sponsor', 'Profitable growth', 'Met · week 2'], ['CMO', 'Champion', 'Faster activation', 'Workshop · week 3'], ['CTO', 'Neutral → condition', 'Controlled data access', 'Data call · week 4'], ['CFO', 'Unknown', 'Credible ROI', 'Not met — gap']] },
    { n: 'F&B Chain B', seg: 'F&B', out: 140, tier: 'T1', owner: 'BD 2', stage: 'Qualified', warm: 'Existing AIEM client',
      com: [['CEO', 'Neutral', 'Expansion', 'Not met'], ['CMO', 'Sponsor', 'Loyalty relaunch', 'Met · week 1'], ['CTO', 'Champion', 'One customer view', 'Met · week 3'], ['CFO', 'Unknown', 'Payback < 12 months', 'Not met']] },
    { n: 'Fashion Group E', seg: 'Fashion', out: 120, tier: 'T1', owner: 'BD 1', stage: 'Qualified', warm: 'Roundtable attendee',
      com: [['CEO', 'Sponsor', 'Member growth', 'Roundtable · week 3'], ['CMO', 'Neutral', 'Campaign speed', 'Not met'], ['CTO', 'Blocker risk', 'Vendor lock-in', 'Not met'], ['CFO', 'Unknown', '—', 'Not met']] },
    { n: 'Pharmacy Chain C', seg: 'Pharmacy', out: 60, tier: 'T2', owner: 'BD 2', stage: 'Discovery', warm: 'CTO via partner', com: [] },
    { n: 'Beauty Chain I', seg: 'Beauty', out: 95, tier: 'T2', owner: 'BD 1', stage: 'Discovery', warm: 'Tender — cold', com: [] },
    { n: 'Home Living J', seg: 'Home', out: 70, tier: 'T2', owner: 'BD 2', stage: 'Lead', warm: 'None yet', com: [] },
    { n: 'Sports Retail K', seg: 'Sports', out: 55, tier: 'T1', owner: 'BD 1', stage: 'Qualified', warm: 'Roundtable attendee', com: [] },
    { n: 'Optical Chain L', seg: 'Optical', out: 110, tier: 'T1', owner: 'BD 2', stage: 'Qualified', warm: 'Partner (LINE) co-sell', com: [] },
    { n: 'Kids Retail M', seg: 'Specialty retail', out: 65, tier: 'T1', owner: 'BD 1', stage: 'Qualified', warm: 'Existing AIEM client', com: [] },
    { n: 'Pet Retail N', seg: 'Specialty retail', out: 52, tier: 'T2', owner: 'BD 2', stage: 'Discovery', warm: 'Webinar sign-up', com: [] },
    { n: 'Coffee Chain O', seg: 'F&B', out: 210, tier: 'T2', owner: 'BD 1', stage: 'Discovery', warm: 'Outbound reply', com: [] },
    { n: 'Bakery Chain D', seg: 'F&B', out: 35, tier: 'T3', owner: 'BD 2', stage: 'Lead', warm: '—', com: [] },
    { n: 'Electronics P', seg: 'Electronics', out: 150, tier: 'T2', owner: 'BD 1', stage: 'Lead', warm: 'Partner (POS vendor)', com: [] },
    { n: 'Stationery Q', seg: 'Specialty retail', out: 75, tier: 'T3', owner: 'BD 2', stage: 'Lead', warm: '—', com: [] },
    { n: 'Jewellery R', seg: 'Specialty retail', out: 60, tier: 'T2', owner: 'BD 1', stage: 'Lead', warm: 'Roundtable invite', com: [] },
    { n: 'Health Food S', seg: 'F&B', out: 85, tier: 'T2', owner: 'BD 2', stage: 'Lead', warm: 'Outbound reply', com: [] },
    { n: 'Shoe Chain T', seg: 'Fashion', out: 130, tier: 'T2', owner: 'BD 1', stage: 'Lead', warm: '—', com: [] },
    { n: 'Toy Chain U', seg: 'Specialty retail', out: 58, tier: 'T3', owner: 'BD 2', stage: 'Lead', warm: '—', com: [] },
    { n: 'Cosmetics V', seg: 'Beauty', out: 90, tier: 'T2', owner: 'BD 1', stage: 'Lead', warm: 'Webinar sign-up', com: [] },
    { n: 'Convenience Chain F', seg: 'Convenience', out: 900, tier: 'T4', owner: '—', stage: 'Parked', warm: 'Outside ICP size', com: [] },
  ],
  activities: [
    { a: 'CxO roundtable “Proving campaign ROI”', type: 'Own event', motion: 'ABM', owner: 'Head + BD', state: 'Done', next: 'Follow up 9 attendees', due: 'Week 5', budget: 100000, spent: 96000, names: 18, opps: 3 },
    { a: 'Targeted outreach, 60 named accounts (TH/EN)', type: 'Outbound', motion: 'ABM', owner: 'BD 1 + BD 2', state: 'Running', next: 'Sequence step 3', due: 'Week 5', budget: 20000, spent: 9000, names: 22, opps: 2 },
    { a: 'Partner webinar with POS vendor', type: 'Partner', motion: 'Partner', owner: 'Head + Mktg', state: 'Planned', next: 'Confirm co-host deck', due: 'Week 6', budget: 60000, spent: 0, names: 0, opps: 0 },
    { a: 'Joint account plans with LINE partner', type: 'Partner', motion: 'Partner', owner: 'Head', state: 'Running', next: 'Register 3 leads', due: 'Week 5', budget: 30000, spent: 5000, names: 6, opps: 1 },
    { a: 'Business-case briefings to AIEM clients', type: 'Expansion', motion: 'Expansion', owner: 'BD 2', state: 'Running', next: 'Brief 2 clients', due: 'Week 6', budget: 40000, spent: 8000, names: 5, opps: 1 },
    { a: 'One-pager TH/EN + ROI calculator', type: 'Content', motion: 'Assets', owner: 'Mktg', state: 'Done', next: 'Use in every proposal', due: '—', budget: 30000, spent: 28000, names: 0, opps: 0 },
    { a: 'Reserve', type: 'Reserve', motion: 'Reserve', owner: 'Head', state: '—', next: 'Hold for best motion at day 60', due: 'Day 60', budget: 20000, spent: 0, names: 0, opps: 0 },
  ],
  deals: [
    { n: 'Retail Group A — Repeat-Growth Pilot', acct: 'Retail Group A', stage: 'Proposal', val: 2000000, age: 9, ev: { sponsor: 1, budget: 1, date: 1, data: 0 }, src: 'Partner (POS vendor)', inf: ['Roundtable'], next: 'Review call week 5; CTO data sign-off; reprice to Alt A' },
    { n: 'F&B Chain B — Loyalty relaunch', acct: 'F&B Chain B', stage: 'Qualified', val: 2000000, age: 21, ev: { sponsor: 1, budget: 1, date: 0, data: 1 }, src: 'Expansion', inf: [], next: 'Book discovery workshop' },
    { n: 'Fashion Group E — Member growth', acct: 'Fashion Group E', stage: 'Qualified', val: 2000000, age: 14, ev: { sponsor: 1, budget: 0, date: 0, data: 0 }, src: 'Roundtable', inf: [], next: 'Meet CTO on lock-in concern' },
    { n: 'Sports Retail K — Repeat pilot', acct: 'Sports Retail K', stage: 'Qualified', val: 2000000, age: 52, ev: { sponsor: 1, budget: 1, date: 0, data: 0 }, src: 'Roundtable', inf: ['Outbound'], next: '' },
    { n: 'Optical Chain L — LINE journeys', acct: 'Optical Chain L', stage: 'Qualified', val: 2000000, age: 30, ev: { sponsor: 1, budget: 1, date: 1, data: 0 }, src: 'Partner (LINE)', inf: ['Webinar'], next: 'Proposal slot week 6' },
    { n: 'Kids Retail M — Retail Growth X-Ray', acct: 'Kids Retail M', stage: 'Qualified', val: 2000000, age: 61, ev: { sponsor: 0, budget: 1, date: 0, data: 0 }, src: 'Expansion', inf: [], next: '' },
  ],
  pack: [['Client goals and KPI', 1], ['Signed scope and exclusions', 1], ['Price and payment terms (40/30/30)', 1], ['Partner terms and attribution', 1], ['Data access status (CTO sign-off)', 0], ['Key contacts and buying committee', 1], ['Open risks and mitigations', 1]],
  pmAccepted: false,
  weeks: [
    { w: 1, act: 'Outreach 60 · meetings 6', disc: 2, prop: 1, book: 0, rev: 0, gp: 0, cash: 0, exp: 0 },
    { w: 2, act: 'Outreach 75 · meetings 7', disc: 2, prop: 1, book: 0, rev: 0, gp: 0, cash: 0, exp: 0 },
    { w: 3, act: 'Roundtable 18 names · meetings 10', disc: 2, prop: 1, book: 300000, rev: 0, gp: 0, cash: 300000, exp: 0 },
    { w: 4, act: 'Outreach 70 · meetings 9', disc: 2, prop: 1, book: 0, rev: 0, gp: 0, cash: 0, exp: 0 },
  ],
});

let S;
try { S = JSON.parse(localStorage.getItem(GC_KEY)) || GC_SEED(); } catch (e) { S = GC_SEED(); }
const save = () => { try { localStorage.setItem(GC_KEY, JSON.stringify(S)); } catch (e) {} };

// ---------- Calculations ----------
const WIN = 0.25, DEAL = 2000000, TARGET = 12000000;
const sigScore = s => Math.round((s.fit * 0.5 + s.pain * 0.3 + s.reach * 0.2) / 3 * 100);
const evCount = d => Object.values(d.ev).reduce((a, b) => a + b, 0);
const stale = d => d.age > 45;
function forecast() {
  const q = S.deals.filter(d => ['Qualified', 'Proposal', 'Negotiation'].includes(d.stage));
  const unw = q.reduce((a, d) => a + d.val, 0);
  const wtd = unw * WIN;
  const committed = q.filter(d => evCount(d) === 4 && d.stage === 'Negotiation').reduce((a, d) => a + d.val, 0);
  return { n: q.length, unw, wtd, committed };
}
function budget() {
  const b = S.activities.reduce((a, x) => a + x.budget, 0), sp = S.activities.reduce((a, x) => a + x.spent, 0);
  const opps = S.activities.reduce((a, x) => a + x.opps, 0);
  return { b, sp, opps, cpo: opps ? sp / opps : 0 };
}

// ---------- UI helpers ----------
const card = (h, body, cls = '') => `<div class="card ${cls}">${h ? `<h3>${h}</h3>` : ''}${body}</div>`;
const kpi = (v, l, s = '') => `<div class="kpi"><div class="kv">${v}</div><div class="kl">${l}</div>${s ? `<div class="ks">${s}</div>` : ''}</div>`;
const tag = (t, c = '') => `<span class="tag ${c}">${esc(t)}</span>`;
const tbl = (head, rows) => `<div class="tw"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const why = (jd, how) => `<div class="why"><b>JD link:</b> ${jd}<br><b>How I work:</b> ${how}</div>`;

const TABS = [
  ['loop', 'How it fits together'], ['signals', 'Signals'], ['accounts', 'Account map'], ['engage', 'Engage'],
  ['pipeline', 'Pipeline'], ['deal', 'Deal'], ['handover', 'Handover & expand'], ['review', 'Weekly review'],
];
let cur = (location.hash || '#loop').slice(1); let selAcct = 'Retail Group A';

const V = {
  loop() {
    const f = forecast(), b = budget();
    return `<h1>Growth Command</h1><p class="sub">One end-to-end view of how I run growth: from the first buying signal to the CEO’s weekly review. Built from methods I have used running a regional B2B business; every account, person and number here is fictional and matches the Jenosize assignment.</p>
    <div class="loop">${TABS.slice(1).map(([k, l], i) => `<a href="#${k}" class="step"><span>${i + 1}</span>${l}</a>`).join('<b>→</b>')}</div>
    <div class="kpis">${kpi(S.signals.length, 'buying signals this month', S.signals.filter(s => s.state === 'Routed').length + ' routed to an owner')}${kpi(S.accounts.filter(a => a.tier !== 'T4').length, 'ICP accounts mapped', S.accounts.filter(a => a.com.length).length + ' with full buying committee')}${kpi(THB(b.sp) + ' / ' + THB(b.b), 'GTM budget used', THB(b.cpo) + ' per new opportunity')}${kpi(THB(f.unw), 'qualified pipeline', 'weighted ' + THB(f.wtd) + ' · committed ' + THB(f.committed))}</div>
    ${card('Follow one deal end to end: Retail Group A (80 stores)', `<ol class="steps"><li><b>Signals:</b> new CMO with a brief to prove campaign ROI → scored ${sigScore(S.signals[0])}/100, routed to BD 1.</li><li><b>Account map:</b> CEO sponsor, CMO champion, CTO conditional, <b>CFO not yet met</b> — the gap to close.</li><li><b>Engage:</b> warm intro from the POS partner; CEO attended the roundtable.</li><li><b>Pipeline:</b> Proposal stage, 3 of 4 evidence checks; data owner missing, so not committed.</li><li><b>Deal:</b> client offer fails 35% → Alt A 2.9m on 40/30/30 (Deal Desk).</li><li><b>Handover:</b> 6 of 7 packet items ready; PM cannot accept until CTO signs data access.</li><li><b>Weekly review:</b> X-Ray 0.3m booked and collected; pilot stays out of committed.</li></ol>`)}
    ${why('“Own pipeline qualification, CRM hygiene, stage evidence, forecasting and win/loss learning”; “map buying committees”; “separate hypotheses from validated demand”.', 'one dataset, every screen owned by a named role, and nothing moves forward without evidence.')}`;
  },
  signals() {
    const rows = S.signals.map(s => [esc(s.acct), esc(s.type), esc(s.src), `<b>${sigScore(s)}</b>`, tag(s.state, s.state === 'Routed' ? 'ok' : s.state === 'Parked' ? 'mut' : 'warn'),
      s.state === 'New' ? `<button data-route="${s.id}">Route to owner</button>` : '']);
    return `<h2>1 · Signals</h2><p class="sub">Buying signals from public sources, scored against the ICP and routed to an owner within 48 hours.</p>
    ${card('', tbl(['Account', 'Signal', 'Source', 'Score', 'State', ''], rows) + `<p class="note">Score = ICP fit 50% (50–300 outlets, data split) + pain 30% + reachability 20%, each 0–3. Under 40 is parked; outside ICP size is parked whatever the pain.</p>`)}
    ${why('“Select priority sectors, ICPs and buyer problems”; “spot opportunities”.', 'a rule anyone can apply, so the team does not depend on one person’s instinct.')}`;
  },
  accounts() {
    const a = S.accounts.find(x => x.n === selAcct) || S.accounts[0];
    const rows = S.accounts.map(x => [`<a href="#accounts" data-acct="${esc(x.n)}">${esc(x.n)}</a>${x.anchor ? ' ' + tag('anchor', 'acc') : ''}`, esc(x.seg), x.out, tag(x.tier, x.tier === 'T1' ? 'ok' : x.tier === 'T4' ? 'mut' : ''), esc(x.owner), esc(x.stage), esc(x.warm)]);
    const com = a.com.length ? tbl(['Role', 'Stance', 'Cares about', 'Last touch'], a.com.map(c => [`<b>${c[0]}</b>`, tag(c[1], /Sponsor|Champion/.test(c[1]) ? 'ok' : /Blocker|Unknown/.test(c[1]) ? 'bad' : 'warn'), esc(c[2]), esc(c[3])])) : '<p class="note">Committee not mapped yet: first task in discovery.</p>';
    const gaps = a.com.filter(c => /Unknown|Blocker/.test(c[1])).map(c => c[0]);
    return `<h2>2 · Account map</h2><p class="sub">20 accounts (19 inside the ICP) with tier, owner, stage and warm path. Click an account to see its buying committee.</p>
    ${card('Buying committee: ' + esc(a.n), com + (gaps.length ? `<div class="bad-box" style="margin-top:10px">Gap to close: ${gaps.join(', ')} not yet on side. No proposal goes out without the CFO view on ROI.</div>` : ''))}
    ${card('Accounts', tbl(['Account', 'Segment', 'Outlets', 'Tier', 'Owner', 'Stage', 'Warm path'], rows) + `<p class="note">T1 act now · T2 build · T3 nurture · T4 parked. One owner per account; partners never own the client.</p>`)}
    ${why('“Map buying committees”; “account plans”.', 'every deal shows who decides, what each person cares about and where we are blind.')}`;
  },
  engage() {
    const b = budget();
    const rows = S.activities.map(x => [esc(x.a), esc(x.motion), esc(x.owner), tag(x.state, x.state === 'Done' ? 'ok' : x.state === 'Running' ? 'warn' : ''), esc(x.next), esc(x.due), THB(x.budget), THB(x.spent), x.names, x.opps]);
    return `<h2>3 · Engage</h2><p class="sub">Every GTM activity has four fields: owner, state, next action, due date. Names met attach to accounts; opportunities attach to the activity that produced them.</p>
    <div class="kpis">${kpi(THB(b.b), '90-day budget', 'excl. salaries')}${kpi(THB(b.sp), 'spent by week ' + S.week, Math.round(b.sp / b.b * 100) + '% of budget')}${kpi(b.opps, 'opportunities created', '')}${kpi(THB(b.cpo), 'cost per opportunity', 'stop rule: > THB 30k per qualified deal')}</div>
    ${card('', tbl(['Activity', 'Motion', 'Owner', 'State', 'Next action', 'Due', 'Budget', 'Spent', 'Names', 'Opps'], rows))}
    ${why('“A measurable 30/60/90-day GTM portfolio” with stop/scale criteria.', 'spend is tied to outcomes weekly, so we move money to what works by day 60.')}`;
  },
  pipeline() {
    const f = forecast();
    const ev = d => ['sponsor', 'budget', 'date', 'data'].map(k => d.ev[k] ? '✓ ' + k : `<span class="neg-t">✗ ${k}</span>`).join(' · ');
    const rows = S.deals.map(d => [esc(d.n), esc(d.stage), THB(d.val), d.age + (stale(d) ? ' ' + tag('stale', 'bad') : ''), ev(d), d.next ? esc(d.next) : '<span class="neg-t">No next step</span>']);
    const st = S.deals.filter(stale).length, nn = S.deals.filter(d => !d.next).length;
    return `<h2>4 · Pipeline</h2><p class="sub">Stage evidence decides the stage, not opinion. Weekly leaders’ review looks only at closures and active pipeline.</p>
    <div class="kpis">${kpi(f.n, 'qualified opportunities', 'need 24 for THB 12m at 25%')}${kpi(THB(f.unw), 'unweighted', '')}${kpi(THB(f.wtd), 'weighted (25%)', '')}${kpi(THB(f.committed), 'committed', 'all 4 evidence checks + negotiation')}</div>
    ${card('', tbl(['Deal', 'Stage', 'Value', 'Days in stage', 'Evidence', 'Next step'], rows))}
    <div class="grid2">${card('This week’s review actions', `<ul><li>${st} stale deal(s) over 45 days → re-qualify or disqualify this week.</li><li>${nn} deal(s) with no next step → owner fixes before Friday.</li><li>Capacity: ${S.weeks[S.weeks.length - 1].disc}/2 discoveries and ${S.weeks[S.weeks.length - 1].prop}/1 proposal used this week.</li></ul>`)}
    ${card('Gap to THB 12m', `<p>Need 24 qualified at 25% → have ${f.n}. Gap <b>${24 - f.n}</b> deals (${THB((24 - f.n) * DEAL)}). Scenarios 4m / 8m / 12m / 14m are in the Deal Desk; this screen shows the evidence behind them.</p>`)}</div>
    ${why('“Pipeline qualification, CRM hygiene, stage evidence, forecasting”; “prioritise and disqualify rather than inflate pipeline”.', 'three forecast views never mixed; stale and next-step checks every week.')}`;
  },
  deal() {
    const st = [['Client offer', 2.4, 1.5, 0.2, 0, 'Signing'], ['Alt A · open at 2.9m', 2.9, 1.5, 0.4, 0.3, 'Pro-rata'], ['Alt B · same budget', 2.4, 1.25, 0.4, 0.3, 'Pro-rata']].map(([n, p, c, s1, m, t]) => {
      const fee = p * 0.1, con = p - c - fee, pre = p * (s1 + m), feeOut = t === 'Signing' ? fee : fee * (s1 + m), net = pre - feeOut - c * 0.6;
      return [n, THB(p * 1e6), THB(con * 1e6) + ' · ' + (con / p * 100).toFixed(1) + '%', con / p >= 0.35 ? tag('Pass', 'ok') : tag('Fail', 'bad'), `<span class="${net < 0 ? 'neg-t' : 'pos-t'}">${THB(net * 1e6)}</span>`];
    });
    return `<h2>5 · Deal</h2><p class="sub">Qualification, economics and approval run in the Deal Desk. This is the summary for Retail Group A.</p>
    ${card('', tbl(['Structure', 'Price', 'Contribution', '35% rule', 'Net cash before acceptance'], st) + `<div class="verdict warn">Decision: renegotiate — open at Alt A, floor 2.75m, fallback Alt B.</div><p style="margin-top:10px"><a class="btn" href="../#deal">Open the full Deal Desk →</a></p>`)}
    ${why('“Validate pricing, delivery cost, margin, partner economics, payment terms and scope before making commitments.”', 'no price goes out until the numbers pass the guardrail and Finance has seen the cash.')}`;
  },
  handover() {
    const ready = S.pack.filter(p => p[1]).length;
    const rows = S.pack.map((p, i) => [`<label><input type="checkbox" data-pack="${i}" ${p[1] ? 'checked' : ''}> ${esc(p[0])}</label>`]);
    const can = ready === S.pack.length;
    return `<h2>6 · Handover &amp; expand</h2><p class="sub">The PM accepts the deal-to-delivery packet before kickoff. Credit counts only after acceptance.</p>
    <div class="grid2">${card('Packet: Retail Group A (' + ready + '/' + S.pack.length + ')', tbl(['Item'], rows) + `<p style="margin-top:10px"><button data-act="accept" ${can ? '' : 'disabled'}>PM accepts handover</button> ${S.pmAccepted ? tag('Accepted', 'ok') : can ? '' : tag('Blocked: complete every item', 'bad')}</p>`)}
    ${card('Expansion plays (owned by BD after go-live)', `<ul><li><b>Phase 2:</b> all 80 stores once mature cohorts beat the holdout (week 16–20).</li><li><b>Recurring:</b> convert to AIEM Data package (Nara + Panya, 3.28m yr 1).</li><li><b>Proof:</b> Marketing turns the readout into a case study for the next chain.</li></ul><p class="note">Owner of the KPI readout: PM. Owner of expansion: BD. Head reviews monthly.</p>`)}</div>
    ${why('“Clear handover and expansion accountability; technical sign-off stays with the technical owner.”', 'a rainmaker cannot skip the packet; the system blocks it, so coaching is about quality, not policing.')}`;
  },
  review() {
    const f = forecast(), cum = S.weeks.reduce((a, w) => a + w.book, 0);
    const rows = S.weeks.map(w => [`W${w.w}`, esc(w.act), w.disc + '/2', w.prop + '/1', THB(w.book), THB(w.rev), THB(w.gp), THB(w.cash)]);
    const attr = S.deals.reduce((m, d) => { m[d.src] = (m[d.src] || 0) + d.val; return m; }, {});
    const total = Object.values(attr).reduce((a, b) => a + b, 0);
    return `<h2>7 · Weekly review (CEO one-page)</h2><p class="sub">Five ledgers kept apart: activity, bookings, recognised revenue, gross profit, cash. Pipeline is shown separately and never added to bookings.</p>
    <div class="kpis">${kpi(THB(cum), 'bookings to date', 'X-Ray 0.3m (credited to pilot)')}${kpi(THB(0), 'recognised revenue', 'milestone not yet accepted')}${kpi(THB(300000), 'cash collected', 'X-Ray paid before kickoff')}${kpi(THB(f.wtd), 'weighted pipeline', 'committed ' + THB(f.committed))}</div>
    ${card('Weeks 1–4 (illustrative)', tbl(['Week', 'Activity', 'Discoveries', 'Proposals', 'Bookings', 'Revenue', 'Gross profit', 'Cash'], rows))}
    <div class="grid2">${card('Partner attribution: one source per deal', tbl(['Sourced by', 'Pipeline', 'Share'], Object.entries(attr).map(([k, v]) => [esc(k), THB(v), Math.round(v / total * 100) + '%'])) + `<p class="note">Total ${THB(total)} = pipeline counted once. Influence (roundtable, webinar) is logged on the deal, not added.</p>`)}
    ${card('Decisions needed from the CEO this week', `<ol><li>Approve Alt A terms for Retail Group A (2.9m, 40/30/30).</li><li>Confirm the proposal capacity lever: a second proposal slot from week 6.</li><li>Note: 2 stale deals will be disqualified, so pipeline drops before it grows.</li></ol>`)}</div>
    ${why('“Distinguish bookings, recognised revenue, gross profit and cash”; “attribution without double counting”.', 'the CEO sees the truth in one page every Friday, including bad news first.')}`;
  },
};

function nav() { $('#nav').innerHTML = TABS.map(([k, l], i) => `<a href="#${k}" class="${k === cur ? 'on' : ''}"><span class="num">${i ? String(i).padStart(2, '0') : '◎'}</span>${l}</a>`).join('') + `<div class="ng">More</div><a href="../"><span class="num">↗</span>Deal Desk</a>`; }
function render() { if (!V[cur]) cur = 'loop'; nav(); $('#main').innerHTML = V[cur](); }
window.addEventListener('hashchange', () => { cur = location.hash.slice(1); render(); window.scrollTo(0, 0); });
document.addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.route) { const s = S.signals.find(x => x.id === t.dataset.route); s.state = sigScore(s) >= 40 ? 'Routed' : 'Parked'; save(); render(); }
  if (t.dataset.acct) { e.preventDefault(); selAcct = t.dataset.acct; render(); }
  if (t.dataset.act === 'accept') { S.pmAccepted = true; save(); render(); }
  if (t.dataset.act === 'reset') { S = GC_SEED(); save(); render(); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.pack !== undefined) { S.pack[+t.dataset.pack][1] = t.checked ? 1 : 0; if (!t.checked) S.pmAccepted = false; save(); render(); } });
render();
