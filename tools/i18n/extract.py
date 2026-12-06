"""Collect every translatable string from the key pages into segments.json."""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *

root = sys.argv[1] if len(sys.argv) > 1 else '.'
segs = {}
for p in ALL_PAGES:
    html = open(os.path.join(root, page_file(p)), encoding='utf-8').read()
    html = re.sub(r'<li class="lang-li">.*?</details></li>', '', html, flags=re.S)  # language menu is not translated
    soup = soup_of(html)
    for kind, node in segments(soup):
        src = inner(node) if kind == 'html' else str(node)
        if src.strip():
            tpl, _ = to_template(src)
            segs.setdefault(sid(tpl), tpl)
    for el, a in attr_targets(soup):
        v = el.string if a == '#string' else el.get(a)
        v = re.sub(r'\s+', ' ', v).strip()
        segs.setdefault(sid(v), v)
    if p in PARTIAL:  # structured data of single-language pages
        for sc in soup.find_all('script', type='application/ld+json'):
            for v in jsonld_strings(json.loads(sc.string)):
                segs.setdefault(sid(v), v.strip())
json.dump(segs, open(os.path.join(os.path.dirname(__file__), 'segments.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
words = sum(len(re.sub(r'<[^>]+>', ' ', s).split()) for s in segs.values())
print(len(segs), 'segments,', words, 'words')
