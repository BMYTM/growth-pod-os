"""Bundle Growth Command (end-to-end portal) into growth-command/index.html."""
import pathlib
root = pathlib.Path(__file__).parent; src = root / "src"
css = (src / "style.css").read_text() + """
.grid2 .card{margin:0}.card{margin-bottom:16px}
.tag.bad{background:var(--bad-soft);color:var(--bad)}.tag.warn{background:var(--warn-soft);color:var(--warn)}.tag.mut{background:#ECEAE3;color:#6B7486}.tag.acc{background:var(--accent-soft);color:var(--accent)}
.why{background:#fff;border:1px dashed #B9B3A6;border-radius:10px;padding:10px 14px;font-size:14px;color:var(--ink);margin:4px 0 16px}
.loop{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:14px 0 18px}.loop b{color:var(--accent)}
.loop .step{display:flex;gap:6px;align-items:center;background:var(--ink);color:#F7F6F2;text-decoration:none;padding:8px 12px;border-radius:10px;font-weight:600;font-size:14px}
.loop .step span{background:#F0A46C;color:var(--ink);border-radius:50%;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-size:12px}
a.btn{display:inline-block;background:var(--ink);color:#fff;padding:8px 14px;border-radius:8px;text-decoration:none;font-weight:600}
table th{text-align:left;background:#EEF1F7;color:var(--ink);padding:7px 8px;font-size:13px}table td{padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}
button[disabled]{opacity:.5;cursor:not-allowed}
"""
js = (src / "gc.js").read_text()
out = root / "growth-command" / "index.html"; out.parent.mkdir(exist_ok=True)
out.write_text(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Growth Command — end-to-end growth operating portal</title>
<meta name="description" content="Signals to CEO review in one view: account map, GTM activities, pipeline evidence, deal, handover and weekly review. Fictional data only.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;600;700&display=swap">
<style>{css}</style></head><body><div class="wrap">
<aside><div class="brand">Growth Command</div><div class="by">v1.0 · by Boonchoo Malhotra</div><nav id="nav"></nav><div id="tools"><button data-act="reset">Reset demo</button></div></aside>
<main><div id="main"></div><footer>Fictional data only: every account, person and number is invented to match the Jenosize assignment · No backend: changes stay in your browser · Companion to the Deal Desk</footer></main>
</div><script>
{js}
</script></body></html>
""")
print("built", out)
