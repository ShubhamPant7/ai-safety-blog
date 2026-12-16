"""Build the journal with Python 3.9+ or serve it locally with --serve."""
from html import escape
from http.server import SimpleHTTPRequestHandler, HTTPServer
from pathlib import Path
import re
import shutil
import sys

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
NAME = "Open Questions"
INTRO = "Two friends writing about AI safety, the research we’re reading, and where we disagree."


def markdown(body):
    """Small Markdown subset for trusted local posts."""
    for block in re.split(r"\n\s*\n", body.strip()):
        block = escape(block.strip())
        block = re.sub(r'\[([^\]]+)\]\((https?://[^\s)]+)\)', r'<a href="\2">\1</a>', block)
        block = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', block)
        block = re.sub(r'\*(.+?)\*', r'<em>\1</em>', block)
        if block.startswith("## "):
            yield f"<h2>{block[3:]}</h2>"
        elif block.startswith("- "):
            yield "<ul>" + "".join(f"<li>{line[2:]}</li>" for line in block.splitlines()) + "</ul>"
        else:
            yield f"<p>{block}</p>"


def page(title, content, active="Essays"):
    nav = "".join(
        f'<a href="{link}" class="{"active" if label == active else ""}">{label}</a>'
        for label, link in [("Essays", "index.html"), ("About", "about.html")]
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · {escape(NAME)}</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header><a class="brand" href="index.html"><i></i>{escape(NAME)}</a><nav>{nav}</nav></header>
<main>{content}</main>
<footer>{escape(NAME)}<a href="#">Back to top ↑</a></footer>
</body></html>"""


def build():
    OUT.mkdir(exist_ok=True)
    for asset in (ROOT / "assets").iterdir():
        if asset.is_file():
            shutil.copy(asset, OUT)
    rows = []
    pages = {}
    for post in sorted((ROOT / "posts").glob("*.md"), reverse=True):
        if post.name.startswith("_"):
            continue
        if not re.fullmatch(r'\d{4}-\d\d-\d\d-[a-z0-9-]+\.md', post.name):
            raise ValueError(f"Use YYYY-MM-DD-short-title.md for {post.name}")
        heading, byline, body = post.read_text(encoding="utf8").split("\n", 2)
        title = escape(heading.removeprefix("# "))
        author = escape(byline)
        date = post.name[:10]
        link = post.stem + ".html"
        rows.append(f"""<a class="row" href="{link}">
        <time>{date}</time><h3>{title}</h3><span>{author}</span><b>↗</b></a>""")
        pages[link] = page(title, f"""<article><a href="index.html">← All essays</a>
        <h1>{title}</h1><small>{date} &nbsp; · &nbsp; {author}</small>
        {''.join(markdown(body))}</article>""")
    pages["index.html"] = page("Essays", f"""
    <section class="hero"><div><h1>{escape(NAME)}</h1><p>{escape(INTRO)}</p></div>
    <canvas aria-hidden="true"></canvas></section>
    <h2 class="label">Latest essays</h2>{''.join(rows)}
    <script src="landscape.js"></script>""")
    about = (ROOT / "about.md").read_text(encoding="utf8")
    pages["about.html"] = page("About", f'<article><h1>About us</h1>{"".join(markdown(about))}</article>', "About")
    for filename, html in pages.items():
        (OUT / filename).write_text(html, encoding="utf8")
    for old in OUT.glob("*.html"):
        if old.name not in pages:
            old.unlink()


class Preview(SimpleHTTPRequestHandler):
    def do_GET(self):
        build()
        super().do_GET()


if __name__ == "__main__":
    build()
    if "--serve" in sys.argv:
        with HTTPServer(("127.0.0.1", 8000), Preview) as server:
            print("Preview at http://127.0.0.1:8000", flush=True)
            server.serve_forever()
