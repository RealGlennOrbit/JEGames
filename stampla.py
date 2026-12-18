#!/usr/bin/env python3
"""Kör efter varje ändring av vakt.js eller spel.js: python3 stampla.py
Sätter ?v=<kontrollsumma> på länkarna, så att webbläsarna hämtar de nya filerna i stället för gamla sparade kopior."""
import hashlib, pathlib, re
rot = pathlib.Path(__file__).parent
v = lambda f: hashlib.sha1((rot / f).read_bytes()).hexdigest()[:8]
VAKT, SPEL = v('vakt.js'), v('spel.js')
def stampla(p, byt):
    s = p.read_text(encoding='utf-8'); n = s
    for fil, ver in byt: n = re.sub(r'(src="(?:\.\./\.\./)?' + re.escape(fil) + r')(\?v=[0-9a-f]+)?"', r'\1?v=' + ver + '"', n)
    if n != s: p.write_text(n, encoding='utf-8'); print('uppdaterad:', p.relative_to(rot))
stampla(rot / 'index.html', [('vakt.js', VAKT), ('spel.js', SPEL)])
for p in sorted((rot / 'spel').glob('*/index.html')): stampla(p, [('vakt.js', VAKT)])
s = (rot / 'index.html').read_text(encoding='utf-8')
assert f'vakt.js?v={VAKT}' in s and f'spel.js?v={SPEL}' in s
