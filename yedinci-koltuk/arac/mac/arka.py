"""DMG penceresinin zemini (yazısız çizim). Kullanım: python3 arka.py cikti.png"""
import sys, numpy as np
from PIL import Image
sys.argv, cik = [sys.argv[0]], sys.argv[1]
import importlib.util, os
s = importlib.util.spec_from_file_location('simge', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'simge.py')); G = importlib.util.module_from_spec(s); s.loader.exec_module(G)
from scipy import ndimage as nd
renk, ss, mix, cizgi, isikla = G.renk, G.ss, G.mix, G.cizgi, G.isikla
W, H, K, U = 840, 600, 2, 2                                 # 1x boy, retina katı, üst örnekleme
Y, X = np.mgrid[0:H * K * U, 0:W * K * U].astype(np.float32); X = (X + .5) / (K * U); Y = (Y + .5) / (K * U); O = K * U
bul = lambda g, s: nd.gaussian_filter(g, s * O, mode='nearest', truncate=3.0)
A, B = (218, 214), (582, 214)                               # iki simgenin ortası
ra, rb = np.hypot(X - A[0], Y - A[1]), np.hypot(X - B[0], Y - B[1]); ta, tb = np.arctan2(Y - A[1], X - A[0]), np.arctan2(Y - B[1], X - B[0])
m = np.hypot((X - 400) / 1.5, Y - 230)
z = mix(renk('#5d1330'), renk('#2c0a20'), ss(60, 260, m)); z = mix(z, renk('#12050f'), ss(200, 420, m))
for r, t, k in ((ra, ta, 16), (rb, tb, 16)):                 # iki rozet birbirini keser
    for y in (1, -1):
        w = r + y * 6.5 * np.sin(t * k) * ss(50, 190, r) * (1 + r / 300); z = mix(z, renk('#f0a0a8'), cizgi(w / 8.6, np.full_like(r, .15), 1 / (4.3 * 1.6)) * (.34 - .27 * ss(70, 330, r)))
z = z + renk('#ff9a4a') * (np.exp(-(ra / 120) ** 2) * .40)[..., None] + renk('#ffb765') * (np.exp(-(rb / 120) ** 2) * .24)[..., None]
# uçuş yolu: altın kesik çizgi, ucunda ok
t = np.linspace(0, 1, 900); px = A[0] + 82 + (B[0] - A[0] - 164) * t; py = A[1] - 14 - np.sin(np.pi * t) * 58
uz = np.concatenate([[0], np.cumsum(np.hypot(np.diff(px), np.diff(py)))]); from scipy.spatial import cKDTree
kut = (X > A[0] + 60) & (X < B[0] - 60) & (Y > 100) & (Y < 260); d = np.full_like(X, 99); u = np.zeros_like(X); q, i = cKDTree(np.c_[px, py]).query(np.c_[X[kut], Y[kut]]); d[kut], u[kut] = q, uz[i]
son = uz[-1]; kes = ss(.0, .10, np.abs((u / 13) % 1 - .5) - .16) * (u < son - 15); yol = np.clip((1.75 - d) * O / 2 + .5, 0, 1) * (1 - kes) * (u < son - 13)
yn = np.array([px[-1] - px[-30], py[-1] - py[-30]]); yn /= np.linalg.norm(yn); ox, oy = X - px[-1], Y - py[-1]; ile, yan = ox * yn[0] + oy * yn[1], -ox * yn[1] + oy * yn[0]
ok = np.clip((-ile * .52 - np.abs(yan)) * O + .5, 0, 1) * np.clip((ile + 19 - np.abs(yan) * .35) * O + .5, 0, 1); yol = np.maximum(yol, ok)
gl = bul(yol, 5); z = z + renk('#ffb765') * (gl * .9)[..., None]; z = mix(z, mix(renk('#ffd98f'), renk('#fff3cf'), u / son), yol)
# simgelerin altındaki pirinç isimlikler (yazıyı Finder basar; açık ve koyu görünümde de okunur ton)
for cx, _ in (A, B):
    kx, ky, w, h = cx, 214 + 64 + 18, 178, 34; dd = np.hypot(np.maximum(np.abs(X - kx) - w / 2 + 5, 0), np.maximum(np.abs(Y - ky) - h / 2 + 5, 0)) - 5; mk = dd < 0
    g = bul(np.roll(mk.astype(np.float32), 5 * O, 0), 5); z = z * (1 - .6 * g * (~mk))[..., None]; Hh = np.sqrt(np.clip(1 - (1 - np.clip(-dd / 4, 0, 1)) ** 2, 0, 1)) * 4; D, P = isikla(Hh / 1.0)
    yz = mix(renk('#94702f'), renk('#a67f3b'), .5 + .5 * np.sin(X * .035 + Y * .05)); c = cizgi((Y + X * .03) / 3.1, np.full_like(X, .30), .7); yz = mix(yz, renk('#856327'), c * .38)
    ke = np.clip(1 - np.abs(-dd - 2) / 2.0, 0, 1); yz = mix(yz, mix(renk('#5b3a12'), renk('#ffe6a8'), ss(.45, .95, D + P ** 12 * .3)), ke); z = mix(z, yz, np.clip(-dd * O / 2 + .5, 0, 1))
z = z * (1 - .35 * ss(330, 600, Y))[..., None]
z = np.clip(z, 0, 1); z = z.reshape(H * K, U, W * K, U, 3).mean((1, 3)); Image.fromarray((z * 255 + .5).astype(np.uint8)).save(cik); print(cik, z.shape)
