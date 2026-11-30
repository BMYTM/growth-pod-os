"""Bundle src/ into the full system at full/index.html (works offline and on GitHub Pages)."""
import pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
css = (src / "style.css").read_text()
js = "\n".join((src / f).read_text() for f in ["engine.js", "tests.js", "data.js", "app.js", "guide.js"])
html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Growth Pod OS — Solution Consulting Prototype</title>
<meta name="description" content="Lightweight prototype for a solution-consulting growth pod: offer map, growth architecture, pipeline OS, reverse planner, deal economics, 30/60/90 tracker, agents and validation tests. Fictional inputs only.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;600;700&display=swap">
<style>{css}</style>
</head>
<body>
<div class="wrap">
<aside><div class="brand">Growth Pod OS</div><div class="by">v1.0 · prototype by Boonchoo Malhotra</div><nav id="nav"></nav><div id="tools"></div></aside>
<main><div id="main"></div><footer>Fictional assignment inputs only · No client data · Data stays in your browser · Rule-based agents, no AI model at runtime</footer></main>
</div>
<script>
{js}
</script>
</body>
</html>
"""
(root / "full").mkdir(exist_ok=True)
(root / "full" / "index.html").write_text(html)
print("built", len(html), "bytes")
