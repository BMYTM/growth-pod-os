"""Bundle the Deal Desk (submission version) into one self-contained index.html."""
import pathlib, sys
root = pathlib.Path(__file__).parent; src = root / "src"
css = (src / "style.css").read_text() + """
pre{white-space:pre-wrap;font:inherit;font-size:14px;margin:6px 0 0;color:var(--ink)}
.doc{margin-bottom:10px}.doc .subj{font-weight:600;margin:4px 0 0;color:var(--ink)}.doc.ai{border-color:#9DB4E8;background:#F4F7FF}
.bar{display:inline-block;height:12px;background:var(--ink);border-radius:3px;vertical-align:middle}
details>summary{cursor:pointer;font-weight:600;color:var(--ink);margin:6px 0}
textarea{font:inherit;width:100%;border:1.5px solid #9DB4E8;border-radius:6px;padding:6px}
"""
js = "\n".join((src / f).read_text() for f in ["engine.js", "tests.js", "data.js", "lite-data.js", "lite.js"])
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / "dist-lite" / "index.html"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Deal Desk — Solution Consulting Prototype</title>
<meta name="description" content="Deal Desk: deal check, funnel tracking, a 5-agent BD pod and reusable solutions for a solution-consulting pod. Fictional inputs only.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;600;700&display=swap">
<style>{css}</style></head><body><div class="wrap">
<aside><div class="brand">Deal Desk</div><div class="by">v1.0 · by Boonchoo Malhotra</div><nav id="nav"></nav><div id="tools"></div></aside>
<main><div id="main"></div><footer>Fictional assignment inputs · Sample accounts invented · Data stays in your browser · Agents run on built-in playbooks; Live AI only with your own key</footer></main>
</div><script>
{js}
</script></body></html>
""")
print("built", out)
