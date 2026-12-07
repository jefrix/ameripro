#!/usr/bin/env python3
"""Build pumptruck/index.html from pumptruck/SOP.md.

Run after editing the SOP text:  python3 scripts/build-pumptruck.py
Needs: pip install markdown-it-py
"""
import re, html, pathlib
from markdown_it import MarkdownIt

root = pathlib.Path(__file__).resolve().parent.parent / 'pumptruck'
md_text = (root / 'SOP.md').read_text(encoding='utf-8')
md_text = md_text.replace('- [ ] ', '- ☐ ')
md = MarkdownIt('commonmark').enable('table')
body = md.render(md_text)

# anchors on h2 + jump nav
nav = []
def h2(m):
    title = re.sub('<[^>]+>', '', m.group(1))
    num = title.split('.')[0].strip()
    slug = 's' + num
    short = title.split('.', 1)[1].strip() if '.' in title else title
    nav.append((slug, num, short))
    return f'<h2 id="{slug}">{m.group(1)}</h2>'
body = re.sub(r'<h2>(.*?)</h2>', h2, body)
body = body.replace('<table>', '<div class="tbl"><table>').replace('</table>', '</table></div>')
body = body.replace('<li>☐ ', '<li class="chk">')
# split into <section>s per h2
parts = re.split(r'(?=<h2 id=)', body)
body = ''.join(f'<section class="sop-sec">{p}</section>' if p.startswith('<h2') else p for p in parts)
nav_html = ''.join(f'<a href="#{s}"><b>{n}</b> {html.escape(t)}</a>' for s, n, t in nav)

page = (root / 'page-template.html').read_text(encoding='utf-8')
page = page.replace('<!--SOP-NAV-->', nav_html).replace('<!--SOP-BODY-->', body)
(root / 'index.html').write_text(page, encoding='utf-8')
print('wrote', root / 'index.html', len(page), 'bytes;', len(nav), 'sections')
