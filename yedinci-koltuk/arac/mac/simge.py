"""Uygulama simgesi: ışık alan yedinci koltuk, gravür. Kullanım: python3 simge.py cikti_klasoru"""
import sys, os, struct, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd

K = 2                       # üst örnekleme
N = 1024 * K
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); X = (X + .5) / K; Y = (Y + .5) / K
renk = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, t: a + (b - a) * t[..., None]
bul = lambda g, s: nd.gaussian_filter(g, s * K, mode='nearest', truncate=3.0)

def q(p0, p1, p2, n=40): return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in np.linspace(0, 1, n)]
def maske(noktalar):
    g = Image.new('L', (N, N), 0); ImageDraw.Draw(g).polygon([(x * K, y * K) for x, y in noktalar], fill=255); return np.asarray(g) > 127
def sirt(cx, ust, alt, w):
    """Kaş kemerli koltuk sırtı: uygulamadaki koltukla aynı biçim"""
    h = alt - ust; e = lambda x, y: (cx + x * w, alt - y * h)
    sol = [e(-.47, 0), e(-.50, .74)] + q(e(-.50, .74), e(-.485, .885), e(-.31, .905)) + q(e(-.31, .905), e(-.11, .925), e(0, 1.0))
    return maske(sol + [(2 * cx - x, y) for x, y in sol[::-1]])
def kutu(cx, cy, w, h, r):
    d = np.hypot(np.maximum(np.abs(X - cx) - w / 2 + r, 0), np.maximum(np.abs(Y - cy) - h / 2 + r, 0)) - r; return d
def isikla(H, l=(-.42, -.62, .66)):
    """Yükseklik haritasından ışık (dağınık + parlama)"""
    gy, gx = np.gradient(H * K); n = np.sqrt(gx * gx + gy * gy + 1); l = np.array(l) / np.linalg.norm(l)
    d = (-gx * l[0] - gy * l[1] + l[2]) / n; h = l + np.array([0, 0, 1]); h = h / np.linalg.norm(h); s = np.clip((-gx * h[0] - gy * h[1] + h[2]) / n, 0, 1)
    return np.clip(d, 0, 1), s
def cizgi(faz, kal, yumusak):
    """Eşit aralıklı çizgi; kal 0..1 çizginin kalınlığı"""
    f = np.abs(faz - np.floor(faz) - .5) * 2; f = 1 - f; k = np.clip(kal, 0, 1.06)
    return np.clip((k - f) / yumusak + .5, 0, 1)

def ciz(sade=False):
    """1024 birimlik gövdeyi çizer (yuvarlak kare kesimi sonra). sade: 64 pikselden küçük boylar için"""
    mrk = (512, 452)
    r = np.hypot(X - mrk[0], (Y - mrk[1]) * .96); th = np.arctan2(Y - mrk[1], X - mrk[0])
    z = mix(renk('#8d1f3f'), renk('#4a0d2a'), ss(60, 330, r)); z = mix(z, renk('#1a0614'), ss(280, 600, r))
    # guilloche rozet: iki dalga ailesi birbirini keser
    if not sade:
        for kat, (k, a, ad) in enumerate([(14, 13, 15.5), (14, -13, 15.5), (28, 5, 31)]):
            w = r + a * np.sin(th * k) * ss(80, 420, r) * (1 + r / 520); faz = w / ad; g = ad / 2
            c = cizgi(faz, np.full_like(r, .15 if kat < 2 else .10) * (1.35 - ss(120, 560, r) * .55), 1.1 / g)
            z = mix(z, renk('#f0a0a8' if kat < 2 else '#ffc98a'), c * (.50 - .30 * ss(180, 620, r)))
    # ışık: yukarıdan inen huni ve koltuğun arkasındaki hâle
    huni = np.exp(-((X - 512) / (70 + (Y - 100) * .30)) ** 2 * 1.1) * ss(980, 240, Y) * .34
    z = z + renk('#ffb765') * huni[..., None] * .62 + renk('#ff9a4a') * (np.exp(-(r / 205) ** 2) * .46)[..., None]
    isil = np.zeros_like(z)
    def koltuk(cx, ust, alt, w, ton, ana):
        nonlocal z, isil
        m = sirt(cx, ust, alt, w); d = nd.distance_transform_edt(m).astype(np.float32) / K; ol = w / 312
        golge = bul(m.astype(np.float32), 16 * ol); golge = np.roll(golge, int(14 * K * ol), 0); z = z * (1 - .62 * golge * (~m))[..., None]
        cer = (40 if sade else 27) * ol                  # çerçeve kalınlığı
        Hc = np.sqrt(np.clip(1 - ((d - cer / 2) / (cer / 2)) ** 2, 0, 1)) * cer * .50
        # kapitone döşeme: baklava düzeninde düğmeler
        ic = np.clip(d - cer, 0, None); ad = 62 * ol; u = (X - cx) / ad; v = (Y - ust) / (ad * 1.18)
        a, b = u + v, u - v; fa, fb = np.abs(a - np.round(a)), np.abs(b - np.round(b))
        dik = np.minimum(fa, fb); dug = np.hypot(fa, fb)
        yas = np.sqrt(ss(0, 46 * ol, ic)) * 20 * ol; Hd = yas + (np.abs(np.sin(np.pi * a) * np.sin(np.pi * b)) ** .42 * 21 + ss(.0, .26, dug) * 5) * ol * ss(0, 30 * ol, ic) * (0 if sade else 1)
        ick = d > cer; H = np.where(ick, Hd, Hc); H = bul(H, 1.1 * ol)
        D, P = isikla(H); L = np.where(ick, D ** 1.75 * (.62 if sade else .74) + P ** 30 * (.05 if sade else .34), D ** 1.25 * .95 + P ** 18 * .9)
        dugme = ss(.115, .075, dug) * ss(6, 16, ic / ol) * ick; L = L * (1 - dugme * .5) + dugme * (.42 + .75 * ss(.12, .0, np.hypot(fa - .03, fb + .0))) if not sade else L
        L = L * (1 - .30 * ss(ust + (alt - ust) * .45, alt, Y)) * (1.06 - .18 * ss(0, w * .5, np.abs(X - cx + 30)))
        L = L * np.where((d > cer - 1.6 * ol) & (d < cer + 2.6 * ol), .22, 1) * ton
        if ana: koyu, orta, acik = renk('#5a1c0e'), renk('#eba548'), renk('#fff3cf'); dk, do, da = renk('#430819'), renk('#cc3a52'), renk('#ffc9a0')
        else: koyu, orta, acik = renk('#2a0819'), renk('#a4506c'), renk('#f0b6b8'); dk, do, da = renk('#22061a'), renk('#742544'), renk('#c87a8c')
        def boya(k, o, a): t = mix(np.broadcast_to(k, z.shape), o, ss(.05, .62, L)); return mix(t, a, ss(.60, 1.12, L))
        cerc, dose = boya(koyu, orta, acik), boya(dk, do, da)
        if sade: g = np.where(ick[..., None], dose, cerc)
        else:
            ar = 6.6 * max(ol, .82); fz = (Y + H * 1.05) / ar; fz2 = np.where(ick, fz, (Y * .94 + X * .34 + H * .9) / ar)
            c = cizgi(fz2, .20 + L * .92, 1.0 / (ar / 2)); taban = np.where(ick[..., None], dk * .82, koyu * .9)
            g = mix(taban + np.where(ick[..., None], dose, cerc) * .20, np.where(ick[..., None], dose, cerc) * 1.13, c)
        ke = np.clip(d / 1.1, 0, 1); z = mix(z, g, ke * m)
        if ana: isil += g * (ss(.62, 1.1, L) * m)[..., None]
        return m
    if not sade:
        for cx in (236, 788): koltuk(cx, 372, 860, 214, .62, False)
        sis = ss(250, 60, np.abs(X - 512) * 0 + np.minimum(np.abs(X - 100), np.abs(X - 924)) * 1.0) * .40; z = z * (1 - sis)[..., None]
    if sade: koltuk(512, 170, 800, 420, 1.12, True)
    else: koltuk(512, 186, 730, 316, 1.08, True)
    # kol dayamaları ve minder
    def parca(d, H0, renkler, ton=1., ar=6.6, egim=0., par0=.8):
        nonlocal z, isil
        m = d < 0; e = -d; H = np.sqrt(np.clip(1 - (1 - np.clip(e / H0, 0, 1)) ** 2, 0, 1)) * H0 * .9; D, P = isikla(H); L = (D ** 1.3 * .9 + P ** 20 * par0) * ton
        g0 = bul(m.astype(np.float32), 9); z = z * (1 - .5 * np.roll(g0, 9 * K, 0) * (~m))[..., None]
        t = mix(np.broadcast_to(renkler[0], z.shape), renkler[1], ss(.05, .62, L)); t = mix(t, renkler[2], ss(.62, 1.1, L))
        if sade: g = t
        else: c = cizgi((Y + X * egim + H * .9) / ar, .20 + L * .92, 1.0 / (ar / 2)); g = mix(renkler[0] * .85 + t * .2, t * 1.13, c)
        z = mix(z, g, np.clip(-d / 1.1 + .5, 0, 1)); isil += g * (ss(.66, 1.1, L) * m)[..., None]
    alt = (renk('#5a1c0e'), renk('#eba548'), renk('#fff3cf')); kad = (renk('#430819'), renk('#cc3a52'), renk('#ffc9a0'))
    gen, my, ko = (238, 806, 0) if sade else (176, 716, 0)
    parca(kutu(512, my + 66, gen * 2 - 30, 90, 8), 14, alt, .44)
    parca(kutu(512, my, gen * 2 - 18, 92, 40), 50, kad, .80, par0=.22)
    for y in (-1, 1):
        x0 = 512 + y * (gen + (12 if sade else 6)); parca(kutu(x0, my + 10, 34, 190, 14), 16, alt, .86, egim=.3 * y); parca(kutu(x0, my - 92, 62, 50, 24), 26, alt, 1.06, egim=.25 * y)
    # masa: öndeki yay, üstünde ışık halkası
    mx, ms = 512, (1330 if sade else 1262); R = np.hypot((X - mx) / 1.62, Y - ms); e = (500 if sade else 486) - R; m = e > 0; g0 = bul(m.astype(np.float32), 20)
    z = z * (1 - .72 * np.roll(g0, -10 * K, 0) * (~m))[..., None]
    par = np.exp(-((X - 512) / 250) ** 2) * np.exp(-np.clip(e, 0, None) / 92); L = .16 + par * .95; L = L * (.85 + .15 * np.sin(R * .09 + np.sin(X * .012) * 1.3))
    t = mix(np.broadcast_to(renk('#2c0a12'), z.shape), renk('#c4663f'), ss(.08, .7, L)); t = mix(t, renk('#ffe3b4'), ss(.62, 1.08, L))
    if sade: g = t
    else: c = cizgi((R + 3 * np.sin(X * .013) + 1.5 * np.sin(X * .031)) / 7.0, .16 + L * .9, 1.0 / 3.5); g = mix(renk('#1c060d') + t * .16, t * 1.1, c)
    z = mix(z, g, np.clip(e / 1.2, 0, 1)); kn = np.exp(-(np.abs(e - 5) / 4.2) ** 2) * (.30 + .85 * np.exp(-((X - 512) / 270) ** 2)); z = z + renk('#ffd28a') * kn[..., None]; isil += renk('#ffc070') * (kn * .9)[..., None]
    hk = np.exp(-(np.abs(e - 58) / 2.4) ** 2) * np.exp(-((X - 512) / 300) ** 2) * .8; z = z + renk('#ffcf86') * hk[..., None]
    # hâle: parlak çizgiler çevresine taşar
    for s, k in ((5, .20), (20, .22), (60, .22)): z = z + np.stack([bul(isil[..., i], s) for i in range(3)], -1) * k
    if not sade:  # ışıkta yüzen tozlar
        rs = np.random.RandomState(7)
        for _ in range(26):
            x, y, b = rs.normal(512, 150), rs.uniform(130, 560), rs.uniform(.7, 1.9); a = np.exp(-(np.hypot(X - x, Y - y) / b) ** 2) * rs.uniform(.25, .8); z = z + renk('#ffe2ae') * a[..., None]
    return np.clip(z, 0, 1)

def govde(z, boy=824, us=5.0):
    """Mac simgesi: sürekli köşeli kare, ince ışıklı kenar, altında gölge"""
    a = boy / 2; dx, dy = np.abs(X - 512) / a, np.abs(Y - 512) / a; rr = 185.4 / a
    k = np.maximum(dx, 1 - 1.528665 * rr) - (1 - 1.528665 * rr); l = np.maximum(dy, 1 - 1.528665 * rr) - (1 - 1.528665 * rr); q0 = 1.528665 * rr
    d = np.maximum(np.maximum(dx, dy) - 1, ((k / q0) ** 3.3 + (l / q0) ** 3.3) ** (1 / 3.3) * q0 - q0) * a; al = np.clip(.5 - d * K / 1.0, 0, 1)
    kenar = np.exp(-((d + 2.2) / 2.0) ** 2); ust = ss(620, 110, Y); z = z + renk('#ffd9b0') * (kenar * (.16 + .50 * ust))[..., None]; z = z * (1 - .5 * ss(-26, 0, d) * ss(420, 900, Y))[..., None]
    g = bul(np.roll(al, 11 * K, 0), 13) * .46; A = al + g * (1 - al); C = np.clip(z, 0, 1) * (al / np.maximum(A, 1e-5))[..., None]
    return Image.fromarray((np.dstack([C, A]) * 255 + .5).astype(np.uint8), 'RGBA')

def kucult(im, n):
    a = np.asarray(im).astype(np.float32) / 255; a[..., :3] *= a[..., 3:]; k = [Image.fromarray(a[..., i]).resize((n, n), Image.LANCZOS if n > 64 else Image.BOX) for i in range(4)]
    b = np.clip(np.stack([np.asarray(t) for t in k], -1), 0, 1); b[..., :3] = np.clip(b[..., :3] / np.maximum(b[..., 3:], 1e-4), 0, 1); return Image.fromarray((b * 255 + .5).astype(np.uint8), 'RGBA')

def kos(k):
    """is32 / il32 için bayt dizisi sıkıştırma"""
    c, i, n = bytearray(), 0, len(k)
    while i < n:
        j = i
        while j < n and k[j] == k[i] and j - i < 130: j += 1
        if j - i >= 3: c += bytes([j - i + 125, k[i]]); i = j; continue
        b = i
        while i < n and i - b < 128 and not (i + 2 < n and k[i] == k[i + 1] == k[i + 2]): i += 1
        c += bytes([i - b - 1]) + k[b:i]
    return bytes(c)
def icns(c, cikti):
    p = []
    for n, t, m in ((16, b'is32', b's8mk'), (32, b'il32', b'l8mk')):
        a = np.asarray(Image.open(f'{c}/s{n}.png').convert('RGBA')); p += [(t, b''.join(kos(a[..., i].tobytes()) for i in range(3))), (m, a[..., 3].tobytes())]
    for t, n in ((b'ic11', 32), (b'ic12', 64), (b'ic07', 128), (b'ic13', 256), (b'ic08', 256), (b'ic14', 512), (b'ic09', 512), (b'ic10', 1024)): p.append((t, open(f'{c}/s{n}.png', 'rb').read()))
    g = b''.join(t + struct.pack('>I', len(v) + 8) + v for t, v in p); open(cikti, 'wb').write(b'icns' + struct.pack('>I', len(g) + 8) + g)

if __name__ == '__main__':
    c = sys.argv[1]; os.makedirs(c, exist_ok=True); yalniz = sys.argv[2:] or ['buyuk', 'kucuk']
    if 'buyuk' in yalniz: b = govde(ciz()); [kucult(b, n).save(f'{c}/s{n}.png') for n in (1024, 512, 256, 128)]
    if 'kucuk' in yalniz: s = govde(ciz(True)); [kucult(s, n).save(f'{c}/s{n}.png') for n in (64, 32, 16)]
    if 'icns' in yalniz: icns(c, f'{c}/koltuk.icns')
    if 'tiff' in yalniz:                                  # tek dosyada 1x ve 2x: Finder ekrana göre seçer
        b = Image.open(f'{c}/arka2x.png').convert('RGB'); a = b.resize((b.width // 2, b.height // 2), Image.LANCZOS); b.encoderinfo = {'dpi': (144, 144), 'compression': 'tiff_lzw'}; a.save(f'{c}/arka.tiff', save_all=True, append_images=[b], dpi=(72, 72), compression='tiff_lzw')
