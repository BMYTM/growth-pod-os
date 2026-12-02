// ===== Seed data: assignment inputs (fictional) + Jenosize public offerings =====
const SEED = () => ({
  version: '1.0',
  meta: { owner: 'Head of Business Growth Architect & Solution Consulting', deputy: 'Solution Consultant', updated: '2026-12-01' },

  // ---------- Assignment inputs (from the brief; fictional) ----------
  brief: {
    target: 12000000, months: 6, dealSize: 2000000, winRate: 0.25, cycleMin: 90, cycleMax: 150,
    leads: 40, discoveries: 10, qualified: 6, committedDeals: 0,
    budget: 300000, guard: 0.35, discPerWeek: 2, propPerWeek: 1,
    pod: [
      { role: 'BD consultant', fte: 2 }, { role: 'Solution consultant', fte: 1 }, { role: 'Marketing', fte: 0.5 },
      { role: 'Shared Eng/PM', fte: 0, note: '2 discovery workshops + 1 detailed proposal per week' },
    ],
  },

  // ---------- Deal structures ----------
  structures: [
    { id: 'offer', name: 'Client offer (as given)', price: 2400000, cost: 1500000, partnerPct: 0.1, partnerTiming: 'Signing', pSign: 0.2, pMile: 0, pAcc: 0.8, fundedPct: 0.6, guard: 0.35, note: 'Brief inputs.' },
    { id: 'altA', name: 'Alt A: open at 2.9m, 40/30/30', price: 2900000, cost: 1500000, partnerPct: 0.1, partnerTiming: 'Pro-rata', pSign: 0.4, pMile: 0.3, pAcc: 0.3, fundedPct: 0.6, guard: 0.35, note: 'Same scope and cost. Open at 2.9m (38.3%, THB 95k cost headroom above 35%); walk-away floor 2.75m (35.5%) only after Delivery validates cost. 40% before kickoff, 30% at data sign-off, 30% at acceptance. Partner paid as client pays — needs partner agreement.' },
    { id: 'altB', name: 'Alt B: same budget, less scope', price: 2400000, cost: 1250000, partnerPct: 0.1, partnerTiming: 'Pro-rata', pSign: 0.4, pMile: 0.3, pAcc: 0.3, fundedPct: 0.6, guard: 0.35, note: 'Scope cut (1 journey instead of 2). Target cost 1.25m leaves THB 70k headroom under the 1.32m cap; Delivery must re-estimate before offering.' },
    { id: 'disc', name: 'Client ask: 15% discount', price: 2040000, cost: 1500000, partnerPct: 0.1, partnerTiming: 'Signing', pSign: 0.2, pMile: 0, pAcc: 0.8, fundedPct: 0.6, guard: 0.35, note: '2.4m x 85%. Same scope, same cost.' },
    { id: 'diag', name: 'Retail Growth X-Ray (2 weeks)', price: 300000, cost: 150000, partnerPct: 0.1, partnerTiming: 'Signing', pSign: 1, pMile: 0, pAcc: 0, fundedPct: 1, guard: 0.35, note: 'Proposed entry offer for the exercise, not a confirmed Jenosize price. Paid in full before kickoff. Credited against the pilot if signed within 60 days; bookings counted once.' },
  ],

  // ---------- Jenosize public offerings (jenosize.com, read 30 Nov 2026) ----------
  offerings: {
    solutions: ['Drive Business Growth', 'Enterprise Software & AI', 'Creative & Marketing', 'People Solution', 'AI Agentic Commerce & Marketing', 'Retail Media Growth'],
    services: ['Consulting', 'Marketing', 'Event', 'Technology & AI', 'Venture Building', 'People Growth & Transformation'],
    products: ['Jenosize Growth Cloud', 'AIEM (AI Employee)', 'HappyWork', 'Gamification & Loyalty', 'SaleSync', 'Agentic Commerce'],
    partners: ['AWS Partner Network', 'Microsoft AI Cloud Partner', 'Meta Business Partner', 'LINE Agency / Developer Partner'],
    sectors: ['Retail', 'FMCG', 'Banking & Insurance', 'Fashion', 'Property', 'Government / Public Sector'],
    source: 'https://www.jenosize.com/',
  },

  // ---------- Growth architecture: sector x ICP x offer (all start as hypotheses) ----------
  weights: { size: 0.2, fit: 0.3, reference: 0.2, dealSize: 0.15, cycle: 0.15 },
  sectors: [
    { id: 'retail', sector: 'Retail & F&B chains', icp: 'Thai chains with 50–300 outlets, POS + LINE OA, data in silos', problem: 'Repeat purchase flat; campaign ROI cannot be tied to store sales', offer: 'Customer Growth Pilot (12 wks): link store + online customers, AI-ranked journeys, holdout-store measurement', assets: 'Growth Cloud, LINE OA, Gamification & Loyalty', scores: { size: 4, fit: 5, reference: 5, dealSize: 3, cycle: 4 }, status: 'Hypothesis', evidence: 'Public retail references on jenosize.com; no live discovery yet' },
    { id: 'fmcg', sector: 'FMCG brands', icp: 'Brands selling through modern trade with trade-promo budgets', problem: 'Trade and retail-media spend without sell-out proof', offer: 'Retail Media ROI Sprint: measure promo lift with retailer data, reallocate spend', assets: 'Retail Media Growth, Creative & Marketing', scores: { size: 4, fit: 4, reference: 3, dealSize: 3, cycle: 3 }, status: 'Hypothesis', evidence: 'Market shift to retail media networks' },
    { id: 'bfsi', sector: 'Banking & Insurance', icp: 'Mid-size insurers / consumer lenders with agent or branch sales', problem: 'Lead-to-policy conversion low; agents slow to follow up', offer: 'Agentic Lead Nurture Pilot: AI employee qualifies and books agents', assets: 'AIEM, SaleSync, Microsoft AI Cloud', scores: { size: 4, fit: 3, reference: 2, dealSize: 4, cycle: 2 }, status: 'Hypothesis', evidence: 'Sector listed on site; regulated data adds cycle time' },
    { id: 'fashion', sector: 'Fashion & lifestyle', icp: 'Multi-brand fashion retailers with loyalty programmes', problem: 'Loyalty members inactive; discount-led sales', offer: 'Loyalty Re-activation Programme with gamification', assets: 'Gamification & Loyalty, Creative', scores: { size: 3, fit: 4, reference: 2, dealSize: 2, cycle: 4 }, status: 'Hypothesis', evidence: 'Sector listed on site' },
    { id: 'property', sector: 'Property developers', icp: 'Developers launching 3+ projects a year', problem: 'High cost per site visit; leads lost between agency and sales office', offer: 'Lead-to-Visit Automation with AI follow-up', assets: 'SaleSync, AIEM, Meta partner', scores: { size: 3, fit: 3, reference: 1, dealSize: 3, cycle: 3 }, status: 'Hypothesis', evidence: 'Sector listed on site' },
    { id: 'gov', sector: 'Government / public', icp: 'Agencies with citizen or SME programmes', problem: 'Digital programmes hard to measure; TOR-driven buying', offer: 'Programme Growth & Measurement Framework', assets: 'Consulting, Technology & AI, MoF registered consultant', scores: { size: 3, fit: 3, reference: 4, dealSize: 3, cycle: 1 }, status: 'Hypothesis', evidence: 'Long-standing public-sector partner per site' },
  ],
  accountPlans: [ // fictional accounts — no real targets named
    { account: 'Retail Group A (80 stores)', sector: 'retail', committee: 'CEO, CMO, CTO, CFO', play: 'Anchor pilot', nextStep: 'Paid Phase 0 proposal', value: 2400000 },
    { account: 'F&B Chain B (140 outlets)', sector: 'retail', committee: 'CEO, CMO', play: 'Roundtable invite', nextStep: 'Discovery', value: 2000000 },
    { account: 'Pharmacy Chain C (60 stores)', sector: 'retail', committee: 'COO, CMO', play: 'LINE OA partner intro', nextStep: 'Discovery', value: 2000000 },
    { account: 'FMCG Brand D', sector: 'fmcg', committee: 'CMO, Trade Mktg', play: 'Retail-media audit', nextStep: 'Hypothesis test', value: 1500000 },
  ],

  // ---------- GTM portfolio (30/60/90) ----------
  gtm: [
    { window: 'Day 1–30', action: 'Re-score 6 qualified deals with stage evidence', owner: 'Head', budget: 0, metric: 'Deals re-scored', target: 6, actual: 0 },
    { window: 'Day 1–30', action: 'Offer one-pager TH/EN + 60-account list', owner: 'Marketing + BD', budget: 80000, metric: 'Accounts listed', target: 60, actual: 0 },
    { window: 'Day 31–60', action: 'CxO roundtable “Proving campaign ROI”', owner: 'Head + BD', budget: 120000, metric: 'CxOs attended', target: 15, actual: 0 },
    { window: 'Day 31–60', action: 'Live discoveries on the focused offer', owner: 'Solution', budget: 0, metric: 'Discoveries held', target: 8, actual: 0 },
    { window: 'Day 61–90', action: 'Partner co-hosted webinar (LINE / AWS)', owner: 'Marketing + partner', budget: 40000, metric: 'Partner-sourced leads', target: 10, actual: 0 },
    { window: 'Day 61–90', action: 'Close paid Phase 0s', owner: 'BD + Head', budget: 0, metric: 'Signed Phase 0 / pilots', target: 1, actual: 0 },
    { window: 'Reserve', action: 'Contingency', owner: 'Head', budget: 60000, metric: '—', target: 0, actual: 0 },
  ],
  stopScale: { scale: '≥ 40% of discoveries qualify AND ≥ 1 paid Phase 0 by day 90 AND cost per qualified opp ≤ THB 30k', stop: '< 20% qualify OR 3 clients refuse paid discovery OR data access blocked in most deals' },

  // ---------- Anchor deal: discovery & blueprint ----------
  committee: [
    { role: 'CEO', goal: 'Profitable growth', kpi: 'Incremental gross margin', influence: 'Decides', stance: 'Supportive', evidence: 'Stated in brief' },
    { role: 'CMO', goal: 'Faster activation', kpi: 'Brief-to-live days; ROI per THB', influence: 'Champion', stance: 'Supportive', evidence: 'Stated in brief' },
    { role: 'CTO', goal: 'Controlled integration & data access', kpi: 'Zero PII incidents; access approved', influence: 'Veto', stance: 'Cautious', evidence: 'Stated in brief' },
    { role: 'CFO', goal: 'Payback and cash terms', kpi: 'Payback months', influence: 'Approves budget', stance: 'Unknown', evidence: 'Assumption — to validate' },
    { role: 'Procurement', goal: 'Compliant vendor process', kpi: 'Contract terms', influence: 'Gatekeeper', stance: 'Unknown', evidence: 'Open question' },
    { role: 'Store Ops', goal: 'No extra store workload', kpi: 'Staff minutes per day', influence: 'Influencer', stance: 'Unknown', evidence: 'Assumption — to validate' },
  ],
  discoveryQs: [
    'What is today’s 60-day repeat rate and gross margin per visit — and who owns that number?',
    'Which campaign last year do you believe worked, and how did you decide?',
    'What customer data can leave POS, how often, and under which PDPA consent?',
    'What must be true for the CTO to approve access in 4 weeks?',
    'If the pilot works, what budget and decision process funds the 80-store rollout?',
  ],
  changeMind: ['Repeat rate already high (little room)', 'POS cannot export by customer or store', 'No consent basis for messaging', 'No budget owner beyond the pilot'],
  blueprint: [
    { layer: 'Insight', content: 'Known customers are a minority of sales; second visit within 60 days is the growth lever' },
    { layer: 'Value proposition', content: 'More profitable repeat visits, proven against holdout stores' },
    { layer: 'CX', content: 'Recognise the customer in store and online; one consented identity' },
    { layer: 'Channels', content: 'LINE OA + SMS journeys; store staff prompt for sign-up' },
    { layer: 'GTM', content: 'Phase 0 discovery → 10 test vs 10 holdout stores → scale contract' },
    { layer: 'KPIs', content: '60-day repeat rate, incremental gross margin, match rate, brief-to-live days' },
  ],
  streams: [
    { stream: 'Creative / Content', scope: 'Journey messages and offers in TH/EN', owner: 'Creative lead', validate: 'Brand approval' },
    { stream: 'CX / CRM / Loyalty / MarTech / CDP', scope: 'Identity match, segments, LINE OA journeys', owner: 'Solution consultant', validate: 'Technical validation' },
    { stream: 'Data / Analytics / AI', scope: 'Baseline, holdout design, next-best-offer ranking', owner: 'Data lead', validate: 'Technical validation' },
    { stream: 'Platform / Web / App / Integration', scope: 'Read-only hashed staging in client cloud', owner: 'Tech lead', validate: 'Technical sign-off + customer approval' },
  ],
  bbi: { // build / buy / integrate, scores 1-5 (higher = better)
    criteria: { speed: 0.3, cost: 0.25, control: 0.25, lockin: 0.2 },
    options: [
      { name: 'Integrate (client cloud + Growth Cloud + LINE OA)', speed: 5, cost: 4, control: 4, lockin: 4 },
      { name: 'Buy (licensed CDP)', speed: 3, cost: 2, control: 3, lockin: 2 },
      { name: 'Build (custom warehouse + matching)', speed: 1, cost: 2, control: 5, lockin: 5 },
    ],
  },

  // ---------- Pipeline (fictional, from brief) ----------
  deals: [
    ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: 'Q' + i, name: 'Qualified opp ' + i, value: 2000000, ev: { pain: true, sponsor: true, budget: true, data: i <= 2 }, ageDays: '', nextStep: i <= 3 ? 'Re-qualification call' : '', nextDate: '', status: 'Open', owner: i % 2 ? 'BD 1' : 'BD 2', source: i === 4 ? 'Partner X' : 'Direct' })),
    ...[1, 2, 3, 4].map((i) => ({ id: 'D' + i, name: 'Discovery done ' + i, value: 2000000, ev: { pain: true, sponsor: i <= 2 }, ageDays: 20, nextStep: 'Qualification', nextDate: '', status: 'Open', owner: 'Solution', source: 'Direct' })),
  ],
  rawLeads: 30, // 40 leads incl. the 10 above
  winLoss: [],

  // ---------- Reverse planner defaults ----------
  planner: { target: 12000000, months: 6, dealSize: 2000000, rates: { win: 0.25, sqlToQual: 0.6, mqlToSql: 0.25, callToMql: 0.1 }, useCredit: true, cycleDays: 120 },

  // ---------- 30/60/90 tracker ----------
  milestones: [
    { day: 30, item: 'Validate the baseline (stage evidence on all open deals)', owner: 'Head', evidenceReq: 'Pipeline OS shows age + evidence on every open deal', check: 'baseline', evidence: '', done: false },
    { day: 30, item: 'Segment opportunities (sector × ICP priority agreed)', owner: 'Head + BD', evidenceReq: 'Growth Architecture ranking signed off', check: 'segments', evidence: '', done: false },
    { day: 30, item: 'Agree target economics with leadership (guardrail, approval)', owner: 'Head + Finance', evidenceReq: 'Deal desk rules signed by CEO/CCO', check: 'manual', evidence: '', done: false },
    { day: 30, item: 'Agree qualification rules and capacity', owner: 'Head', evidenceReq: 'Qualification weights = 100%; capacity per week set', check: 'qualrules', evidence: '', done: false },
    { day: 60, item: 'Test a focused offer with live discovery', owner: 'Solution + BD', evidenceReq: '≥ 4 discoveries logged on the focus offer', check: 'manual', evidence: '', done: false },
    { day: 60, item: 'Improve CRM / forecast discipline', owner: 'Head', evidenceReq: 'CRM hygiene ≥ 80%', check: 'hygiene', evidence: '', done: false },
    { day: 60, item: 'Pilot one reusable solution-consulting asset', owner: 'Solution', evidenceReq: 'Asset used ≥ 1 time', check: 'asset1', evidence: '', done: false },
    { day: 90, item: 'Stage-evidenced commercial progress', owner: 'Head', evidenceReq: '≥ 1 deal at Commit or Won with full evidence', check: 'commit', evidence: '', done: false },
    { day: 90, item: 'Customer feedback captured', owner: 'BD', evidenceReq: '≥ 3 feedback notes', check: 'manual', evidence: '', done: false },
    { day: 90, item: 'Economic / capacity trade-offs shown', owner: 'Head + Finance', evidenceReq: 'Scenario Lab reviewed with leadership', check: 'manual', evidence: '', done: false },
    { day: 90, item: 'Team-owned asset used more than once', owner: 'Team', evidenceReq: 'Asset used ≥ 2 times by ≥ 2 people', check: 'asset2', evidence: '', done: false },
  ],
  assetUses: [{ date: '2026-12-01', user: 'Head', asset: 'Deal desk calculator', deal: 'Retail Group A', note: 'Sample run for assignment' }],
  feedback: [],

  // ---------- Evidence vault ----------
  evidence: [
    { area: 'Personally won business', before: 'Year-1 target USD 1.0M', after: 'USD 1.5M closed, 13 deals', period: 'FY2024–25 (Apr–Mar)', label: 'Sanitized — own record', source: 'Own sales records (not shared)' },
    { area: 'Forecast quality', before: 'Year-2 target USD 2.0M, coverage 3x', after: 'USD 1.7M by March; held deals closed by August; coverage raised to 4x', period: 'FY2025–26', label: 'Sanitized — own record', source: 'Own sales records (not shared)' },
    { area: 'Asset adoption', before: 'Paper / manual booth lead capture', after: 'Lead-capture app + live dashboard; team reused it at the next event on its own', period: '2026', label: 'Sanitized — own record', source: 'App in use' },
    { area: 'Faster proposals', before: '[hours per proposal]', after: '[hours with module library]', period: '[period]', label: 'To collect', source: 'Proposal builder logs' },
    { area: 'Margin protection', before: '—', after: 'Deal desk blocks sub-35% deals without approval', period: 'Proposed', label: 'Illustrative — not a result', source: 'This portal' },
  ],
  attributionRows: [
    { deal: 'Q4', value: 2000000, sourcedBy: 'Partner X', influencedBy: [], registeredDate: '2026-11-01', firstMeetingDate: '2026-11-10' },
    { deal: 'Q1', value: 2000000, sourcedBy: 'Direct', influencedBy: ['Partner X'], registeredDate: '', firstMeetingDate: '2026-10-20' },
  ],

  // ---------- Handover ----------
  handover: { deal: 'Retail Group A', fields: { 'Client goals & KPI': 'Repeat rate + incremental margin', 'Signed scope & exclusions': 'Phase 0–2; excludes 80-store rollout', 'Price & payment terms': '2.9m; 40/30/30' } },

  // ---------- Weekly scorecard ----------
  scorecard: [
    { week: 'W1', discoveries: 2, proposals: 1, qualIn: 1, qualOut: 1, pipeline: 14000000, weighted: 3500000, committed: 0, signed: 0, revenue: 0, directCost: 0, cashIn: 0, cashOut: 0 },
  ],

  // ---------- Agents settings ----------
  agentHours: { qualifier: 2, forecast: 1.5, capacity: 1, dealdesk: 2, proposal: 6, handover: 1.5, attribution: 1 },
  agentLog: [],
});
