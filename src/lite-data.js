// ===== Deal Desk (lite) data: recipes, agents, funnel tracker =====
const LITE_SEED = () => ({
  v: '1.0',
  structures: SEED().structures,
  brief: SEED().brief,
  sel: 0,
  // ---------- Reverse planner + weekly funnel tracking ----------
  plan: { target: 12000000, months: 6, dealSize: 2000000, cycleDays: 120, rates: { win: 0.25, sqlToQual: 0.6, mqlToSql: 0.25, callToMql: 0.1 }, useCredit: true },
  weeks: [
    { w: 'W1', calls: 60, meetings: 6, discoveries: 2, qualified: 1, proposals: 1, won: 0 },
    { w: 'W2', calls: 75, meetings: 7, discoveries: 2, qualified: 1, proposals: 1, won: 0 },
  ],
  // ---------- Agent pod ----------
  ai: { on: false, model: 'claude-sonnet-5-5' }, // API key is never saved
  hours: { // baseline hours per week the pod spends on each task, and share an agent removes (assumptions to validate)
    prospecting: { label: 'Account research & list building', role: 'BD', base: 8, cut: 0.6 },
    outreach: { label: 'Writing outreach & follow-ups', role: 'BD', base: 6, cut: 0.6 },
    discovery: { label: 'Discovery meeting prep', role: 'BD + Solution', base: 4, cut: 0.5 },
    proposal: { label: 'Detailed proposal writing', role: 'Solution', base: 12, cut: 0.5 },
    dealdesk: { label: 'Deal checks, approvals & forecast', role: 'Finance + Head', base: 4, cut: 0.6 },
    ready: { label: 'Client data checks before Phase 0', role: 'Solution + Engineering', base: 6, cut: 0.5 },
    readout: { label: 'Pilot readout & expansion case', role: 'PM + BD', base: 4, cut: 0.5 },
  },
  accounts: [ // fictional sample accounts — no real companies
    { name: 'Retail Group A', sector: 'retail', outlets: 80, line: true, loyalty: false, trigger: 'New CMO hired this year' },
    { name: 'F&B Chain B', sector: 'retail', outlets: 140, line: true, loyalty: true, trigger: 'Opening 20 new outlets' },
    { name: 'Pharmacy Chain C', sector: 'retail', outlets: 60, line: false, loyalty: true, trigger: '' },
    { name: 'Bakery Chain D', sector: 'retail', outlets: 35, line: true, loyalty: false, trigger: 'Launched delivery app' },
    { name: 'Fashion Group E', sector: 'fashion', outlets: 120, line: true, loyalty: true, trigger: 'Member growth stalled' },
    { name: 'Convenience Chain F', sector: 'retail', outlets: 900, line: true, loyalty: true, trigger: '' },
    { name: 'Property Developer G', sector: 'property', outlets: 0, line: true, loyalty: false, trigger: '4 project launches planned' },
    { name: 'Insurer H', sector: 'bfsi', outlets: 0, line: false, loyalty: false, trigger: 'Agent channel under pressure' },
  ],
  out: { persona: 'CMO', lang: 'EN', account: 'Retail Group A', recipe: 'r1' },
  disc: { account: 'Retail Group A', recipe: 'r1', who: { CEO: true, CMO: true, CTO: true, CFO: false } },
  prop: { account: 'Retail Group A', recipe: 'r1', pain: 'Repeat purchase flat; campaign ROI not provable (client view — baseline not yet measured)', baseline: false, data: false, budget: '2–3m', timeline: '12 weeks', structure: 1 },
  crmDeals: [
    { name: 'Retail Group A pilot', stage: 'Proposal', days: 9, next: 'Review call 4 Dec', value: 2900000, agents: 0 },
    { name: 'F&B Chain B – AIEM Data', stage: 'Qualified', days: 21, next: '', value: 3280000, agents: 2 },
    { name: 'Insurer H – AIEM Commerce', stage: 'Qualified', days: 48, next: '', value: 3280000, agents: 2 },
    { name: 'Bakery Chain D', stage: 'Discovery', days: 70, next: '', value: 2000000, agents: 1 },
    { name: 'Fashion Group E', stage: 'Discovery', days: 6, next: 'Send data checklist', value: 2000000, agents: 1 },
  ],
  delivery: { hoursPerWeek: 120, setupPerAgent: 371, setupWeeks: 8 },
  // ---------- Path to 12m: levers (assumptions to prove by day 60) ----------
  bridge: { propsA: 2, cycleC: 90, bundleQual: 4, bundleWin: 0.25, bundleValue: 2000000, actual: { cycle: '', bundles: 0 } },
  // ---------- Fast-track pair: Prom (data readiness) and Tor (readout & expansion) ----------
  ready: { account: 'Retail Group A', cols: 'member_id, phone, store_id, txn_date, receipt_no, net_amount, sku', months: 14, consent: false, lineIds: false, owner: true },
  readout: { account: 'Retail Group A', tBefore: 0.18, tAfter: 0.215, hBefore: 0.18, hAfter: 0.185, minLift: 0.015, members: 4000, marginVisit: 105, stores: 70, roi: 3 },
  bcase: { stores: 80, members: 4000, basket: 350, margin: 0.3, lift: 0.03, pilotCost: 2900000, scaleCost: 3280000, liveMonths: 9 },
  score: { sel: 1, signWeek: 10, lag: 4 }, // weekly scorecard demo: which deal structure, signed in which week, payment lag in weeks
  agentOut: {},
  weekly: { forecastCall: 4000000 },
});

// ---------- Solution recipes: new offers built from Jenosize's existing products ----------
// Product names from jenosize.com (read 30 Nov 2026). Capabilities beyond the site's own descriptions are marked "to confirm".
const RECIPES = [
  { id: 'r1', name: 'Retail Growth Accelerator', sector: 'retail', buyer: 'CEO / CMO of 50–300-outlet retail & F&B chains', problem: 'Repeat purchase flat; campaign ROI not provable', reuse: ['Growth X-Ray (retail edition)', 'Growth Cloud: CRM, ChatHub, Loyalty', 'AIEM Nara (loyalty & CRM: receipt points, missions)', 'Gamification & Loyalty'], build: 'Holdout-store measurement kit', next: 'AIEM Data package (Nara + Panya, 3.28m yr 1)', anchor: true },
  { id: 'r2', name: 'Store Staff Sell-More', sector: 'retail', buyer: 'COO / HR of chains with large store teams', problem: 'Staff don’t push member sign-ups or upsell; rewards are manual', reuse: ['HappyWork points & coins', 'Growth Cloud member records', 'Gamification & Loyalty'], build: 'Link staff coins to member sign-ups (integration to confirm)', next: 'HappyWork Core / Pro rollout' },
  { id: 'r3', name: 'Trade Partner Growth Loop', sector: 'fmcg', buyer: 'CMO / trade marketing at FMCG brands and distributors', problem: 'Trade spend and retail media without sell-out proof', reuse: ['SaleSync trade tiers & AI shelf scan', 'Retail Media Growth (cost per traceable order)', 'AIEM Sense (competitor promotions)'], build: 'Sell-in to sell-out view per trade partner', next: 'SaleSync rollout + monthly report card' },
  { id: 'r4', name: 'Branch Service-to-Sale', sector: 'bfsi', buyer: 'Heads of branch / service networks at banks and insurers', problem: 'Service calls never turn into sales; staff can’t follow up', reuse: ['AIEM Mali (voice & service)', 'AIEM Win (sales in chat)', 'Growth Cloud ChatHub', 'Compliance + PDPA skill'], build: 'Service-to-offer rules approved by compliance', next: 'AIEM Commerce package (Win + Mali)' },
  { id: 'r5', name: 'Event-to-Pipeline', sector: 'b2b', buyer: 'B2B and property marketing heads running events and showrooms', problem: 'Event leads lost in spreadsheets; no follow-up within 24h', reuse: ['Event service', 'AIEM Win + Mini-CRM', 'Kla (proposed outbound role)'], build: 'QR capture + same-day follow-up sequence', next: 'AIEM Solo (Win)' },
  { id: 'r6', name: 'Frontline Hiring Engine', sector: 'retail', buyer: 'HR heads of chains with high staff turnover', problem: 'Store roles stay vacant; screening is slow and manual', reuse: ['HappyWork Pro (Happy Recruitment)', 'AIEM HR use case: screening & onboarding'], build: 'Screening flow for store roles', next: 'HappyWork Pro + AIEM Solo' },
  { id: 'r7', name: 'Enterprise Sales Pack', sector: 'b2b', buyer: 'B2B companies selling to buying committees — Jenosize first', problem: 'Consultative selling is manual: research, outreach, proposals, deal checks', reuse: ['AIEM Panya (Second Brain)', 'AIEM Win for inbound', 'Mini-CRM / HubSpot / Salesforce MCP'], build: '5 proposed roles: Scout, Kla, Jai, Plan, Kom', next: 'New AIEM function pack' },
  { id: 'r8', name: 'Public Programme Growth', sector: 'gov', buyer: 'Agencies running SME or export programmes', problem: 'Programme impact hard to show; TOR-driven buying', reuse: ['Growth X-Ray', 'Event service', 'Growth Cloud participant records'], build: 'Participant funnel + outcome dashboard', next: 'Multi-year programme contract' },
];
const SECTOR_NAMES = { retail: 'Retail & F&B', fashion: 'Fashion & lifestyle', property: 'Property', bfsi: 'Banking & insurance', fmcg: 'FMCG', b2b: 'B2B services', gov: 'Government' };
