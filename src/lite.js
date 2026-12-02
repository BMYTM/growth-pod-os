// ===== Deal Desk (lite) — the submission version of Growth Pod OS =====
const LKEY = 'deal-desk-lite-v3';
let L; try { L = Object.assign(LITE_SEED(), JSON.parse(localStorage.getItem(LKEY)) || {}); } catch (e) { L = LITE_SEED(); }
const lsave = () => { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) { /* storage blocked */ } };
let AIKEY = ''; // held in memory only, never saved

// ---------- helpers ----------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const thb = (x) => { if (!Number.isFinite(x)) return 'n/a'; const n = x < 0, a = Math.abs(x); const s = a >= 1e6 ? (a / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'm' : a >= 1000 ? Math.round(a / 1000) + 'k' : String(Math.round(a)); return (n ? '−' : '') + 'THB ' + s; };
const pct = (x, d = 1) => (x * 100).toFixed(d).replace(/\.0$/, '') + '%';
const n1 = (x) => (Number.isFinite(x) ? String(Math.round(x * 10) / 10) : '∞');
const getP = (p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), L);
const setP = (p, v) => { const ks = p.split('.'); const last = ks.pop(); ks.reduce((o, k) => o[k], L)[last] = v; };
const inp = (path, type = 'num', attrs = '') => {
  const v = getP(path);
  if (type === 'bool') return `<input type="checkbox" data-k="${path}" data-t="bool" ${v ? 'checked' : ''} ${attrs}>`;
  if (type === 'pct') return `<span class="pctwrap"><input type="number" step="0.1" data-k="${path}" data-t="pct" value="${Math.round(v * 1000) / 10}" ${attrs}>%</span>`;
  if (type === 'num') return `<input type="number" data-k="${path}" data-t="num" value="${v}" ${attrs}>`;
  if (type.startsWith('sel:')) { const opts = type.slice(4).split('|').map((o) => { const [val, lab] = o.split('='); return [val, lab || val]; }); return `<select data-k="${path}" data-t="${attrs.includes('data-num') ? 'num' : 'text'}">${opts.map(([val, lab]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select>`; }
  if (type === 'area') return `<textarea data-k="${path}" data-t="text" rows="3" ${attrs}>${esc(v)}</textarea>`;
  return `<input type="text" data-k="${path}" data-t="text" value="${esc(v)}" ${attrs}>`;
};
const card = (t, b, cls = '') => `<section class="card ${cls}">${t ? `<h3>${t}</h3>` : ''}${b}</section>`;
const plain = (h) => `<div class="plain"><b>In plain words:</b> ${h}</div>`;
const badge = (ok, y = 'PASS', n = 'FAIL') => `<span class="badge ${ok ? 'ok' : 'bad'}">${ok ? y : n}</span>`;
const kpi = (l, v, s = '', c = '') => `<div class="kpi ${c}"><div class="kv">${v}</div><div class="kl">${l}</div>${s ? `<div class="ks">${s}</div>` : ''}</div>`;
const table = (h, rows, cls = '') => `<div class="tw"><table class="${cls}"><thead><tr>${h.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const recipe = (id) => RECIPES.find((r) => r.id === id) || RECIPES[0];
const recipeOpts = () => 'sel:' + RECIPES.map((r) => r.id + '=' + r.name).join('|');
const accountOpts = () => 'sel:' + L.accounts.map((a) => a.name).join('|');
const B = () => L.brief;
const recon = () => Engine.reconcile(B());
const capFor = (cycleDays, prop) => { const r = recon(); return Engine.capacity({ weeks: 26, cycleDays, discPerWeek: B().discPerWeek, propPerWeek: prop ?? B().propPerWeek, existingQualified: B().qualified, pendingDisc: r.pendingDisc, discToQual: r.discToQual, winRate: B().winRate, dealSize: B().dealSize }); };
const plan = () => Engine.reversePlan({ ...L.plan, credit: L.plan.useCredit ? { qualified: B().qualified, sql: recon().pendingDisc, mql: 30 } : { qualified: 0, sql: 0, mql: 0 }, discPerWeek: B().discPerWeek, propPerWeek: B().propPerWeek });

function ask(msg, def, withInput = true) {
  return new Promise((res) => {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="mbox"><p>${esc(msg)}</p>${withInput ? `<input type="text" value="${esc(def || '')}">` : ''}<div class="row"><button class="run" data-ok>OK</button><button data-cancel>Cancel</button></div></div>`;
    document.body.appendChild(m); const f = m.querySelector('input'); if (f) f.focus();
    const done = (v) => { m.remove(); res(v); };
    m.querySelector('[data-ok]').onclick = (e) => { e.stopPropagation(); done(f ? f.value.trim() || null : true); };
    m.querySelector('[data-cancel]').onclick = (e) => { e.stopPropagation(); done(null); };
  });
}

// ---------- capacity maths for the agent pod ----------
function podCapacity() {
  const h = L.hours; const rows = Object.entries(h).map(([k, t]) => ({ k, ...t, saved: t.base * t.cut }));
  const saved = rows.reduce((a, r) => a + r.saved, 0);
  const propHoursBefore = h.proposal.base / B().propPerWeek; // hours per proposal today
  const propHoursAfter = propHoursBefore * (1 - h.proposal.cut);
  const propsAfter = propHoursAfter > 0 ? Math.floor(h.proposal.base / propHoursAfter + 1e-9) : B().propPerWeek;
  return { rows, saved, fte: saved / 40, propsAfter, before: capFor(120).bookings, after: capFor(120, propsAfter).bookings };
}

// ================= AGENTS (template engine; optional Live AI) =================
const PITCH = {
  r1: { en: 'a 12-week pilot that links store and online customers in one region, runs two journeys on LINE, and measures repeat-visit lift against holdout stores', th: 'โครงการนำร่อง 12 สัปดาห์ เชื่อมข้อมูลลูกค้าหน้าร้านและออนไลน์ในหนึ่งภูมิภาค ทำแคมเปญผ่าน LINE สองชุด และวัดผลการกลับมาซื้อซ้ำเทียบกับสาขาควบคุม', short: 'การวัดผลการกลับมาซื้อซ้ำ' },
  r2: { en: 'a staff programme that turns member sign-ups and upsells into a simple game, run through the people app your teams already use', th: 'โปรแกรมพนักงานที่เปลี่ยนการชวนสมัครสมาชิกและการขายเพิ่มให้เป็นเกมง่าย ๆ ผ่านแอปพนักงาน', short: 'โปรแกรมกระตุ้นยอดขายโดยพนักงานหน้าร้าน' },
  r3: { en: 'a trade-partner growth loop that links field orders, shelf checks and retail media to traceable sell-out', th: 'โครงการเชื่อมคำสั่งซื้อจากทีมขายภาคสนาม การตรวจชั้นวาง และสื่อในร้านค้า เข้ากับยอดขายจริงที่ตรวจสอบได้', short: 'การวัดผลยอดขายผ่านคู่ค้า' },
  r4: { en: 'a service-to-sale programme where AI handles routine calls and chats and turns the right ones into offers, within your compliance rules', th: 'โครงการที่ให้ AI ดูแลสายและแชตบริการทั่วไป และเปลี่ยนจังหวะที่เหมาะสมให้เป็นการเสนอขาย ภายใต้กฎการกำกับของบริษัท', short: 'การเปลี่ยนงานบริการเป็นยอดขาย' },
  r5: { en: 'an event-to-pipeline engine: QR lead capture at the booth and same-day follow-up', th: 'ระบบเปลี่ยนรายชื่อจากงานอีเวนต์ให้เป็นโอกาสขาย เก็บข้อมูลด้วย QR และติดตามผลภายในวันเดียวกัน', short: 'การติดตามลูกค้าจากงานอีเวนต์' },
  r6: { en: 'a frontline hiring engine that screens store applicants with AI and fills roles faster', th: 'ระบบสรรหาพนักงานหน้าร้านที่ใช้ AI คัดกรองผู้สมัครและบรรจุตำแหน่งได้เร็วขึ้น', short: 'การสรรหาพนักงานหน้าร้าน' },
  r7: { en: 'an enterprise sales pack: AI employees that research accounts, write outreach, prepare discovery, draft proposals and check deal economics', th: 'ชุดพนักงาน AI สำหรับการขายองค์กร ช่วยค้นข้อมูลลูกค้า เขียนข้อความติดต่อ เตรียมการประชุม ร่างข้อเสนอ และตรวจความคุ้มค่าของดีล', short: 'ชุดพนักงาน AI สำหรับการขายองค์กร' },
  r8: { en: 'a programme growth kit: a participant funnel and an outcome dashboard your board can trust', th: 'ชุดเครื่องมือวัดผลโครงการ ติดตามผู้เข้าร่วมตั้งแต่ต้นจนจบ พร้อมแดชบอร์ดผลลัพธ์', short: 'การวัดผลโครงการ' },
};
const OPEN = {
  en: { CEO: 'Most groups your size can see sales by store, but not which customers came back because of which campaign — so growth spend is hard to defend.', CMO: 'Your team can launch campaigns fast, but proving which ones bring customers back, store by store, is hard while online and store data sit apart.', CTO: 'Growth teams want customer data; IT needs control. We design pilots where data never leaves your cloud and access is read-only.', COO: 'Store teams are your biggest growth lever, but their effort on sign-ups and upsell is hard to see and reward.', 'Head of Sales': 'Leads that wait more than a day for a reply rarely convert, and your team can’t answer at night or on weekends.', HR: 'Store vacancies cost sales every day they stay open, and screening by hand is slow.' },
  th: { CEO: 'เครือข่ายขนาดเดียวกับบริษัทของคุณส่วนใหญ่เห็นยอดขายรายสาขา แต่ยังไม่เห็นว่าลูกค้าคนไหนกลับมาซื้อซ้ำเพราะแคมเปญไหน ทำให้ตัดสินใจลงทุนเพื่อการเติบโตได้ยากครับ', CMO: 'ทีมการตลาดออกแคมเปญได้เร็ว แต่การพิสูจน์ว่าแคมเปญไหนทำให้ลูกค้ากลับมาซื้อซ้ำในแต่ละสาขายังทำได้ยาก เมื่อข้อมูลออนไลน์และหน้าร้านยังแยกกันอยู่ครับ', CTO: 'ทีมธุรกิจต้องการใช้ข้อมูลลูกค้า ขณะที่ฝ่าย IT ต้องควบคุมความปลอดภัย เราจึงออกแบบโครงการที่ข้อมูลไม่ออกนอกระบบคลาวด์ของบริษัท และเข้าถึงแบบอ่านอย่างเดียวครับ', COO: 'ทีมหน้าร้านคือแรงขับเคลื่อนการเติบโตที่สำคัญที่สุด แต่ความพยายามในการชวนสมัครสมาชิกและการขายเพิ่มยังมองเห็นและให้รางวัลได้ยากครับ', 'Head of Sales': 'ลูกค้าที่รอคำตอบเกินหนึ่งวันมักไม่ซื้อ และทีมขายตอบนอกเวลาทำการไม่ได้ครับ', HR: 'ตำแหน่งหน้าร้านที่ว่างอยู่ทำให้เสียยอดขายทุกวัน และการคัดกรองผู้สมัครด้วยมือก็ใช้เวลานานครับ' },
};
const QBANK = {
  CEO: ['Which growth number do you personally track each month?', 'If this works, who funds the rollout, and when?'],
  CMO: ['Which campaign last year do you believe worked, and how did you decide?', 'How long does it take today from campaign idea to live?'],
  CTO: ['What customer data can leave POS, how often, and under which consent?', 'What must be true for you to approve data access within 4 weeks?'],
  CFO: ['What payback period would make this an easy yes?', 'Which budget line would fund a pilot?'],
};
function personaFor(r) { return { r1: 'CMO', r2: 'COO', r3: 'CMO', r4: 'Head of Sales', r5: 'CMO', r6: 'HR', r7: 'CEO', r8: 'CEO' }[r.id] || 'CEO'; }

const AGENTS = {
  prospecting: {
    name: 'Scout · Account intelligence', hand: 'Extra hand for the 2 BD consultants (research)', hands: 'Feeds Sense’s market view; passes tier-A accounts to Kla', jd: 'Growth architecture: priority sectors, ICPs, account plans',
    form: () => `<p class="note">Sample accounts are fictional. Edit outlets, LINE OA, loyalty and trigger, then run.</p>` + table(['Account', 'Sector', 'Outlets', 'LINE OA', 'Loyalty', 'Recent trigger'], L.accounts.map((a, i) => [inp(`accounts.${i}.name`, 'text', 'class="md"'), inp(`accounts.${i}.sector`, 'sel:' + Object.entries(SECTOR_NAMES).map(([k, v]) => k + '=' + v).join('|')), inp(`accounts.${i}.outlets`, 'num', 'class="sm"'), inp(`accounts.${i}.line`, 'bool'), inp(`accounts.${i}.loyalty`, 'bool'), inp(`accounts.${i}.trigger`, 'text')]), 'dense'),
    run() {
      const scored = L.accounts.map((a) => {
        let s = 0; const why = [];
        if (a.sector === 'retail' || a.sector === 'fashion') { if (a.outlets >= 50 && a.outlets <= 300) { s += 3; why.push(a.outlets + ' outlets — in ICP range'); } else if (a.outlets >= 30 && a.outlets < 50) { s += 1.5; why.push(a.outlets + ' outlets — edge of ICP'); } else if (a.outlets > 300) { s += 0.5; why.push(a.outlets + ' outlets — large chain, likely builds in-house'); } else why.push('too few outlets'); }
        if (a.line) { s += 2; why.push('LINE OA in place'); }
        if (a.loyalty) { s += 1; why.push('loyalty data exists'); }
        if (a.trigger) { s += 2; why.push('trigger: ' + a.trigger); }
        if (a.sector === 'retail') s += 1;
        const rid = a.sector === 'retail' || a.sector === 'fashion' ? (a.loyalty && a.outlets > 100 ? 'r2' : 'r1') : a.sector === 'bfsi' ? 'r4' : a.sector === 'property' ? 'r5' : a.sector === 'fmcg' ? 'r3' : a.sector === 'gov' ? 'r8' : 'r7';
        return { a, s, why, r: recipe(rid), tier: s >= 6 ? 'A' : s >= 4 ? 'B' : 'C' };
      }).sort((x, y) => y.s - x.s);
      const html = table(['Tier', 'Account', 'Score', 'Why', 'Lead offer', 'First contact'], scored.map((x) => [`<span class="tag ${x.tier === 'A' ? 'ok' : x.tier === 'B' ? '' : 'hyp'}">${x.tier}</span>`, esc(x.a.name), x.s.toFixed(1), esc(x.why.join('; ')), esc(x.r.name), personaFor(x.r)])) + `<p class="note">Rules: 50–300 outlets +3 (30–49: +1.5; over 300: +0.5) · LINE OA +2 · trigger +2 · loyalty +1 · retail focus +1. Tier A ≥ 6.</p>`;
      const text = scored.map((x) => `${x.tier} | ${x.a.name} | ${x.s.toFixed(1)} | ${x.why.join('; ')} | ${x.r.name} | ${personaFor(x.r)}`).join('\n');
      return { html, text, summary: scored.filter((x) => x.tier === 'A').length + ' tier-A accounts' };
    },
  },
  outreach: {
    name: 'Kla · Outbound SDR', hand: 'Extra hand for BD: first-touch sequence to the buying committee', hands: 'Replies go to Win (inbound chat) or a human BD; meetings to Jai', jd: 'Executive discovery starts with a credible first message to the buying committee',
    form: () => `<div class="form"><label>Account ${inp('out.account', accountOpts())}</label><label>Offer ${inp('out.recipe', recipeOpts())}</label><label>Persona ${inp('out.persona', 'sel:CEO|CMO|CTO|COO|Head of Sales|HR')}</label><label>Language ${inp('out.lang', 'sel:EN=English|TH=Thai')}</label></div>`,
    run() {
      const o = L.out; const r = recipe(o.recipe); const p = PITCH[r.id]; const th = o.lang === 'TH';
      const open = (th ? OPEN.th : OPEN.en)[o.persona] || OPEN.en.CEO;
      const steps = th ? [
        ['Day 1 · Email', `เรื่อง: ${o.account} — ${p.short}`, `เรียน คุณ[ชื่อ]\n\n${open}\n\nเราขอเสนอ${p.th} เพื่อให้ผลลัพธ์พิสูจน์ได้จริง ไม่ใช่แค่คาดการณ์\n\nสะดวกคุยสัก 30 นาทีภายในสองสัปดาห์นี้ไหมครับ\n\nขอบคุณครับ\n[ชื่อของคุณ]`],
        ['Day 4 · LINE', '', `สวัสดีครับคุณ[ชื่อ] ผมส่งอีเมลเรื่อง${p.short}สำหรับ ${o.account} ไปเมื่อต้นสัปดาห์ ถ้าสนใจ ผมมีตัวอย่างหนึ่งหน้าให้ดูครับ`],
        ['Day 9 · Email', `เรื่อง: ตัวอย่างหนึ่งหน้า — ${p.short}`, `เรียน คุณ[ชื่อ]\n\nแนบตัวอย่างวิธีวัดผลแบบหนึ่งหน้ามาให้ดูครับ ใช้เวลาอ่านไม่ถึง 2 นาที หากเหมาะกับ ${o.account} ยินดีนัดคุยตามเวลาที่สะดวกครับ\n\nขอบคุณครับ\n[ชื่อของคุณ]`],
      ] : [
        ['Day 1 · Email', `Subject: ${o.account} — proving what brings customers back`, `Dear [Name],\n\n${open}\n\nWe run ${p.en}, so the result is proven, not claimed.\n\nWorth a 30-minute conversation in the next two weeks?\n\nBest regards,\n[Your name]`],
        ['Day 4 · LINE', '', `Hi [Name], I emailed on Monday about ${p.en.split(' that ')[0].split(':')[0]} for ${o.account}. Happy to share a one-page example if useful.`],
        ['Day 9 · Email', `Subject: One-page example for ${o.account}`, `Dear [Name],\n\nAttached is a one-page example of how we measure results — a 2-minute read. If it fits ${o.account}, I'd be glad to find 30 minutes.\n\nBest regards,\n[Your name]`],
      ];
      const html = steps.map(([when, subj, body]) => `<div class="doc"><b>${when}</b>${subj ? `<p class="subj">${esc(subj)}</p>` : ''}<pre>${esc(body)}</pre></div>`).join('') + `<p class="note">Placeholders in [brackets] are filled by the sender. No claims, numbers or client names are invented.</p>`;
      return { html, text: steps.map((s) => s.join('\n')).join('\n\n'), summary: '3-step ' + (th ? 'Thai' : 'English') + ' sequence for ' + o.persona + ' at ' + o.account };
    },
  },
  discovery: {
    name: 'Jai · Discovery copilot', hand: 'Extra hand for BD + Solution: meeting prep in 1 click', hands: 'Logs evidence to Mini-CRM / HubSpot; context stored in Panya', jd: 'Personally lead critical discovery; map buying committees; diagnose business drivers',
    form: () => `<div class="form"><label>Account ${inp('disc.account', accountOpts())}</label><label>Offer ${inp('disc.recipe', recipeOpts())}</label></div><div class="row">${['CEO', 'CMO', 'CTO', 'CFO'].map((w) => `<label class="chk">${inp('disc.who.' + w, 'bool')} ${w}</label>`).join('')}</div>`,
    run() {
      const d = L.disc; const r = recipe(d.recipe); const who = Object.keys(d.who).filter((k) => d.who[k]);
      const qs = who.map((w) => [w, QBANK[w]]);
      const html = `<div class="doc"><h4>Meeting brief — ${esc(d.account)} · ${esc(r.name)}</h4>
        <p><b>Objective:</b> confirm the problem has a number and an owner, and agree a paid Phase 0.</p>
        <p><b>Hypothesis to test:</b> ${esc(r.problem)}.</p>
        <p><b>Questions by attendee:</b></p><ul>${qs.map(([w, q]) => `<li><b>${w}:</b> ${q.map(esc).join(' · ')}</li>`).join('')}</ul>
        <p><b>No-go checks:</b> wants guaranteed uplift · no data access before go-live · fixed date before discovery · price below 35% with no approval path.</p>
        <p><b>Evidence to bring back:</b> baseline number + owner · data access path · budget range · decision date.</p>
        <p><b>The ask:</b> paid Phase 0 (4 weeks) signed within 2 weeks.</p></div>`;
      const text = `Meeting brief ${d.account} / ${r.name}\nObjective: number + owner, agree paid Phase 0.\nHypothesis: ${r.problem}\n` + qs.map(([w, q]) => w + ': ' + q.join(' | ')).join('\n') + '\nNo-go: guaranteed uplift; no data access; fixed date before discovery; price below 35%.\nAsk: paid Phase 0 within 2 weeks.';
      return { html, text, summary: 'Brief for ' + who.length + ' attendees' };
    },
  },
  proposal: {
    name: 'Plan · Proposal & SOW architect', hand: 'Extra hand for the Solution consultant: halves proposal time', hands: 'Builds from the module library in Panya; sends to Kom for checks', jd: 'Own solutioning; proposal tools; validate pricing, cost, margin, payment terms',
    form: () => `<div class="form"><label>Account ${inp('prop.account', accountOpts())}</label><label>Offer ${inp('prop.recipe', recipeOpts())}</label><label>Pain (from discovery) ${inp('prop.pain', 'text')}</label><label>Budget range ${inp('prop.budget', 'text')}</label><label>Timeline ${inp('prop.timeline', 'text')}</label><label>Deal structure ${inp('prop.structure', 'sel:' + L.structures.map((s, i) => i + '=' + s.name).join('|'), 'data-num')}</label></div><div class="row"><label class="chk">${inp('prop.baseline', 'bool')} Baseline number confirmed</label><label class="chk">${inp('prop.data', 'bool')} Data access agreed</label></div>`,
    run() {
      const p = L.prop; const r = recipe(p.recipe); const s = L.structures[+p.structure] || L.structures[1]; const e = Engine.economics(s);
      const gaps = []; if (!p.baseline) gaps.push('Baseline not confirmed → Phase 0 must establish it; no uplift promised.'); if (!p.data) gaps.push('Data access not agreed → do not fix a go-live date yet.');
      const ok = e.valid && e.passGuard && e.netPreAcc >= 0 && gaps.length === 0;
      const html = `<div class="doc"><h4>Proposal draft — ${esc(p.account)} · ${esc(r.name)}</h4><ol>
        <li><b>Your challenge:</b> ${esc(p.pain)}.</li><li><b>Approach:</b> ${esc(PITCH[r.id].en)}.</li>
        <li><b>Phases:</b> 0 Discovery & baseline (wk 1–4) · 1 Activate (wk 5–10) · 2 Readout & scale decision (wk 11–12).</li>
        <li><b>Built from:</b> ${r.reuse.map(esc).join(', ')} — new work only: ${esc(r.build)}.</li>
        <li><b>Investment:</b> ${thb(s.price)}; payments ${[s.pSign, s.pMile, s.pAcc].map((v) => Math.round(v * 100)).join(' / ')} (signing / milestone / acceptance). Timeline ${esc(p.timeline)}.</li>
        <li><b>Not included:</b> full rollout, media spend, guaranteed uplift.</li></ol>
        <p><b>Deal desk:</b> contribution ${pct(e.contributionPct)} ${badge(e.passGuard)} · cash before acceptance ${thb(e.netPreAcc)} ${badge(e.netPreAcc >= 0, 'OK', 'NEGATIVE')}</p>
        ${gaps.length ? `<ul class="flags">${gaps.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
        <div class="verdict ${ok ? 'ok' : 'warn'}">${ok ? 'Ready for Wednesday proposal review' : 'Not ready to send — fix the flags first'}</div></div>`;
      const text = `Proposal ${p.account} / ${r.name}\nChallenge: ${p.pain}\nApproach: ${PITCH[r.id].en}\nInvestment ${thb(s.price)}, contribution ${pct(e.contributionPct)}, cash pre-acceptance ${thb(e.netPreAcc)}\nGaps: ${gaps.join(' ') || 'none'}`;
      return { html, text, summary: ok ? 'Ready for review' : gaps.length + ' gaps / checks to fix' };
    },
  },
  dealdesk: {
    name: 'Kom · Deal desk & forecast', hand: 'Extra hand for Finance + Head: margin, cash, delivery hours, honest forecast', hands: 'Routes approvals to a phone via LINE through Panya; Win keeps doing follow-ups', jd: 'Validate pricing, cost, margin, partner economics and payment terms; disqualify rather than inflate',
    form: () => `<div class="form"><label>Delivery hours available / week ${inp('delivery.hoursPerWeek')}</label><label>Setup hours per AIEM agent ${inp('delivery.setupPerAgent')}</label><label>Setup weeks ${inp('delivery.setupWeeks')}</label></div>` + table(['Deal', 'Stage', 'Days since contact', 'Next step', 'Value (THB)', 'AIEM agents'], L.crmDeals.map((d, i) => [inp(`crmDeals.${i}.name`, 'text', 'class="md"'), inp(`crmDeals.${i}.stage`, 'sel:Discovery|Qualified|Proposal|Commit'), inp(`crmDeals.${i}.days`, 'num', 'class="sm"'), inp(`crmDeals.${i}.next`, 'text'), inp(`crmDeals.${i}.value`, 'num', 'class="md"'), inp(`crmDeals.${i}.agents`, 'num', 'class="sm"')]), 'dense'),
    run() {
      const dv = L.delivery; const perAgentWk = dv.setupWeeks > 0 ? dv.setupPerAgent / dv.setupWeeks : 0;
      const acts = L.crmDeals.map((d) => {
        if (d.stage === 'Discovery' && d.days > 60) return [esc(d.name), '<span class="tag bad">Disqualify</span>', 'No progress in ' + d.days + ' days — log the reason, free the slot.'];
        if (!d.next || d.days > 14) return [esc(d.name), '<span class="tag hyp">Re-qualify</span>', 'No dated next step — keep out of the forecast until there is one. Win can send the reminder.'];
        return [esc(d.name), '<span class="tag ok">Counts</span>', esc(d.next)];
      });
      const live = L.crmDeals.filter((d) => !(d.stage === 'Discovery' && d.days > 60));
      const counted = live.filter((d) => d.next && d.days <= 14);
      const pipe = counted.filter((d) => ['Qualified', 'Proposal', 'Commit'].includes(d.stage)).reduce((a, d) => a + (+d.value || 0), 0);
      const commit = counted.filter((d) => d.stage === 'Commit').reduce((a, d) => a + (+d.value || 0), 0);
      const late = live.filter((d) => ['Qualified', 'Proposal', 'Commit'].includes(d.stage));
      const hoursWk = late.reduce((a, d) => a + (+d.agents || 0) * perAgentWk, 0);
      const load = dv.hoursPerWeek > 0 ? hoursWk / dv.hoursPerWeek : 0;
      const ec = L.structures.map((x) => { const e = Engine.economics(x); return [esc(x.name), pct(e.contributionPct) + ' ' + badge(e.passGuard), thb(e.netPreAcc), e.passGuard && e.netPreAcc >= 0 ? badge(true, 'Approve') : badge(false, '', 'Escalate to CEO/CCO + Finance')]; });
      const html = '<p><b>1 · Deal economics</b></p>' + table(['Structure', 'Contribution', 'Cash before acceptance', 'Decision'], ec)
        + '<p><b>2 · Pipeline honesty</b></p>' + table(['Deal', 'Action', 'Note'], acts)
        + `<div class="kpis k2">${kpi('Unweighted (counted deals)', thb(pipe))}${kpi('Weighted (25%)', thb(pipe * B().winRate))}${kpi('Committed', thb(commit), '', commit ? '' : 'bad')}${kpi('Delivery load if qualified deals sign', pct(load, 0), n1(hoursWk) + ' of ' + dv.hoursPerWeek + ' hrs/week', load > 1 ? 'bad' : load > 0.8 ? 'warn' : 'ok')}</div>`
        + (load > 1 ? '<ul class="flags"><li>Delivery cannot absorb these setups at once — stagger start dates before promising go-live.</li></ul>' : '<p class="note">Delivery hours: an AIEM agent setup is 371 expert hours over 8 weeks (aiem.jenosize.ai/pricing). Available hours are an assumption — replace with the real team figure.</p>');
      return { html, text: acts.map((a) => a[0] + ': ' + a[1].replace(/<[^>]+>/g, '')).join('\n') + '\nDelivery load ' + pct(load, 0), summary: 'Delivery load ' + pct(load, 0) + '; ' + acts.filter((a) => /Disqualify|Re-qualify/.test(a[1])).length + ' deals to fix' };
    },
  },
  ready: {
    name: 'Prom · Data readiness', hand: 'Extra hand for Solution + Engineering: client data checked on day 1, not week 3', hands: 'Ready data goes to Growth Cloud setup; gaps go to the CTO as a short ask list', jd: 'Dependencies and technical validation; integrate before build/buy — sign-off stays with the tech owner',
    form: () => `<p class="note">Paste the column names from the client’s POS sample file (names only — never customer data).</p><div class="form"><label>Account ${inp('ready.account', accountOpts())}</label><label>Columns in the sample file ${inp('ready.cols', 'area')}</label><label>Months of history ${inp('ready.months')}</label></div><div class="row"><label class="chk">${inp('ready.consent', 'bool')} Marketing consent recorded</label><label class="chk">${inp('ready.lineIds', 'bool')} Opted-in LINE IDs available</label><label class="chk">${inp('ready.owner', 'bool')} Client named a data owner</label></div>`,
    run() {
      const d = L.ready; const cols = String(d.cols || '').toLowerCase();
      const has = (re) => re.test(cols);
      const checks = [
        ['Customer key (member ID or phone)', has(/member|customer|cust|phone|mobile/), 'Ask for a member ID or phone column; without it we cannot link store and online visits.'],
        ['Store / branch ID', has(/store|branch|outlet|shop/), 'Ask for store ID; holdout stores need it.'],
        ['Transaction date', has(/date|time/), 'Ask for the transaction date.'],
        ['Receipt or order number', has(/receipt|txn|order|bill|invoice/), 'Ask for a receipt number to count visits, not line items.'],
        ['Amount', has(/amount|total|value|price|net/), 'Ask for net amount to measure margin per visit.'],
        ['12+ months of history (baseline)', +d.months >= 12, 'Need 12 months for a fair baseline; ask for more history or extend Phase 0.'],
        ['Marketing consent recorded (PDPA)', !!d.consent, 'Confirm the consent basis with the client’s DPO before any message is sent.'],
        ['Opted-in LINE IDs for journeys', !!d.lineIds || has(/line/), 'Journeys can only reach opted-in LINE users; plan an opt-in drive in week 1.'],
        ['Named data owner on the client side', !!d.owner, 'Ask the CTO to name a data owner; no owner, no start date.'],
      ];
      const ok = checks.filter((c) => c[1]).length; const miss = checks.filter((c) => !c[1]);
      const weeks = miss.length === 0 ? 2 : miss.length <= 2 ? 3 : 4;
      const pii = has(/phone|mobile|email|name/) ? '<li>Phone, email or name is in the file: hash it at source before extract, so personal data never leaves the client’s cloud.</li>' : '';
      const html = table(['Check', 'Result'], checks.map(([n, p]) => [esc(n), badge(p, 'READY', 'GAP')]))
        + `<div class="kpis k2">${kpi('Readiness', ok + ' / ' + checks.length, '', ok === checks.length ? 'ok' : ok >= 7 ? 'warn' : 'bad')}${kpi('Phase 0 length', weeks + ' weeks', weeks === 2 ? 'fast-track' : 'standard is 4', weeks === 2 ? 'ok' : 'warn')}</div>`
        + (miss.length || pii ? `<p><b>Ask list for the CTO — send today:</b></p><ul class="flags">${miss.map((c) => `<li>${esc(c[2])}</li>`).join('')}${pii}</ul>` : '')
        + `<div class="verdict ${weeks === 2 ? 'ok' : 'warn'}">${weeks === 2 ? 'Fast-track: Phase 0 in 2 weeks, journeys live by week 6' : 'Close the gaps first — each one costs about a week'}</div><p class="note">The tech lead still signs data quality and match feasibility. Prom only reads column names.</p>`;
      return { html, text: d.account + ' readiness ' + ok + '/' + checks.length + '; Phase 0 ' + weeks + ' weeks\n' + miss.map((c) => '- ' + c[2]).join('\n'), summary: 'Readiness ' + ok + '/' + checks.length + ' · Phase 0 ' + weeks + ' weeks' };
    },
  },
  readout: {
    name: 'Tor · Readout & expansion', hand: 'Extra hand for PM + BD: readout and expansion case ready the day the pilot ends', hands: 'Lift goes to the client steering meeting; the expansion case goes to Plan and Kom', jd: 'KPI realization, post-go-live outcomes, expansion accountability',
    form: () => `<p class="note">Fictional pilot results. Repeat rate = share of members who came back within 30 days (the readout measure; 60-day repeat is confirmed 8 weeks later).</p><div class="form"><label>Account ${inp('readout.account', accountOpts())}</label><label>Test stores — before ${inp('readout.tBefore', 'pct')}</label><label>Test stores — during ${inp('readout.tAfter', 'pct')}</label><label>Holdout — before ${inp('readout.hBefore', 'pct')}</label><label>Holdout — during ${inp('readout.hAfter', 'pct')}</label><label>Smallest lift agreed in Phase 0 ${inp('readout.minLift', 'pct')}</label><label>Active members per store ${inp('readout.members')}</label><label>Gross margin per visit (THB) ${inp('readout.marginVisit')}</label><label>Stores not yet covered ${inp('readout.stores')}</label><label>Client return on spend (×) ${inp('readout.roi')}</label></div>`,
    run() {
      const d = L.readout;
      const lift = (d.tAfter - d.tBefore) - (d.hAfter - d.hBefore);
      const perStore30 = lift * d.members * d.marginVisit; const perStoreYr = perStore30 * 12; const total = perStoreYr * d.stores;
      const price = d.roi > 0 ? Math.round(total / d.roi / 50000) * 50000 : 0;
      const verdict = lift >= d.minLift ? ['ok', 'Scale — propose the rollout'] : lift > 0 ? ['warn', 'Adjust — lift is real but below the agreed minimum; extend 4 weeks'] : ['bad', 'Stop — no lift versus holdout; close the pilot cleanly'];
      const html = table(['', 'Before', 'During', 'Change'], [['Test stores', pct(d.tBefore), pct(d.tAfter), pct(d.tAfter - d.tBefore)], ['Holdout stores', pct(d.hBefore), pct(d.hAfter), pct(d.hAfter - d.hBefore)], ['<b>Lift caused by the pilot</b>', '', '', `<b>${n1(lift * 100)} pts</b>`]])
        + `<div class="kpis k2">${kpi('Extra margin per store / year', thb(perStoreYr))}${kpi('If rolled out to ' + d.stores + ' stores', thb(total) + ' / year', 'client gain, before cost')}</div>`
        + `<div class="verdict ${verdict[0]}">${verdict[1]}</div>`
        + (lift >= d.minLift ? `<div class="doc"><h4>Expansion case — ${esc(d.account)}</h4><p>The pilot raised 30-day repeat visits by <b>${n1(lift * 100)} points</b> against holdout stores. Across ${d.stores} more stores that is about <b>${thb(total)}</b> of extra gross margin a year. A rollout priced at <b>${thb(price)}</b> returns ${d.roi}× for the client in year one. Next step: CEO decision within 3 weeks of readout.</p></div>` : '')
        + '<p class="note">Lift = change in test stores minus change in holdout stores. Numbers are the client’s; Tor does the arithmetic and drafts the story. Plan writes the proposal and Kom checks the 35% rule.</p>';
      return { html, text: d.account + ': lift ' + n1(lift * 100) + ' pts; rollout value ' + thb(total) + '/yr; suggested price ' + thb(price) + '; ' + verdict[1], summary: verdict[1].split(' —')[0] + ' · lift ' + n1(lift * 100) + ' pts · rollout ' + thb(price) };
    },
  },
};

async function improveWithAI(k) {
  const a = AGENTS[k]; const base = L.agentOut[k]; if (!base) return;
  const prompt = `You are helping a B2B growth consultancy in Thailand. Improve the draft below so it reads naturally for a senior Thai enterprise buyer. Rules: keep every fact, number, name and placeholder exactly as given; do not invent results, numbers, clients or claims; keep the same language as the draft; return plain text only.\n\nAgent: ${a.name}\nDraft:\n${base.text}`;
  base.ai = { status: 'Working…' }; refresh();
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': AIKEY, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: L.ai.model, max_tokens: 1200, messages: [{ role: 'user', content: prompt }] }) });
    const j = await res.json(); if (!res.ok) throw new Error((j.error && j.error.message) || res.status);
    const txt = (j.content || []).map((c) => c.text || '').join('');
    const nums = (s) => new Set((s.match(/\d[\d,.]*/g) || []).map((x) => x.replace(/[,.]$/, '')));
    const before = nums(base.text); const added = [...nums(txt)].filter((x) => !before.has(x));
    base.ai = { status: 'done', text: txt, added };
  } catch (e) { base.ai = { status: 'Error: ' + e.message }; }
  refresh();
}

// ================= PAGES =================
const TABS = [['start', 'Start here'], ['deal', 'Deal check'], ['bcase', 'Client case'], ['path', 'Path to 12m'], ['funnel', 'Funnel & tracking'], ['agents', 'Agent pod'], ['recipes', 'Reusable solutions'], ['answers', 'Answer sheet'], ['tests', 'Checks']];
const V = {};
let cur = (location.hash || '#start').slice(1);

V.start = () => { const e = Engine.economics(L.structures[0]); const c = capFor(120); const pc = podCapacity(); return `
  <div class="hero"><div class="eyebrow">Jenosize assignment · Usable artifact · Fictional inputs only</div><h1>Deal Desk</h1>
  <p class="lead">A small working tool for a solution-consulting pod: check a deal, track the funnel against capacity, and add BD agents as extra hands — so a 3.5-person pod can do more.</p></div>
  <div class="startbox"><div><b>New here?</b> The tour walks you through the assignment in 8 steps: what is asked, where to look, and the answer. About 5 minutes.</div><button data-act="tour" class="run big">Start the tour →</button></div>
  <div class="kpis">${kpi('Pilot as offered', pct(e.contributionPct), 'below the 35% rule', 'bad')}${kpi('Our cash at risk', thb(-e.netPreAcc), 'before the client accepts', 'bad')}${kpi('At today’s capacity', thb(c.bookings), '1 proposal/wk, 120-day cycle', 'bad')}${kpi('Realistic 6-month call', thb(capFor(120, 2).bookings), '2 proposals/wk · target ' + thb(B().target), 'warn')}${kpi('Path to 12m', thb(bridge().total), 'agents + faster delivery + bundles', 'ok')}</div>
  ${card('What is inside', table(['Page', 'What it does'], [['Deal check', 'Tests the pilot and alternatives: margin, cash, and the discount request — in plain words.'], ['Funnel & tracking', 'Works back from the target to weekly activity, then tracks each week against that plan.'], ['Path to 12m', 'What 12m requires, where capacity stops, and three levers that close the gap — with proof tracked by day 60.'], ['Agent pod', '7 working roles proposed for AIEM: the Enterprise Sales Pack (Scout, Kla, Jai, Plan, Kom) and the Fast-track pair (Prom, Tor).'], ['Reusable solutions', '8 offers built from Jenosize products (Growth Cloud, AIEM roles, HappyWork, SaleSync…), each ending in a recurring product.'], ['Answer sheet', 'Every assignment requirement in one line, live.'], ['Checks', 'Proof the numbers are right.']]))}
  <div class="grid2">${card('How to use', '<ul><li>Fields with a blue border are inputs; everything else updates by itself.</li><li>Data stays in your browser only. Nothing is sent anywhere unless you switch on Live AI with your own key.</li><li>Version 1.2 (same logic as Excel kit v1.2) · Owner: Head of Business Growth Architect &amp; Solution Consulting · Deputy: Solution consultant · reviewed monthly from win/loss reasons.</li><li>Learning: log each real win or loss in the Excel kit’s Learning_Log; after 3 real deals, learned cost overrun, win rate and cycle flow into pricing and pipeline automatically.</li></ul>')}
  ${card('Disclosure', '<ul><li>Assignment numbers are the brief’s fictional inputs. Sample accounts are invented.</li><li>Jenosize product names come from jenosize.com (read 30 Nov 2026); capabilities not stated there are marked “to confirm”.</li><li>Agents use built-in templates and rules by default. Claude (Anthropic) helped write the code; every number is re-checked on the Checks page.</li></ul>')}</div>`; };

V.deal = () => {
  const s = L.structures[L.sel]; const e = Engine.economics(s); const tl = Engine.cashTimeline(s); const all = L.structures.map((x) => [x, Engine.economics(x)]);
  return `<h2>Deal check — accept, renegotiate or decline?</h2>
  <div class="tabs2">${L.structures.map((x, i) => `<button data-act="pick:${i}" class="${i === L.sel ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div>
  <div class="grid2">${card('The story in five lines', e.valid ? `<ol class="story"><li>The client pays <b>${thb(s.price)}</b>.</li><li>We spend <b>${thb(s.cost)}</b> to deliver and pay the partner <b>${thb(e.partnerFee)}</b>.</li><li>We keep <b>${thb(e.contribution)}</b> — <b>${pct(e.contributionPct)}</b> of the price. Our rule is at least ${pct(s.guard, 0)}. ${badge(e.passGuard)}</li><li>Before the client accepts, we receive <b>${thb(e.cashInPreAcc)}</b> but pay out <b>${thb(e.partnerPreAcc + e.costPreAcc)}</b>.</li><li>So until acceptance we are <b class="${e.netPreAcc < 0 ? 'neg-t' : 'pos-t'}">${e.netPreAcc < 0 ? 'out of pocket by ' + thb(-e.netPreAcc) : 'ahead by ' + thb(e.netPreAcc)}</b>.</li></ol><p class="note">To pass with the same cost and fee: price ≥ <b>${thb(e.minPrice)}</b>, or cut scope so cost ≤ <b>${thb(e.maxCost)}</b>.</p>` : `<ul class="flags">${e.errors.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}
  ${card('Change the deal', `<div class="form"><label>Price (THB) ${inp(`structures.${L.sel}.price`)}</label><label>Delivery cost ${inp(`structures.${L.sel}.cost`)}</label><label>Partner fee ${inp(`structures.${L.sel}.partnerPct`, 'pct')}</label><label>Partner paid ${inp(`structures.${L.sel}.partnerTiming`, 'sel:Signing|Pro-rata|Acceptance')}</label><label>Paid at signing ${inp(`structures.${L.sel}.pSign`, 'pct')}</label><label>…at milestone ${inp(`structures.${L.sel}.pMile`, 'pct')}</label><label>…at acceptance ${inp(`structures.${L.sel}.pAcc`, 'pct')}</label><label>Cost before acceptance ${inp(`structures.${L.sel}.fundedPct`, 'pct')}</label></div><p class="note">${esc(s.note)}</p>`)}</div>
  ${e.valid ? card('Cash, week by week', cashChart(tl)) : ''}
  ${card('Side by side', table(['', ...L.structures.map((x) => esc(x.name))], [['Price', ...all.map(([x]) => thb(x.price))], ['Contribution', ...all.map(([, r]) => `<b>${pct(r.contributionPct)}</b> ${badge(r.passGuard)}`)], ['Cash before acceptance', ...all.map(([, r]) => `<b class="${r.netPreAcc < 0 ? 'neg-t' : 'pos-t'}">${thb(r.netPreAcc)}</b>`)], ['Partner fee', ...all.map(([, r]) => thb(r.partnerFee) + ' (not waived)')]]))}
  <div class="grid2">${card('Decision: renegotiate', '<p>Open with <b>Alt A</b>: same scope at 2.9m (38.3%, 95k cost headroom), paid 40/30/30. Walk-away floor 2.75m (35.5%) only once Delivery confirms the cost. Fallback <b>Alt B</b>: 2.4m for a smaller scope, target cost 1.25m. Contract terms: work starts when the 40% is paid; written acceptance criteria; milestone deemed accepted after 10 business days without written reasons; changes by change request; we may pause work if an invoice is 15 days overdue. Decline if the client refuses both and insists on 20/80 with our cash at risk.</p>')}
  ${card('If the client asks for 15% off and a fixed 6-week go-live', `<p>Owner: Head of Solution proposes; CEO/CCO + Finance approve anything under 35%; Tech lead signs the date. Options: starter scope at 2.4m with a 6-week <b>target</b>, confirmed only after a 2-week readiness check · 2.04m only with fewer deliverables and cost ≤ ${thb(Engine.economics(L.structures[3]).maxCost)} · full scope at 2.9m in 10 weeks + 2 buffer, dated after the X-Ray · Retail Growth X-Ray alone at 300k.</p><blockquote>“We can’t take 15% off the full scope, but we can hold your budget with a starter scope, or lower the price with less scope. Give us two weeks to check your data, then six weeks to go live.”</blockquote><p>Evidence before any date: a real POS sample file, PDPA consent status and the CTO-approved data path.</p>`)}</div>`;
};
function cashChart(tl) {
  const w = 640, h = 200, pad = 30; const ws = tl.weeks; const vals = ws.map((x) => x.balance).concat([tl.lowPoint, 0]);
  const mx = Math.max(...vals), mn = Math.min(...vals), rng = mx - mn || 1; const y = (v) => pad + (mx - v) / rng * (h - 2 * pad); const bw = (w - 60) / ws.length;
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="cash by week"><line x1="46" x2="${w}" y1="${y(0)}" y2="${y(0)}" class="zero"/>${ws.map((x, i) => `<rect x="${50 + i * bw + 2}" y="${Math.min(y(0), y(x.balance))}" width="${bw - 4}" height="${Math.max(1, Math.abs(y(x.balance) - y(0)))}" class="${x.balance < 0 ? 'neg' : 'pos'}"><title>Week ${x.week}: ${thb(x.balance)}</title></rect><text x="${50 + i * bw + bw / 2}" y="${h - 6}" class="ax" text-anchor="middle">${x.week}</text>`).join('')}<text x="0" y="${y(0) + 4}" class="ax">0</text>${tl.lowPoint < 0 ? `<text x="0" y="${y(tl.lowPoint) + 4}" class="ax neg-t">${thb(tl.lowPoint).replace('THB ', '')}</text>` : ''}<text x="${w / 2}" y="13" class="ax" text-anchor="middle">Our cash position by week (0 = signing, 12 = acceptance)</text></svg>`;
}

function scorecard() {
  const sc = L.score; const s = L.structures[+sc.sel] || L.structures[1]; const e = Engine.economics(s); const tl = Engine.cashTimeline(s);
  const sw = Math.max(1, Math.min(26, +sc.signWeek || 1)); const lag = Math.max(0, +sc.lag || 0); const acc = 12, mile = 4;
  const rev = {}; const add = (o, w, v) => { if (w <= 26) o[w] = (o[w] || 0) + v; };
  if (s.pMile > 0) { add(rev, sw + mile, s.price * (s.pSign + s.pMile)); add(rev, sw + acc, s.price * s.pAcc); } else add(rev, sw + acc, s.price);
  const cin = {}, cout = {}; tl.weeks.forEach((x) => { add(cout, sw + x.week, x.out); add(cin, sw + x.week + (x.inn && x.week > 0 ? lag : 0), x.inn); });
  const keyW = [...new Set([sw, ...Object.keys(rev).map(Number), ...Object.keys(cin).map(Number), 26])].filter((w) => w <= 26).sort((a, b) => a - b);
  let cash = 0; let r = 0; const cashAt = {}; for (let w = 1; w <= 26; w++) { cash += (cin[w] || 0) - (cout[w] || 0); cashAt[w] = cash; }
  const gpShare = (v) => v * (1 - s.cost / s.price - e.partnerFee / s.price);
  const rows = keyW.map((w) => { const rv = rev[w] || 0; r += rv; const wk = L.weeks[w - 1]; return [w === 26 ? '<b>26 (month 6)</b>' : 'Week ' + w, wk ? (+wk.proposals || 0) + ' proposals' : '—', w === sw ? `<b>${thb(s.price)}</b>` : '—', rv ? thb(rv) : '—', rv ? thb(gpShare(rv)) : '—', `<span class="${cashAt[w] < 0 ? 'neg-t' : 'pos-t'}">${thb(cashAt[w])}</span>`]; });
  const revTot = Object.values(rev).reduce((a, b) => a + b, 0);
  return { s, rows, book: sw <= 26 ? s.price : 0, revTot, gp: gpShare(revTot), cash: cashAt[26], sw, lag };
}

V.funnel = () => {
  const r = recon(); const p = plan(); const caps = [90, 120, 150].map((d) => [d, capFor(d)]);
  const wk = L.weeks; const n = wk.length; const per = p.valid ? { calls: p.perWeek.calls, meetings: p.perWeek.mql, discoveries: p.perWeek.sql, qualified: p.perWeek.qualified, proposals: B().propPerWeek } : {};
  const keys = [['calls', 'Calls'], ['meetings', 'Meetings (MQL)'], ['discoveries', 'Discoveries (SQL)'], ['qualified', 'Qualified'], ['proposals', 'Proposals'], ['won', 'Won']];
  const cum = (k) => wk.reduce((a, w) => a + (+w[k] || 0), 0);
  const status = (k) => { if (k === 'won' || !per[k]) return '—'; const ratio = cum(k) / (per[k] * n); return ratio >= 0.9 ? badge(true, 'On track') : ratio >= 0.6 ? '<span class="tag hyp">Watch</span>' : badge(false, '', 'Behind'); };
  return `<h2>Funnel & tracking — the honest number, then the weekly habit</h2>
  <div class="grid2">${card('1 · Reality check', table(['', 'Value'], [['Wins needed (12m ÷ 2m)', r.wins], ['Qualified needed at 25%', r.qualNeeded + ' (have ' + B().qualified + ')'], ['Unweighted · weighted · committed', thb(r.unweighted) + ' · ' + thb(r.weighted) + ' · ' + thb(r.committed)]]) + table(['Sales cycle', '90 days', '120 days', '150 days'], [['Proposals that land in time', ...caps.map(([, c]) => c.slots)], ['Expected bookings', ...caps.map(([, c]) => `<b>${thb(c.bookings)}</b>`)]]))}
  ${card('2 · Plan backwards', `<div class="form"><label>Target (THB) ${inp('plan.target')}</label><label>Months ${inp('plan.months')}</label><label>Deal size ${inp('plan.dealSize')}</label><label>Cycle (days) ${inp('plan.cycleDays')}</label><label>Qualified → win ${inp('plan.rates.win', 'pct')}</label><label>Discovery → qualified ${inp('plan.rates.sqlToQual', 'pct')}</label><label>Meeting → discovery ${inp('plan.rates.mqlToSql', 'pct')}</label><label>Call → meeting ${inp('plan.rates.callToMql', 'pct')}</label></div><label class="chk">${inp('plan.useCredit', 'bool')} Count today’s funnel</label>` + (p.valid ? `<p><b>${p.deals}</b> wins ← <b>${p.qualified}</b> qualified ← <b>${p.sql}</b> discoveries ← <b>${p.mql}</b> meetings ← <b>${p.calls}</b> calls${L.plan.useCredit ? ' (new work after today’s funnel)' : ''}.</p>${p.warnings.length ? `<ul class="flags">${p.warnings.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : badge(true, 'Feasible')}` : `<ul class="flags">${p.errors.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`))}</div>
  ${card('3 · Track every week against the plan', table(['Week', ...keys.map((k) => k[1])], wk.map((w, i) => [inp(`weeks.${i}.w`, 'text', 'class="sm"'), ...keys.map(([k]) => inp(`weeks.${i}.${k}`, 'num', 'class="sm"'))]).concat([['<b>Total</b>', ...keys.map(([k]) => `<b>${cum(k)}</b>`)], ['<i>Plan to date</i>', ...keys.map(([k]) => per[k] ? n1(per[k] * n) : '—')], ['<b>Status</b>', ...keys.map(([k]) => status(k))]]), 'dense') + `<button data-act="addWeek">+ Add week</button>`)}
  ${(() => { const x = scorecard(); return card('4 · Weekly scorecard — five layers kept apart', `<div class="form"><label>Deal ${inp('score.sel', 'sel:' + L.structures.map((s, i) => i + '=' + s.name).join('|'), 'data-num')}</label><label>Signed in week ${inp('score.signWeek')}</label><label>Client pays after (weeks) ${inp('score.lag')}</label></div>` + table(['Week', 'Activity', 'Bookings (signed)', 'Revenue (accepted milestones)', 'Gross profit', 'Cash (cumulative)'], x.rows) + `<div class="kpis">${kpi('Bookings by month 6', thb(x.book))}${kpi('Revenue by month 6', thb(x.revTot), x.revTot < x.book ? 'rest after month 6' : '')}${kpi('Gross profit', thb(x.gp), 'after delivery + partner fee')}${kpi('Cash at month 6', thb(x.cash), 'collected − paid out', x.cash < 0 ? 'bad' : 'ok')}</div><p class="note">Revenue is counted only when the client accepts a milestone (data sign-off at week 4, final acceptance at week 12); a signing payment is cash, not revenue. Work starts only once the signing payment is received; milestone and final invoices are paid after the lag. Change the deal or week to see why bookings, revenue, profit and cash never move together.</p>`); })()}
  ${plain(`We need ${r.wins} signed deals, so ${r.qualNeeded} qualified deals; we have ${B().qualified}. With one detailed proposal a week and a ~4-month cycle, only about ${capFor(120).slots} proposals land in time, so today’s capacity gives <b>${thb(capFor(120).bookings)}</b> — the <a href="#path">Path to 12m</a> shows how we close the gap. Each Monday the team enters last week’s numbers here; anything “Behind” is the first agenda item.`)}`;
};

function bridge() {
  const br = L.bridge; const r = recon(); const t = B().target;
  const base = capFor(120); const a = capFor(120, br.propsA); const c = capFor(br.cycleC, br.propsA);
  const bVal = br.bundleQual * br.bundleWin * br.bundleValue; const total = c.bookings + bVal;
  const wk = L.weeks; const propsActual = wk.length ? wk.reduce((s, w) => s + (+w.proposals || 0), 0) / wk.length : 0;
  const proven = { a: propsActual >= br.propsA, c: br.actual.cycle !== '' && +br.actual.cycle > 0 && +br.actual.cycle <= br.cycleC, b: +br.actual.bundles >= br.bundleQual };
  const forecast = base.bookings + (proven.a ? a.bookings - base.bookings : 0) + (proven.a && proven.c ? c.bookings - a.bookings : 0) + (proven.b ? bVal : 0);
  return { r, t, base, a, c, bVal, total, propsActual, proven, forecast, needPerWeek: base.cutoff ? Math.ceil(r.qualNeeded / base.cutoff) : 0 };
}
function waterfall(x) {
  const steps = [['Base', x.base.bookings, 0], ['A · Agents', x.a.bookings - x.base.bookings, x.base.bookings], ['C · Shorter decisions', x.c.bookings - x.a.bookings, x.a.bookings], ['B · Bundles', x.bVal, x.c.bookings]];
  const mx = Math.max(x.total, x.t) * 1.08; const w = 640, h = 220, top = 20, bot = 40; const y = (v) => top + (1 - v / mx) * (h - top - bot); const bw = 110, gap = 36;
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="bridge to target">${steps.map(([l, v, from], i) => `<rect x="${40 + i * (bw + gap)}" y="${y(from + v)}" width="${bw}" height="${Math.max(1, y(from) - y(from + v))}" class="${i ? 'pos' : 'base'}"><title>${l}: ${thb(v)}</title></rect><text x="${40 + i * (bw + gap) + bw / 2}" y="${y(from + v) - 6}" text-anchor="middle" class="ax">${i ? '+' : ''}${thb(v).replace('THB ', '')}</text><text x="${40 + i * (bw + gap) + bw / 2}" y="${h - 18}" text-anchor="middle" class="ax">${l}</text>`).join('')}<line x1="30" x2="${w - 10}" y1="${y(x.t)}" y2="${y(x.t)}" class="tline"/><text x="32" y="${y(x.t) - 6}" class="ax">Target ${thb(x.t).replace('THB ', '')}</text></svg>`;
}
V.path = () => { const x = bridge(); const br = L.bridge; const r = x.r;
  return `<h2>Path to THB 12m — what it takes, where we stop, how we close the gap</h2>
  <div class="grid2">${card('Step 1 · What 12m requires', table(['', 'Need', 'Have'], [['Wins at ' + thb(B().dealSize) + ' average deal', r.wins, '0 signed'], ['Qualified deals at ' + pct(B().winRate, 0) + ' win rate', r.qualNeeded, B().qualified + ' · gap ' + r.gapQual], ['New discoveries ← leads (observed rates)', r.discNeeded + ' ← ' + r.leadsNeeded, B().discPerWeek + ' workshops a week'], ['Last week to propose (120-day cycle)', 'week ' + x.base.cutoff, ''], ['Proposals by then', r.qualNeeded + ' (' + x.needPerWeek + ' a week)', `<b class="neg-t">${x.base.slots} (${B().propPerWeek} a week)</b>`]]))}
  ${card('Step 2 · Where today’s capacity stops', `<p class="big">${thb(x.base.bookings)}</p><p>${x.base.slots} proposals × ${pct(B().winRate, 0)} = ${n1(x.base.wins)} wins. Bottleneck: <b>${x.base.binding.toLowerCase()}</b>. Even with unlimited proposals, 2 workshops a week cap qualified deals at <b>${x.base.available}</b> — so adding people to proposals alone can’t reach ${r.qualNeeded}.</p>${table(['Sales cycle (brief: 90–150 days)', 'Qualify by', 'Max qualified', 'Ceiling*', 'At 1 proposal/wk'], [90, 120, 150].map((d) => { const c = capFor(d); return [d + ' days', 'week ' + c.cutoff, c.available, `<b>${thb(c.available * B().winRate * B().dealSize)}</b>`, thb(c.bookings)]; }))}<p class="note">*Even with unlimited proposals. A deal must qualify by the week shown or it can’t sign inside six months, so the six months are really a 4–13-week window to qualify. 12m is reachable only at the 90-day end of the brief’s range — shortening the cycle is a must. Week 1: check the age of the 6 qualified deals (unknown in the brief); older ones can close sooner.</p><p class="note">Pipeline today: ${thb(r.unweighted)} unweighted · ${thb(r.weighted)} weighted · ${thb(r.committed)} committed.</p>`)}</div>
  ${card('Week 1 · Forecast deal by deal, not by one formula', table(['Cohort', 'Count', 'Evidence required', 'Action'], [['Existing qualified', B().qualified, 'Sponsor, budget, decision date, stage age', 'Re-qualify now — some may close in 30 days, some should drop'], ['Discovered, not yet qualified', B().discoveries - B().qualified, 'Missing qualification criteria', 'Finish qualifying'], ['Raw leads', B().leads - B().discoveries, 'ICP fit and buyer interest', 'Score; work the high-fit accounts first'], ['New (GTM motions)', '—', 'Source, need, value, timing', 'ABM, partner-led and expansion motions'], ['Existing AIEM clients', '—', 'Usage, unmet need, budget', 'Fixed-price bundles (Lever B)']]) + '<p class="note">Each deal sits in one cohort and one motion only, so nothing is counted twice. Kom’s deal list carries stage, days since contact and next step for every deal.</p>')}
  ${card('Step 3 · Close the gap — three levers, each with agents doing the work', waterfall(x) + table(['Lever', 'What changes', 'Who does the work', 'Setting', 'Bookings'], [
    ['<b>A · More proposals</b>', 'Agents draft research, outreach, meeting prep and proposals from a pre-approved pilot template; Solution reviews instead of writing, and Engineering reviews only what changes from the template (to agree with the Engineering lead by day 30 — shared capacity is not assumed to grow). Proven only when tracked prep hours, Eng review hours and rework show it.', 'Scout, Kla, Jai, Plan, Kom', `${inp('bridge.propsA', 'num', 'class="sm"')} proposals / week`, '+' + thb(x.a.bookings - x.base.bookings)],
    ['<b>C · Shorter decision cycle</b>', 'Standard scope, a price list, a standard contract and a 2-week paid Retail Growth X-Ray make a smaller first yes with less procurement. Faster delivery alone does not shorten signing; these do. If decisions take ~90 days, the last week to qualify moves from week 8 to week 13.', 'Prom (data check day 1), Tor (readout + expansion case)', `${inp('bridge.cycleC', 'num', 'class="sm"')} -day cycle`, '+' + thb(x.c.bookings - x.a.bookings)],
    ['<b>B · Ready-to-sell bundles</b>', 'Fixed-price packages from existing products (e.g. Growth X-Ray + AIEM Data). Sold on a price list to existing AIEM clients and partner leads — no custom proposal, no workshop slot.', 'Kom prices it; partner or client team does discovery', `${inp('bridge.bundleQual', 'num', 'class="sm"')} qualified × ${inp('bridge.bundleWin', 'pct')}`, '+' + thb(x.bVal)],
    ['<b>Total plan</b>', '', '', '', `<b>${thb(x.total)}</b> ${x.total >= x.t ? badge(true, 'covers target' + (x.total > x.t ? ' + ' + thb(x.total - x.t).replace('THB ', '') + ' buffer' : '')) : badge(false, '', 'short ' + thb(x.t - x.total))}`],
  ]))}
  ${card('Is each lever real yet? Proof by day 60', table(['Lever', 'Target', 'Actual', 'Status'], [
    ['A · Proposals a week', br.propsA, n1(x.propsActual) + ' <span class="note">(from weekly tracker)</span>', x.proven.a ? badge(true, 'Proven') : '<span class="tag hyp">Not yet</span>'],
    ['C · Days from qualified to signed (must)', '≤ ' + br.cycleC, inp('bridge.actual.cycle', 'num', 'class="sm" placeholder="days"'), x.proven.c ? badge(true, 'Proven') : '<span class="tag hyp">Not yet</span>'],
    ['B · Qualified bundle deals', br.bundleQual, inp('bridge.actual.bundles', 'num', 'class="sm"'), x.proven.b ? badge(true, 'Proven') : '<span class="tag hyp">Not yet</span>'],
  ]) + `<div class="kpis k2">${kpi('Committed', thb(x.base.bookings), 'today’s capacity')}${kpi('Forecast now', thb(x.forecast), 'base + proven levers only', x.forecast >= x.t ? 'ok' : 'warn')}${kpi('Plan if all levers hold', thb(x.total), '', x.total >= x.t ? 'ok' : 'bad')}</div>`)}
  ${plain(`12m needs ${r.qualNeeded} qualified deals proposed by week ${x.base.cutoff}; today we can propose ${x.base.slots}, so the honest base is ${thb(x.base.bookings)}. These are scenarios, not forecasts: AI removing the proposal-prep bottleneck (A), shorter decisions from standard scope, price and contract (C), and separately qualified bundles (B). Smaller X-Rays pull the average deal down, so the mix is watched. No deal is committed until PM and Engineering confirm delivery capacity, and the forecast moves up only when a lever is proven in the weekly numbers.`)}
  <p class="note">Upside not counted: a fast-track pilot runs 10 weeks (2-week Phase 0), so a deal signed by week 13 reaches readout by week 23 and Tor’s expansion case could sign a rollout before month 6. Counted only when signed.</p>`; };

function bcase() {
  const b = L.bcase; const visitsPerPt = b.stores * b.members * 0.01 * 12; const gpPerPt = visitsPerPt * b.basket * b.margin;
  const cost = (+b.pilotCost || 0) + (+b.scaleCost || 0); const pts = b.lift * 100;
  const gp = gpPerPt * pts; const sales = visitsPerPt * pts * b.basket;
  const lm = Math.max(1, Math.min(12, +b.liveMonths || 12)); return { lm, y1: gp * lm / 12, breakEvenY1: gpPerPt > 0 ? cost / (gpPerPt * lm / 12) : Infinity, visitsPerPt, gpPerPt, cost, gp, sales, pts, breakEven: gpPerPt > 0 ? cost / gpPerPt : Infinity, multiple: cost > 0 ? gp / cost : 0, payback: gp > 0 ? cost / (gp / 12) : Infinity };
}
V.bcase = () => { const b = L.bcase; const x = bcase();
  return `<h2>Client business case — why a CEO and CFO should invest</h2>
  <div class="grid2">${card('Inputs (illustrative chain — the client’s own numbers replace these in the Retail Growth X-Ray)', `<div class="form"><label>Stores ${inp('bcase.stores')}</label><label>Active members per store ${inp('bcase.members')}</label><label>Average basket (THB) ${inp('bcase.basket')}</label><label>Gross margin ${inp('bcase.margin', 'pct')}</label><label>Expected lift in 30-day repeat ${inp('bcase.lift', 'pct')}</label><label>Activation Pilot (THB) ${inp('bcase.pilotCost')}</label><label>Enterprise Scale, year 1 (THB) ${inp('bcase.scaleCost')}</label><label>Live months in year 1 ${inp('bcase.liveMonths')}</label></div><p class="note">Scale cost defaults to the AIEM Data package list price (THB 3.28m first year). Excludes the client’s own media, incentives and staff time. Assumes members are unique across stores and reachable — validated in the Retail Growth X-Ray.</p>`)}
  ${card('What the client gets', `<div class="kpis k2">${kpi('Break-even lift, annualized', n1(x.breakEven) + ' pts', 'of 30-day repeat', x.breakEven <= x.pts ? 'ok' : 'bad')}${kpi('Break-even in year 1', n1(x.breakEvenY1) + ' pts', x.lm + ' live months', x.breakEvenY1 <= x.pts ? 'ok' : 'warn')}${kpi('Gross profit at ' + n1(x.pts) + ' pts', thb(x.gp) + ' / year', 'annualized, before cost')}${kpi('Net benefit, annualized', thb(x.gp - x.cost), 'year 1 realized: ' + thb(x.y1 - x.cost), x.gp > x.cost ? 'ok' : 'bad')}${kpi('Payback', isFinite(x.payback) ? n1(x.payback) + ' months' : '—', 'after full rollout')}</div>
  <p>Each point of 30-day repeat = ${Math.round(x.visitsPerPt).toLocaleString()} extra visits a year = ${thb(x.gpPerPt)} gross profit.</p>`)}</div>
  ${card('Sensitivity — what if the lift is smaller?', table(['Lift (pts of 30-day repeat)', 'Extra gross profit / year', 'Return on year-1 cost', 'Verdict'], [1, 2, 3, 4].map((p) => { const g = x.gpPerPt * p; return [p + ' pts', thb(g), n1(g / x.cost) + '×', g >= x.cost ? badge(true, 'Pays back in year 1') : badge(false, '', 'Below break-even')]; })))}
  ${plain(`The client pays back its year-one spend if 30-day repeat rises by about ${n1(x.breakEven)} points across ${b.stores} stores. That is the number we agree with the CFO in the Retail Growth X-Ray, before any technology is chosen. The pilot itself (10 test stores) is not meant to pay back — it proves the lift that justifies the rollout.`)}`; };

V.agents = () => {
  const pc = podCapacity();
  return `<h2>Agent pod — three AI workflows for a 3.5-person team</h2>
  <p class="sub">The pod is 2 BD, 1 Solution consultant and 0.5 Marketing. AIEM already sells to consumers in chat (Win, with a Mini-CRM and follow-ups). Seven proposed roles cover what it does not yet do: the <b>Enterprise Sales Pack</b> (Scout, Kla, Jai, Plan, Kom) adds selling capacity, and the <b>Fast-track pair</b> (Prom, Tor) speeds delivery and expansion — to validate with the AIEM product team. <b>Sell AIEM with AIEM:</b> Jenosize’s own pod runs it first and becomes case study #1. Here the roles run on built-in playbooks; switch on Live AI to have Claude polish a draft.</p>
  ${card('First 90 days: three AI workflows, each with a human owner', table(['Workflow', 'Roles', 'Owner', 'Approval', 'Bottleneck it removes'], [['<b>1 · Growth intelligence</b>', 'Scout, Kla, Jai', 'BD', 'BD sends; Head spot-checks', 'Research, outreach, meeting prep'], ['<b>2 · Solution architect</b>', 'Plan, Prom', 'Solution consultant', 'Engineering signs scope and data', 'Proposal drafting, data readiness'], ['<b>3 · Commercial governance</b>', 'Kom, Tor', 'Head', 'Finance signs price; CEO/CCO below 35%', 'Margin, cash, forecast, readout']]) + '<p class="note">The seven-role pack is the roadmap. These are proposed AIEM roles to validate with the AIEM product team; nothing here implies the integrations exist today. Each workflow counts as working only when tracked prep hours, Engineering review hours and rework go down.</p>')}
  <div class="kpis">${kpi('Hours a week returned', n1(pc.saved), 'estimate — edit below', 'warn')}${kpi('Pod works like', n1(3.5 + pc.fte) + ' people', '3.5 + ' + n1(pc.fte) + ' from agents')}${kpi('Proposals a week', '1 → ' + pc.propsAfter, 'the bottleneck', 'ok')}${kpi('Realistic bookings', thb(pc.before) + ' → ' + thb(pc.after), '120-day cycle', 'ok')}</div>
  ${card('Capacity assumptions (to prove in the first 60 days)', table(['Task', 'Role', 'Hours / week today', 'Share agent removes', 'Hours saved'], pc.rows.map((r) => [esc(r.label), r.role, inp(`hours.${r.k}.base`, 'num', 'class="sm"'), inp(`hours.${r.k}.cut`, 'pct'), n1(r.saved)])) + '<p class="note">These are assumptions, not results. The day-60 milestone is to measure them on real deals.</p>')}
  <div class="agents">${Object.entries(AGENTS).map(([k, a]) => { const o = L.agentOut[k]; return `<section class="card agent"><div class="ah"><h3>${a.name}</h3><button data-act="agent:${k}" class="run">Run</button></div><p class="role">${a.hand}</p><p class="jd">Hands to: ${a.hands}</p><p class="jd">JD: ${a.jd}</p><details ${o ? '' : 'open'}><summary>Inputs</summary>${a.form()}</details>${o ? `<div class="aout">${o.html}${AIKEY ? `<button data-act="ai:${k}">✦ Improve with Live AI</button>` : ''}${o.ai ? (o.ai.status === 'done' ? `<div class="doc ai"><b>AI draft — check before use</b>${o.ai.added.length ? `<p class="flags">New numbers not in the template: ${o.ai.added.map(esc).join(', ')} — verify or remove.</p>` : '<p class="note">Check passed: no new numbers added.</p>'}<pre>${esc(o.ai.text)}</pre></div>` : `<p class="note">${esc(o.ai.status)}</p>`) : ''}</div>` : ''}</section>`; }).join('')}</div>
  ${card('Live AI (optional, for demos)', `<p>Paste your own Claude API key to let agents polish their drafts with AI. The key stays in this browser tab’s memory only — it is never saved or sent anywhere except Anthropic. Every AI draft is shown next to the template and checked for new numbers.</p><div class="form"><label>Claude API key <input type="password" id="aikey" placeholder="sk-ant-…" value="${AIKEY ? '••••••••' : ''}"></label><label>Model ${inp('ai.model', 'text')}</label></div><button data-act="setkey" class="run">${AIKEY ? 'Key set — replace' : 'Use this key'}</button> ${AIKEY ? '<button data-act="clearkey">Remove key</button>' : ''}`)}`;
};

V.recipes = () => `<h2>Reusable solutions — new offers from products Jenosize already has</h2>
  <p class="sub">Each offer is mostly existing Jenosize products, with a thin layer of new work. That is what makes it repeatable rather than bespoke. Product names from <a href="https://www.jenosize.com/" target="_blank" rel="noopener">jenosize.com</a>; capabilities not stated there are marked “to confirm”.</p>
  ${table(['Offer', 'Buyer', 'Problem it solves', 'Built from (existing)', 'New work only', 'Recurring next step'], RECIPES.map((r) => [`<b>${esc(r.name)}</b>${r.anchor ? ' <span class="tag ok">Assignment anchor</span>' : ''}`, esc(r.buyer), esc(r.problem), r.reuse.map((x) => `<span class="chip">${esc(x)}</span>`).join(' '), esc(r.build), esc(r.next)]))}
  ${card('Reuse map — which product appears in how many offers', table(['Existing product / capability', 'Used in'], (() => { const m = {}; RECIPES.forEach((r) => r.reuse.forEach((p) => { m[p] = (m[p] || 0) + 1; })); return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([p, c]) => [esc(p), '<span class="bar" style="width:' + c * 28 + 'px"></span> ' + c + ' offers']); })()))}
  ${plain('Eight offers, no new platform: Growth Cloud, AIEM roles, HappyWork, SaleSync, Gamification and Retail Media Growth do the heavy lifting. Each offer starts with a Growth X-Ray or pilot, is measured with the same kit, and ends in a recurring product — so every win compounds instead of starting from zero.')}`;

V.answers = () => { const e = Engine.economics(L.structures[0]), a = Engine.economics(L.structures[1]), b = Engine.economics(L.structures[2]), r = recon(), pc = podCapacity();
  const rows = [
    ['Part 1', 'ICP and entry offer', 'Thai retail & F&B chains, 50–300 outlets → Retail Growth Accelerator: Retail Growth X-Ray → Activation Pilot → Enterprise Scale', 'Deck 2 · Reusable solutions'],
    ['Part 1', 'Discovery, outcome tree, phased solution', 'Measure first (Phase 0), 10 test vs 10 holdout stores, then decide scale; integrate, don’t buy or build', 'Deck 3–4 · Discovery Prep Agent'],
    ['Part 1', '30/60/90 GTM experiment', 'THB 300k: assets, CxO roundtable, partner event; scale if ≥40% of discoveries qualify + 1 paid Phase 0', 'Deck 5'],
    ['Part 1', 'Why it repeats', RECIPES.length + ' offers built from existing Jenosize products; same measurement kit; pilot converts to the AIEM Data package (Nara + Panya, 3.28m yr 1)', 'Deck 2, 5 · Reusable solutions'],
    ['Part 2', 'Reconcile THB 12m', r.wins + ' wins → ' + r.qualNeeded + ' qualified; ' + thb(r.unweighted) + ' unweighted · ' + thb(r.weighted) + ' weighted · ' + thb(r.committed) + ' committed', 'Deck 6 · Funnel & tracking'],
    ['Part 1', 'Customer business case', (() => { const x = bcase(); return 'Break-even at ' + n1(x.breakEven) + ' pts of 30-day repeat; ' + n1(x.multiple) + '× at ' + n1(x.pts) + ' pts (illustrative)'; })(), 'Deck 3 · Client case'],
    ['Part 2', 'What can really close', (() => { const x = bridge(); return 'Own 12m; committed 0. Scenarios: ' + thb(x.base.bookings) + ' at today’s capacity, to ' + thb(x.total) + ' via proposals (+' + thb(x.a.bookings - x.base.bookings) + '), shorter decisions (+' + thb(x.c.bookings - x.a.bookings) + '), bundles (+' + thb(x.bVal) + ')'; })(), 'Deck 6 · Path to 12m'],
    ['Part 2', 'Pilot decision', 'Renegotiate: ' + pct(e.contributionPct) + ', ' + thb(e.netPreAcc) + ' cash. Alt A ' + pct(a.contributionPct) + ' / ' + thb(a.netPreAcc) + ' · Alt B ' + pct(b.contributionPct) + ' / ' + thb(b.netPreAcc), 'Deck 7 · Deal check'],
    ['Part 2', 'Discount + fixed 6-week go-live', 'Trade scope or timing, never margin and risk together', 'Deck 8 · Deal check'],
    ['Part 2', 'Weekly scorecard', 'Activity tracked weekly vs plan; bookings, revenue (accepted milestones), gross profit and cash shown week by week for a signed deal', 'Deck 8 · Funnel & tracking (card 4)'],
    ['Part 3', 'Team rhythm, handover, rainmaker, partners', 'Mon pipeline · Wed proposals · 48h escalation · 7-field handover · one “sourced by” per deal', 'Deck 9'],
    ['Part 3', 'Usable reusable asset', 'This Deal Desk + 7 agent roles (Sales Pack + Fast-track pair): sample I/O, instructions, checks, owner, monthly learning', 'Whole tool · Checks'],
    ['Part 3', 'Past-work example', 'Sanitized own record, labelled', 'Deck 10'],
  ];
  return `<h2>Answer sheet — every requirement, one line</h2><p class="sub">Calculated live: change an input anywhere and the numbers here change too.</p>${table(['Part', 'Requirement', 'Answer', 'Where'], rows.map((x) => x.map(esc)))}`; };

V.tests = () => { const res = Tests(Engine);
  const live = [
    ['Every deal structure has payments = 100%', L.structures.every((x) => !Engine.economics(x).errors.some((e) => e.startsWith('Client payments')))],
    ['No partner fee waived', L.structures.every((x) => x.partnerPct >= 0.1)],
    ['Prospecting agent ranks the anchor-style account in tier A', (() => { const o = AGENTS.prospecting.run(); return /^A \| /.test(o.text); })()],
    ['Outreach never invents numbers (EN + TH)', ['EN', 'TH'].every((lg) => { const keep = L.out.lang; L.out.lang = lg; const t = AGENTS.outreach.run().text; L.out.lang = keep; return !/\d+%|THB/.test(t); })],
    ['Proposal agent blocks sending when baseline or data access is missing', (() => { const k = { ...L.prop }; L.prop.baseline = false; const o = AGENTS.proposal.run(); L.prop = k; return /Not ready/.test(o.html); })()],
    ['Weekly tracker plan is feasible or flagged', plan().valid],
    ['Path to 12m: bridge adds up (base + levers = total)', (() => { const x = bridge(); return Math.abs(x.base.bookings + (x.a.bookings - x.base.bookings) + (x.c.bookings - x.a.bookings) + x.bVal - x.total) < 1; })()],
    ['Scorecard: revenue never exceeds bookings', (() => { const x = scorecard(); return x.revTot <= x.book + 1; })()],
    ['Scorecard: signing payment counted as cash, not revenue', (() => { const k = { ...L.score }; L.score.signWeek = 25; const x = scorecard(); L.score = k; return x.revTot === 0 && x.cash !== 0; })()],
    ['Client case: break-even lift exactly pays back year-1 cost', (() => { const x = bcase(); return Math.abs(x.breakEven * x.gpPerPt - x.cost) < 1; })()],
    ['Path to 12m: forecast never exceeds the plan', (() => { const x = bridge(); return x.forecast <= x.total + 1; })()],
    ['Prom flags missing consent and LINE IDs', (() => { const o = AGENTS.ready.run(); return /GAP/.test(o.html); })()],
    ['Tor recommends Stop when there is no lift', (() => { const k = { ...L.readout }; L.readout.tAfter = L.readout.tBefore; L.readout.hAfter = L.readout.hBefore; const o = AGENTS.readout.run(); L.readout = k; return /Stop/.test(o.html); })()],
  ];
  return `<h2>Checks</h2><div class="kpis k2">${kpi('Number tests', res.filter((x) => x.pass).length + ' / ' + res.length, 'every deck figure re-derived', res.every((x) => x.pass) ? 'ok' : 'bad')}${kpi('Live checks', live.filter((x) => x[1]).length + ' / ' + live.length, 'your data and the agents', live.every((x) => x[1]) ? 'ok' : 'warn')}</div>
  ${card('Live checks', table(['Check', 'Result'], live.map(([n, ok]) => [esc(n), badge(ok)])))}${card('Number tests', table(['Group', 'Test', 'Expected', 'Got', ''], res.map((t) => [t.group, esc(t.name), fmtT(t.want), fmtT(t.got), badge(t.pass)])))}`; };
const fmtT = (v) => (typeof v === 'number' ? (Math.abs(v) >= 1000 ? thb(v) : Math.abs(v) < 1 && v !== 0 ? pct(v, 2) : String(Math.round(v * 100) / 100)) : String(v));

// ---------- tour ----------
const TOUR = [
  ['start', 'The goal', 'Act as the Head from day 1: shape an offer, sell it profitably, run the team, leave a reusable asset.', () => 'Sign ' + thb(B().target) + ' in 6 months with a pod of 2 BD, 1 Solution, 0.5 Marketing. Scoring: 40% growth thesis, 30% commercial decisions, 30% team system.'],
  ['deal', 'Decide on the pilot', 'Contribution, upfront cash, exposure before acceptance; accept, renegotiate or decline; two alternatives.', () => { const e = Engine.economics(L.structures[0]); return 'Renegotiate. As offered: ' + pct(e.contributionPct) + ' and ' + thb(e.netPreAcc) + ' of our cash before acceptance. Click Alt A to see the fix.'; }],
  ['deal', 'Answer the discount request', '15% off and a fixed 6-week go-live before discovery.', () => 'Trade scope or timing, never margin and risk together.'],
  ['path', 'Reconcile the target', 'Reconcile THB 12m with the funnel and capacity; what can really close?', () => { const x = bridge(); return recon().qualNeeded + ' qualified deals needed, ' + B().qualified + ' in hand. Today’s capacity: ' + thb(x.base.bookings) + '. Three levers close the gap — more proposals, shorter decisions, ready-to-sell bundles — to ' + thb(x.total) + '. Forecast rises only as each lever is proven.'; }],
  ['funnel', 'Track the funnel weekly', 'Weekly scorecard; growth operating system.', () => 'Plan backwards to calls, then enter each week’s numbers. “Behind” goes to the top of Monday’s review. The scorecard below keeps bookings, revenue, gross profit and cash apart.'],
  ['agents', 'Add extra hands', 'A 3.5-person pod with limited delivery capacity.', () => { const pc = podCapacity(); return 'Three AI workflows (seven proposed AIEM roles) remove the proposal-prep bottleneck and return ~' + n1(pc.saved) + ' hours a week; proposals 1 → ' + pc.propsAfter + ' a week; bookings ' + thb(pc.before) + ' → ' + thb(pc.after) + ' (assumption to prove by day 60). Jenosize’s own pod runs them first — case study #1.'; }],
  ['recipes', 'Reuse what exists', 'Why the offer is repeatable, not bespoke.', () => RECIPES.length + ' offers built from existing Jenosize products, each ending in a recurring product such as an AIEM package.'],
  ['answers', 'See every answer', 'All requirements, one line each.', () => 'Done. The Checks page proves every number.'],
];
function tourBar() {
  if (!L.tour || !L.tour.on) return ''; const i = L.tour.i; const [, title, req, ans] = TOUR[i];
  return `<div class="guide"><div class="gtop"><span class="gstep">Step ${i + 1} of ${TOUR.length}</span><div class="gprog"><span style="width:${Math.round((i + 1) / TOUR.length * 100)}%"></span></div><button data-act="tourend" class="mini">Exit</button></div><h3>${esc(title)}</h3><p><b>What is asked:</b> ${esc(req)}</p><p><b>The answer:</b> ${esc(ans())}</p><div class="row">${i ? '<button data-act="tourprev">← Back</button>' : ''}${i < TOUR.length - 1 ? '<button data-act="tournext" class="run">Next →</button>' : '<button data-act="tourend" class="run">Finish</button>'}</div></div>`;
}

// ---------- actions & render ----------
const ACT = {
  pick: (i) => { L.sel = +i; },
  addWeek: () => { L.weeks.push({ w: 'W' + (L.weeks.length + 1), calls: 0, meetings: 0, discoveries: 0, qualified: 0, proposals: 0, won: 0 }); },
  agent: (k) => { const o = AGENTS[k].run(); L.agentOut[k] = o; },
  ai: (k) => { improveWithAI(k); },
  setkey: () => { const v = ($('#aikey') || {}).value || ''; if (v && !v.startsWith('••')) AIKEY = v.trim(); },
  clearkey: () => { AIKEY = ''; Object.values(L.agentOut).forEach((o) => { delete o.ai; }); },
  tour: () => { L.tour = { on: true, i: 0 }; go(TOUR[0][0]); },
  tournext: () => { L.tour.i = Math.min(TOUR.length - 1, L.tour.i + 1); go(TOUR[L.tour.i][0]); },
  tourprev: () => { L.tour.i = Math.max(0, L.tour.i - 1); go(TOUR[L.tour.i][0]); },
  tourend: () => { L.tour.on = false; },
  reset: async () => { if (await ask('Reset everything to the assignment demo?', '', false)) { L = LITE_SEED(); } },
};
function go(t) { if (cur !== t) location.hash = t; }
function nav() { $('#nav').innerHTML = `<button data-act="tour" class="tourbtn">▶ Tour (5 min)</button>` + TABS.map(([k, l], i) => `<a href="#${k}" class="${k === cur ? 'on' : ''}"><span class="num">${String(i + 1).padStart(2, '0')}</span>${l}</a>`).join('') + `<div class="ng">More</div><a href="growth-command/"><span class="num">↗</span>Growth Command (end to end)</a><a href="full/"><span class="num">↗</span>Full system (15 pages)</a>`; }
function refresh() { const y = window.scrollY; nav(); $('#main').innerHTML = tourBar() + V[cur](); window.scrollTo(0, y); }
function render() { if (!V[cur]) cur = 'start'; nav(); $('#main').innerHTML = tourBar() + V[cur](); window.scrollTo(0, 0); }
window.addEventListener('hashchange', () => { cur = location.hash.slice(1); render(); });
document.addEventListener('change', (e) => {
  const el = e.target; const k = el.dataset.k; if (!k) return; const t = el.dataset.t; let v;
  if (t === 'bool') v = el.checked; else if (t === 'pct') v = parseFloat(el.value) / 100; else if (t === 'num') v = el.value === '' ? '' : parseFloat(el.value); else v = el.value;
  if ((t === 'num' || t === 'pct') && el.value !== '' && !Number.isFinite(v)) { el.classList.add('err'); return; }
  setP(k, v); lsave(); refresh();
});
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (!b) return; const [a, arg] = b.dataset.act.split(':'); if (!ACT[a]) return; Promise.resolve(ACT[a](arg)).then(() => { lsave(); refresh(); }); });
document.addEventListener('DOMContentLoaded', () => { $('#tools').innerHTML = '<button data-act="reset">Reset demo</button>'; render(); });
