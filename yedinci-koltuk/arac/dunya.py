# Küre dokusu: R kıyıya uzaklık (işaretli, karekök ölçekli), G ülke sınırına uzaklık, B şehir ışıkları
import json, numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
W, H, K = 4096, 2048, 2
d = json.load(open('.gecici/dunya.json'))
im = Image.new('L', (W*K, H*K), 0); c = ImageDraw.Draw(im)
xy = lambda p: ((p[0]+180)/360*W*K, (90-p[1])/180*H*K)
def ac(h):
    # ±180 boylamını geçen halkaları kesintisiz hâle getir; kutbu saran halkayı kutuptan kapat
    o = [list(h[0])]
    for p in h[1:]:
        x = p[0]
        while x - o[-1][0] > 180: x -= 360
        while x - o[-1][0] < -180: x += 360
        o.append([x, p[1]])
    if abs(o[-1][0]-o[0][0]) > 180:
        k = -90 if np.mean([q[1] for q in o]) < 0 else 90; o += [[o[-1][0], k], [o[0][0], k]]
    return o
for halkalar in d['halka']:
    for i, h in enumerate(halkalar):
        q = ac(h)
        for kay in (-360, 0, 360): c.polygon([xy((a+kay, b)) for a, b in q], fill=0 if i else 255)
kara = np.asarray(im.resize((W, H), Image.BOX), float)/255
def bol(cizgiler, adim=.04):
    out = []
    for l in cizgiler:
        a = np.array(l, float)
        for p, q in zip(a[:-1], a[1:]):
            if abs(q[0]-p[0]) > 180: continue
            n = max(1, int(np.hypot(*(q-p))/adim)); t = np.linspace(0, 1, n, endpoint=False)[:, None]; out.append(p+(q-p)*t)
    return np.concatenate(out)
def v(ll):
    lo, la = np.radians(ll[..., 0]), np.radians(ll[..., 1]); return np.stack([np.cos(la)*np.cos(lo), np.cos(la)*np.sin(lo), np.sin(la)], -1)
kiyi = bol([h for hh in d['halka'] for h in hh]); kiyi = kiyi[(np.abs(kiyi[:, 0]) < 179.9) & (kiyi[:, 1] > -89.5)]
sinir = bol(d['sinir'])
lon = (np.arange(W)+.5)/W*360-180; lat = 90-(np.arange(H)+.5)/H*180
P = v(np.stack(np.meshgrid(lon, lat), -1)).reshape(-1, 3)
uz = lambda pts: np.degrees(2*np.arcsin(np.clip(cKDTree(v(pts)).query(P, workers=-1)[0]/2, 0, 1))).reshape(H, W)
dk, ds = uz(kiyi), uz(sinir)
isaret = np.where(kara > .5, 1, -1)
R = 127.5 + 127.5*isaret*np.sqrt(np.clip(dk/9, 0, 1))
G = 255*np.sqrt(np.clip(ds/4, 0, 1))
B = np.zeros((H, W)); s = np.array(d['sehir'])
for lo, la, n in s:
    x, y = (lo+180)/360*W, (90-la)/180*H; g = min(1, .07+(np.log10(n)-4.1)*.27); r = .95+max(0, np.log10(n)-5.2)*.85; q = int(r*3)+1
    X, Y = np.arange(int(x)-q, int(x)+q+1), np.arange(max(0, int(y)-q), min(H, int(y)+q+1)); xx, yy = np.meshgrid(X, Y); kx = max(.25, np.cos(np.radians(la)))
    B[np.ix_(Y, X % W)] += g*np.exp(-(((xx+.5-x)*kx)**2+(yy+.5-y)**2)/(2*r*r*.36))
B = 255*(1-np.exp(-B*.8))
Image.fromarray(np.stack([R, G, B], -1).round().astype('uint8')).save('varlik/dunya.png', optimize=True)
print('tamam', kara.mean().round(3), (B > 20).mean().round(4))
