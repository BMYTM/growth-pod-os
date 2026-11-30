// ===== Growth Pod OS — calculation engine (pure functions, no DOM) =====
// Every number shown in the portal comes from these functions. Tested in tests.js.
const Engine = (() => {
  const r2 = (x) => Math.round(x * 100) / 100;

  // ---------- Deal economics ----------
  // d = {price, cost, partnerPct, partnerTiming:'Signing'|'Pro-rata'|'Acceptance', pSign, pMile, pAcc, fundedPct, guard}
  function economics(d) {
    const errors = [];
    if (!(d.price > 0)) errors.push('Price must be above zero.');
    if (!(d.cost >= 0)) errors.push('Delivery cost cannot be negative.');
    [['partnerPct', 'Partner fee %'], ['pSign', 'Payment at signing'], ['pMile', 'Payment at milestone'], ['pAcc', 'Payment at acceptance'], ['fundedPct', 'Cost funded before acceptance'], ['guard', 'Guardrail']]
      .forEach(([k, n]) => { if (!(d[k] >= 0 && d[k] <= 1)) errors.push(n + ' must be between 0% and 100%.'); });
    const paySum = (d.pSign || 0) + (d.pMile || 0) + (d.pAcc || 0);
    if (Math.abs(paySum - 1) > 0.0001) errors.push('Client payments must add up to 100% (now ' + Math.round(paySum * 100) + '%).');
    if (!['Signing', 'Pro-rata', 'Acceptance'].includes(d.partnerTiming)) errors.push('Partner timing must be Signing, Pro-rata or Acceptance.');
    const partnerFee = d.price * d.partnerPct;
    const contribution = d.price - d.cost - partnerFee;
    const contributionPct = d.price > 0 ? contribution / d.price : 0;
    const cashInPreAcc = d.price * (d.pSign + d.pMile);
    const partnerPreAcc = d.partnerTiming === 'Signing' ? partnerFee : d.partnerTiming === 'Pro-rata' ? partnerFee * (d.pSign + d.pMile) : 0;
    const costPreAcc = d.cost * d.fundedPct;
    const netPreAcc = cashInPreAcc - partnerPreAcc - costPreAcc;
    const denom = 1 - d.partnerPct - d.guard;
    const minPrice = denom > 0 ? d.cost / denom : Infinity;
    const maxCost = d.price * denom;
    return {
      valid: errors.length === 0, errors, partnerFee, contribution, contributionPct,
      passGuard: errors.length === 0 && contributionPct >= d.guard - 1e-9,
      cashAtSigning: d.price * d.pSign, cashInPreAcc, partnerPreAcc, costPreAcc, netPreAcc,
      finalCash: contribution, minPrice, maxCost,
      exposureShare: contribution > 0 ? Math.max(0, -netPreAcc) / contribution : null,
    };
  }

  // Week-by-week cash story. Signing week 0, milestone week mileWeek, acceptance week accWeek.
  function cashTimeline(d, mileWeek = 4, accWeek = 12) {
    const e = economics(d);
    const weeks = []; let bal = 0; let low = 0; let lowWeek = 0;
    const costPerWeekPre = e.costPreAcc / accWeek;
    const costPost = d.cost - e.costPreAcc;
    for (let w = 0; w <= accWeek + 1; w++) {
      let inn = 0, out = 0; const notes = [];
      if (w === 0) {
        inn += d.price * d.pSign; notes.push('Client pays ' + Math.round(d.pSign * 100) + '% at signing');
        if (d.partnerTiming === 'Signing') { out += e.partnerFee; notes.push('Partner fee paid in full'); }
        if (d.partnerTiming === 'Pro-rata') { out += e.partnerFee * d.pSign; notes.push('Partner paid its share'); }
      }
      if (w >= 1 && w <= accWeek) out += costPerWeekPre;
      if (w === mileWeek && d.pMile > 0) {
        inn += d.price * d.pMile; notes.push('Milestone payment ' + Math.round(d.pMile * 100) + '%');
        if (d.partnerTiming === 'Pro-rata') out += e.partnerFee * d.pMile;
      }
      if (w === accWeek) {
        inn += d.price * d.pAcc; notes.push('Client accepts and pays ' + Math.round(d.pAcc * 100) + '%');
        if (d.partnerTiming === 'Acceptance') out += e.partnerFee;
        if (d.partnerTiming === 'Pro-rata') out += e.partnerFee * d.pAcc;
      }
      if (w === accWeek + 1) { out += costPost; notes.push('Remaining delivery cost'); }
      // outflows land before the week's inflow, so the low point is caught just before acceptance cash arrives
      if (w === accWeek) { bal -= out; if (bal < low) { low = bal; lowWeek = w; } bal += inn; }
      else { bal += inn - out; }
      if (bal < low) { low = bal; lowWeek = w; }
      if (bal < low) { low = bal; lowWeek = w; }
      weeks.push({ week: w, inn, out, balance: bal, notes });
    }
    return { weeks, lowPoint: low, lowWeek, end: bal };
  }

  // ---------- Funnel reconciliation (brief) ----------
  // f = {target, dealSize, winRate, leads, discoveries, qualified, committedDeals}
  function reconcile(f) {
    const wins = f.dealSize > 0 ? Math.ceil(f.target / f.dealSize - 1e-9) : 0;
    const qualNeeded = f.winRate > 0 ? Math.ceil(wins / f.winRate - 1e-9) : 0;
    const discToQual = f.discoveries > 0 ? f.qualified / f.discoveries : 0;
    const leadToDisc = f.leads > 0 ? f.discoveries / f.leads : 0;
    const gapQual = Math.max(0, qualNeeded - f.qualified);
    const discNeeded = discToQual > 0 ? Math.ceil(gapQual / discToQual - 1e-9) : 0;
    const leadsNeeded = leadToDisc > 0 ? Math.ceil(discNeeded / leadToDisc - 1e-9) : 0;
    return {
      wins, qualNeeded, qualValueNeeded: qualNeeded * f.dealSize,
      unweighted: f.qualified * f.dealSize, weighted: f.qualified * f.dealSize * f.winRate,
      committed: (f.committedDeals || 0) * f.dealSize, gapQual, discToQual, leadToDisc,
      discNeeded, leadsNeeded, pendingDisc: f.discoveries - f.qualified,
    };
  }

  // Capacity / timing test for one cycle length
  // c = {weeks, cycleDays, discPerWeek, propPerWeek, existingQualified, pendingDisc, discToQual, winRate, dealSize}
  function capacity(c) {
    const cutoff = Math.max(0, c.weeks - Math.ceil(c.cycleDays / 7 - 1e-9));
    const newQual = Math.floor((c.pendingDisc + c.discPerWeek * cutoff) * c.discToQual + 1e-9);
    const available = c.existingQualified + newQual;
    const slots = cutoff * c.propPerWeek;
    const proposable = Math.min(available, slots);
    const wins = proposable * c.winRate;
    return {
      cutoff, newQual, available, slots, proposable, binding: slots < available ? 'Proposal capacity' : 'Pipeline volume',
      wins, bookings: wins * c.dealSize,
    };
  }

  // ---------- Reverse planner ----------
  // p = {target, months, dealSize, rates:{win, sqlToQual, mqlToSql, callToMql}, credit:{qualified, sql, mql}, cycleDays, discPerWeek, propPerWeek}
  function reversePlan(p) {
    const errors = [];
    ['win', 'sqlToQual', 'mqlToSql', 'callToMql'].forEach((k) => { if (!(p.rates[k] > 0 && p.rates[k] <= 1)) errors.push('Conversion "' + k + '" must be between 1% and 100%.'); });
    if (!(p.target > 0)) errors.push('Target must be above zero.');
    if (!(p.dealSize > 0)) errors.push('Deal size must be above zero.');
    if (!(p.months > 0)) errors.push('Timeframe must be at least 1 month.');
    if (errors.length) return { valid: false, errors };
    const weeks = Math.round(p.months * 52 / 12);
    const deals = Math.ceil(p.target / p.dealSize - 1e-9);
    const qualified = Math.ceil(deals / p.rates.win - 1e-9);
    const cr = p.credit || { qualified: 0, sql: 0, mql: 0 };
    const newQualified = Math.max(0, qualified - cr.qualified);
    const sql = Math.ceil(newQualified / p.rates.sqlToQual - 1e-9);
    const newSql = Math.max(0, sql - cr.sql);
    const mql = Math.ceil(newSql / p.rates.mqlToSql - 1e-9);
    const newMql = Math.max(0, mql - cr.mql);
    const calls = Math.ceil(newMql / p.rates.callToMql - 1e-9);
    const cycleWeeks = Math.ceil((p.cycleDays || 0) / 7 - 1e-9);
    const sellingWeeks = Math.max(0, weeks - cycleWeeks); // weeks in which new deals can still be qualified and close
    const per = (n) => (sellingWeeks > 0 ? n / sellingWeeks : Infinity);
    const warnings = [];
    if (sellingWeeks === 0) warnings.push('Timeframe is shorter than the sales cycle: nothing newly qualified can close in time.');
    const sqlPerWeek = per(newSql), qualPerWeek = per(newQualified);
    if (p.discPerWeek && sqlPerWeek > p.discPerWeek) warnings.push('Needs ' + sqlPerWeek.toFixed(1) + ' discoveries a week; capacity is ' + p.discPerWeek + '.');
    if (p.propPerWeek && (newQualified + cr.qualified) / Math.max(1, sellingWeeks) > p.propPerWeek) warnings.push('Needs ' + ((newQualified + cr.qualified) / Math.max(1, sellingWeeks)).toFixed(1) + ' proposals a week; capacity is ' + p.propPerWeek + '.');
    return {
      valid: true, errors: [], weeks, cycleWeeks, sellingWeeks, deals, qualified, newQualified, sql, newSql, mql, newMql, calls,
      perWeek: { calls: per(calls), mql: per(newMql), sql: sqlPerWeek, qualified: qualPerWeek },
      pipelineValue: qualified * p.dealSize, warnings, feasible: warnings.length === 0,
    };
  }

  // ---------- Pipeline / stage evidence ----------
  const STAGES = [
    { key: 'pain', label: 'Pain tied to a P&L number', stage: 'Discovery' },
    { key: 'sponsor', label: 'C-level sponsor named', stage: 'Discovery' },
    { key: 'budget', label: 'Budget range confirmed', stage: 'Qualified' },
    { key: 'data', label: 'Data access path agreed', stage: 'Qualified' },
    { key: 'proposal', label: 'Proposal reviewed with sponsor', stage: 'Proposal' },
    { key: 'verbal', label: 'Verbal yes + procurement started', stage: 'Commit' },
    { key: 'signed', label: 'Contract signed', stage: 'Won' },
  ];
  function dealStage(ev) {
    let s = 'Lead';
    for (const st of STAGES) { if (ev[st.key]) s = st.stage; else break; }
    return s;
  }
  function forecastCategory(ev) {
    const s = dealStage(ev);
    if (s === 'Won') return 'Won';
    if (s === 'Commit') return 'Commit';
    if (s === 'Proposal' || s === 'Qualified') return 'Pipeline';
    return 'Not forecast';
  }
  // deals: [{id, value, ev:{}, ageDays|null, nextStep, nextDate, status:'Open'|'Lost'|'Disqualified'}]
  function forecast(deals, winRate, commitProb = 0.9) {
    const open = deals.filter((d) => d.status === 'Open');
    const sum = (arr) => arr.reduce((a, d) => a + d.value, 0);
    const pipe = open.filter((d) => ['Pipeline', 'Commit'].includes(forecastCategory(d.ev)));
    const commit = open.filter((d) => forecastCategory(d.ev) === 'Commit');
    const won = deals.filter((d) => forecastCategory(d.ev) === 'Won');
    const hygieneChecks = open.map((d) => (d.nextStep ? 1 : 0) + (d.nextDate ? 1 : 0) + (d.ageDays !== null && d.ageDays !== undefined && d.ageDays !== '' ? 1 : 0));
    const hygiene = open.length ? hygieneChecks.reduce((a, b) => a + b, 0) / (open.length * 3) : 1;
    const flags = [];
    open.forEach((d) => {
      if (d.ageDays === null || d.ageDays === undefined || d.ageDays === '') flags.push({ id: d.id, msg: 'Stage age unknown — re-qualify before counting it.' });
      else if (d.ageDays > 150) flags.push({ id: d.id, msg: 'Older than the 150-day cycle — disqualify or re-open with new evidence.' });
      if (!d.nextStep || !d.nextDate) flags.push({ id: d.id, msg: 'No next step with a date — CRM hygiene gap.' });
    });
    return {
      unweighted: sum(pipe), weighted: (sum(pipe) - sum(commit)) * winRate + sum(commit) * commitProb, committed: sum(commit), won: sum(won),
      count: { pipeline: pipe.length, commit: commit.length, won: won.length, open: open.length }, hygiene, flags,
    };
  }

  // ---------- Handover & attribution ----------
  const HANDOVER_FIELDS = ['Client goals & KPI', 'Signed scope & exclusions', 'Price & payment terms', 'Partner terms', 'Data access status', 'Key contacts', 'Open risks'];
  function handoverScore(h) { const n = HANDOVER_FIELDS.filter((f) => h && h[f]).length; return { n, total: HANDOVER_FIELDS.length, pct: n / HANDOVER_FIELDS.length, complete: n === HANDOVER_FIELDS.length }; }

  // rows: [{deal, value, sourcedBy, influencedBy:[], registeredDate, firstMeetingDate}]
  function attribution(rows) {
    const issues = []; const sourced = {}; let totalBookings = 0;
    rows.forEach((r) => {
      totalBookings += r.value;
      const s = (r.sourcedBy || '').split(',').map((x) => x.trim()).filter(Boolean);
      if (s.length !== 1) issues.push(r.deal + ': needs exactly one "sourced by" (has ' + s.length + ').');
      if (s.length >= 1) sourced[s[0]] = (sourced[s[0]] || 0) + r.value;
      if (s[0] && s[0] !== 'Direct' && r.registeredDate && r.firstMeetingDate && r.registeredDate > r.firstMeetingDate) issues.push(r.deal + ': partner registered after the first meeting — registration invalid.');
      if ((r.influencedBy || []).includes(s[0])) issues.push(r.deal + ': ' + s[0] + ' cannot be both sourcer and influencer.');
    });
    const sourcedTotal = Object.values(sourced).reduce((a, b) => a + b, 0);
    return { issues, sourced, totalBookings, sourcedTotal, noDoubleCount: Math.abs(sourcedTotal - totalBookings) < 1 && issues.length === 0 };
  }

  // ---------- Qualification ----------
  // items: [{weight, score(0-3)}]; nogo: [bool]
  function qualify(items, nogo, goAt = 0.7, condAt = 0.5) {
    const wsum = items.reduce((a, i) => a + i.weight, 0);
    const score = items.reduce((a, i) => a + i.weight * i.score / 3, 0);
    let result;
    if (Math.abs(wsum - 1) > 0.0001) result = 'FIX WEIGHTS';
    else if (nogo.some(Boolean)) result = 'NO-GO';
    else if (score >= goAt) result = 'GO';
    else if (score >= condAt) result = 'CONDITIONAL';
    else result = 'NO-GO (low score)';
    return { score, wsum, result };
  }

  // ---------- Sector prioritisation ----------
  // scores 1-5 per criterion, weights sum 1
  function priority(scores, weights) { return Object.keys(weights).reduce((a, k) => a + (scores[k] || 0) * weights[k], 0); }

  return { r2, economics, cashTimeline, reconcile, capacity, reversePlan, STAGES, dealStage, forecastCategory, forecast, HANDOVER_FIELDS, handoverScore, attribution, qualify, priority };
})();
if (typeof module !== 'undefined') module.exports = Engine;
