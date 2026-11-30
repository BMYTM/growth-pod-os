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
    crm: { label: 'CRM updates & forecast', role: 'BD + Head', base: 4, cut: 0.6 },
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
    { name: 'Qualified opp 1', stage: 'Qualified', days: 21, next: '', value: 2000000 },
    { name: 'Qualified opp 2', stage: 'Proposal', days: 9, next: 'Review call 4 Dec', value: 2000000 },
    { name: 'Qualified opp 3', stage: 'Qualified', days: 48, next: '', value: 2000000 },
    { name: 'Discovery 1', stage: 'Discovery', days: 70, next: '', value: 2000000 },
    { name: 'Discovery 2', stage: 'Discovery', days: 6, next: 'Send data checklist', value: 2000000 },
  ],
  agentOut: {},
  weekly: { forecastCall: 4000000 },
});

// ---------- Solution recipes: new offers built from Jenosize's existing products ----------
// Product names from jenosize.com (read 30 Nov 2026). Capabilities beyond the site's own descriptions are marked "to confirm".
const RECIPES = [
  { id: 'r1', name: 'Retail Repeat-Growth Pilot', sector: 'retail', buyer: 'CEO / CMO of 50–300-outlet retail & F&B chains', problem: 'Repeat purchase flat; campaign ROI not provable', reuse: ['Jenosize Growth Cloud', 'LINE OA (LINE Agency Partner)', 'Gamification & Loyalty', 'Consulting'], build: 'Holdout-store measurement template; POS identity match', anchor: true },
  { id: 'r2', name: 'Store Staff Sell-More Kit', sector: 'retail', buyer: 'COO / HR of chains with large store teams', problem: 'Staff don’t push member sign-ups or upsell; incentives are manual', reuse: ['HappyWork (people platform)', 'Gamification & Loyalty', 'Jenosize Growth Cloud'], build: 'Staff leaderboard linked to sign-ups (HappyWork integration to confirm)' },
  { id: 'r3', name: '24/7 AI Sales Desk', sector: 'property', buyer: 'Sales heads at developers, insurers, auto dealers', problem: 'Leads go cold before sales calls back', reuse: ['AIEM (AI Employee)', 'SaleSync', 'LINE OA'], build: 'Lead-qualification script per sector; hand-off rules to human sales' },
  { id: 'r4', name: 'Brand Retail-Media Accelerator', sector: 'fmcg', buyer: 'CMO / trade marketing at FMCG brands', problem: 'Retail-media and promo spend without sell-out proof', reuse: ['Retail Media Growth', 'Creative & Marketing', 'Jenosize Growth Cloud'], build: 'Promo-lift measurement with retailer data' },
  { id: 'r5', name: 'Chat-to-Order Concierge', sector: 'fashion', buyer: 'E-commerce heads at F&B, fashion, beauty brands', problem: 'Chat enquiries don’t convert to orders', reuse: ['Agentic Commerce', 'AIEM (AI Employee)', 'LINE OA'], build: 'Catalogue + order hand-off to the client’s shop (to confirm)' },
  { id: 'r6', name: 'Event-to-Pipeline Engine', sector: 'b2b', buyer: 'B2B marketing heads running trade shows', problem: 'Booth leads lost in spreadsheets; no follow-up within 24h', reuse: ['Event services', 'SaleSync', 'Jenosize Growth Cloud'], build: 'QR lead capture + same-day follow-up journeys' },
  { id: 'r7', name: 'Frontline Hiring Engine', sector: 'retail', buyer: 'HR heads of chains with high staff turnover', problem: 'Store roles stay vacant; hiring is slow and manual', reuse: ['HappyRecruit.AI', 'HappyWork', 'AIEM (AI Employee)'], build: 'Screening flow for store roles (capabilities to confirm)' },
  { id: 'r8', name: 'Public Programme Growth Kit', sector: 'gov', buyer: 'Agencies running SME or export programmes', problem: 'Programme impact hard to show; TOR-driven buying', reuse: ['Consulting', 'Technology & AI', 'Event services'], build: 'Participant funnel + outcome dashboard' },
];
const SECTOR_NAMES = { retail: 'Retail & F&B', fashion: 'Fashion & lifestyle', property: 'Property', bfsi: 'Banking & insurance', fmcg: 'FMCG', b2b: 'B2B services', gov: 'Government' };
