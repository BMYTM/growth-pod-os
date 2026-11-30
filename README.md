# Growth Pod OS — Solution Consulting Prototype

A lightweight prototype for a solution-consulting growth pod, built for the Jenosize *Head of Business Growth Architect & Solution Consulting* test assignment.

**Fictional assignment inputs only. No client data. No backend: data stays in the viewer's browser. Agents are rule-based (no AI model runs at runtime).**

## Open it
- Live: `https://<your-github-user>.github.io/<repo-name>/`
- Offline: download `index.html` and open it in any browser.

## Guided tour
Press **▶ Guided tour** (top of the menu). The portal narrates the assignment in 18 steps: what is asked, which page answers it, what to do there, and the live answer. Some steps have a check that passes only when you do the step. The tour ends with an **Answer sheet**: every requirement and its answer on one page, generated live from the data.

Every page also has a **How this page works** panel: purpose, steps, and what good looks like.

## Try it in 2 minutes
1. **Deal economics:** see why the pilot is renegotiated, week by week, in plain words.
2. **Reverse planner:** change the target or any conversion rate and watch the required calls, meetings (MQL) and discoveries (SQL) move.
3. **Agents:** run the Deal Desk and Capacity Planner agents on the case.
4. **Validation tests:** 52 engine tests re-derive every number in the deck, plus live checks on your data.

## Modules
| # | Module | What it answers |
|---|---|---|
| 00 | Start here | Requirement → module map, how to use, version owner, AI disclosure |
| 01 | Offer map | Jenosize's public offerings and one packaged offer per sector (repeatability) |
| 02 | Growth architecture | Sector priority scoring, ICPs, buyer problems, hypothesis vs validated demand, account plans, 30/60/90 GTM portfolio with budget check |
| 03 | Discovery & blueprint | Buying committee, 5 questions, evidence that changes the decision, blueprint, capability streams, build/buy/integrate scoring, phased scope, qualification |
| 04 | Pipeline OS | Stage evidence (no skipping), CRM hygiene, unweighted / weighted / committed forecast, disqualification and win/loss log |
| 05 | Reverse planner | Target + timeframe → deals → qualified → SQL → MQL → calls, configurable conversion rates, capacity check |
| 06 | Scenario lab | Brief's funnel reconciled; 90/120/150-day capacity test; levers |
| 07 | Deal economics | Contribution, guardrail, cash exposure, weekly cash story, 4 structures, discount response |
| 08 | 30/60/90 tracker | Milestones that only count with evidence + system checks; pipeline, signed value, margin, cash, forecast quality, handover quality, asset adoption |
| 09 | Evidence vault | Before/after evidence labelled sanitized / to collect / illustrative; partner attribution without double counting |
| 10 | Agents | 7 rule-based agents mapped to JD lines and pod roles |
| 11 | Team OS & handover | Weekly rhythm, roles, rainmaker coaching, absence cover, partner co-sell rules, 7-field handover |
| 12 | Weekly scorecard | Activity, bookings, recognized revenue, gross profit, cash kept separate |
| 13 | Validation tests | Engine tests + live data checks |
| 14 | Answer sheet | Every requirement with its live answer, one line each |

## Instructions for a colleague
- Blue-bordered fields are inputs; everything else is calculated.
- **Export** saves your data as JSON; **Import** loads it; **Reset demo** returns to the assignment case.
- Monthly: the version owner reviews the win/loss log and evidence vault, updates default rates/weights, and bumps the version.

## Version and ownership
- Version 1.0 · Owner: Head of Business Growth Architect & Solution Consulting · Deputy: Solution Consultant
- Sources: assignment brief (fictional inputs); Jenosize offerings from https://www.jenosize.com/ (read 30 Nov 2026)
- AI disclosure: Claude (Anthropic) helped write code and wording. All formulas are verified by the built-in test suite against hand calculations (deck Appendix A).

## Publish on GitHub Pages
1. Create a public repository (e.g. `growth-pod-os`).
2. Upload `index.html` and `README.md` (the `src/` folder and `build.py` are optional — they rebuild `index.html`).
3. Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.
4. After about a minute the site is live at `https://<user>.github.io/growth-pod-os/`. Open it once in a private window to check.

## Rebuild from source
```
python3 build.py   # writes dist/index.html from src/
node -e "const E=require('./src/engine.js');const T=require('./src/tests.js');console.log(T(E).filter(t=>!t.pass).length+' failed')"
```
