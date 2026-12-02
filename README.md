# Deal Desk — Solution Consulting Prototype

A small working tool built for the Jenosize *Head of Business Growth Architect & Solution Consulting* test assignment.

**Live:** https://bmytm.github.io/growth-pod-os/ · **Growth Command (end to end):** https://bmytm.github.io/growth-pod-os/growth-command/ · **Full system:** https://bmytm.github.io/growth-pod-os/full/

Fictional assignment inputs only. Sample accounts are invented. No backend: data stays in the viewer's browser.

## Start with the tour (5 minutes)
Press **▶ Tour**. Eight steps show what the brief asks, where to look, and the live answer.

## Pages
| Page | What it does |
|---|---|
| Deal check | Tests the pilot and the alternatives: margin vs the 35% rule, cash before acceptance, the discount request — in plain words |
| Client case | The client’s business case: break-even lift in 30-day repeat, extra gross profit, return and payback on year-1 cost, with a sensitivity table — illustrative numbers the client replaces in the Retail Growth X-Ray |
| Path to 12m | What THB 12m requires, where today’s capacity stops (THB 4m), and three levers that close the gap — more proposals (agents), faster delivery (shorter cycle), ready-to-sell bundles — with proof tracked by day 60; forecast rises only when a lever is proven |
| Funnel & tracking | Reality check on THB 12m, plans backwards from target to weekly calls, meetings and discoveries (conversion rates editable), then tracks each week against plan |
| Agent pod | Enterprise Sales Pack: five proposed AIEM roles for consultative B2B selling — Scout (account intelligence), Kla (outbound, Thai/English), Jai (discovery copilot), Plan (proposal & SOW), Kom (deal desk, delivery hours, forecast) — plus the Fast-track pair for delivery: Prom (client data readiness on day 1) and Tor (pilot readout and expansion case) |
| Reusable solutions | Eight offers built from Jenosize products (Growth Cloud, AIEM roles, HappyWork, SaleSync, Retail Media Growth), each ending in a recurring product |
| Answer sheet | Every requirement, one line, live |
| Checks | 57 number tests + live checks on data and agents |

## Growth Command (end to end)
Seven screens on one fictional dataset: Signals → Account map (buying committee) → Engage (GTM activities, budget, cost per opportunity) → Pipeline (stage evidence, stale deals, three forecast views) → Deal (links to the Deal Desk) → Handover & expand (PM-accepted packet) → Weekly review (CEO one-page: activity, bookings, revenue, gross profit, cash; partner attribution counted once). Follow Retail Group A from first signal to CEO review. Rebuild: `python3 build_gc.py`.

## Agents
Agents run on built-in playbooks and rules, so they work for anyone with no setup. Optional **Live AI**: paste your own Claude API key (kept in the tab's memory only, never saved) to have Claude polish a draft. Every AI draft sits next to the template and is checked for numbers that weren't in it.

## Ownership
Version 1.0 · Owner: Head of Solution Consulting · Deputy: Solution consultant · reviewed monthly from win/loss reasons.

## Disclosure
Jenosize product names come from https://www.jenosize.com/ (read 30 Nov 2026); capabilities not stated there are marked "to confirm". Claude (Anthropic) helped write the code; every number is re-checked on the Checks page.

## Rebuild
`python3 build_lite.py index.html` (Deal Desk) · `python3 build.py` (full system → full/index.html)
