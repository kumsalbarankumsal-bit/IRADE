# Vize resimleri: film karelerinden (arayüzsüz) kesit alır, varlik/vize/*.webp ve src/ui/vizeresim.js yazar.
# python3 arac/vizeler.py  ·  SEC: kod -> (kaynak kare, kesitin dikey ortası 0..1, büyütme, yatay orta 0..1)
import json, os, sys
from PIL import Image
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G, V = os.path.join(KOK, '.gecici'), os.path.join(KOK, 'varlik', 'vize')
SEC = json.load(open(os.path.join(KOK, 'arac', 'vizeler.json'), encoding='utf8'))
W, H = 820, 297

def kes(yol, cy=.5, buyut=1.0, cx=.5):
    r = Image.open(yol).convert('RGB'); w, h = r.size
    kw = w / buyut; kh = kw * H / W
    if kh > h: kh = h; kw = kh * W / H
    x = min(max(0, cx * w - kw / 2), w - kw); y = min(max(0, cy * h - kh / 2), h - kh)
    return r.resize((W, H), Image.LANCZOS, box=(x, y, x + kw, y + kh))

ad = lambda k: k.replace('.', '') if k[0] != 'k' else 'kasa' + ('' if k == 'k0' else k[1:])
eksik = []
for k, s in SEC.items():
    hedef = os.path.join(V, ad(k) + '.webp')
    if not s: continue
    yol = os.path.join(G, s[0])
    if not os.path.exists(yol):
        if not os.path.exists(hedef): eksik.append(k)
        continue
    kes(yol, *s[1:]).save(hedef, quality=82, method=6)
L = [k for k in SEC if os.path.exists(os.path.join(V, ad(k) + '.webp'))]
d = lambda k: 'k' + (k[1:] if k[0] == 'k' else k.replace('.', '_'))
with open(os.path.join(KOK, 'src', 'ui', 'vizeresim.js'), 'w', encoding='utf8') as f:
    f.write('// Vize resimleri. Bu dosyayı arac/vizeler.py yazar.\n')
    for k in L: f.write(f"import {d(k)} from '../../varlik/vize/{ad(k)}.webp';\n")
    f.write('export const RES = {' + ', '.join(f"'{k}': {d(k)}" for k in L) + '};\n')
print(len(L), 'resim', 'eksik: ' + ' '.join(eksik) if eksik else 'tamam')
