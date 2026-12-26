"""Üretilen .dmg'yi baştan okur ve denetler. python3 -I denetle.py Ad.dmg gecici_klasor"""
import base64, bz2, hashlib, lzma, os, plistlib, shutil, stat, struct, subprocess, sys, zlib
dmg, T = sys.argv[1], sys.argv[2]; shutil.rmtree(T, ignore_errors=True); os.makedirs(T); hata = []; D = open(dmg, 'rb').read()
def bak(k, m):
    if not k: hata.append(m)
# 1) koly ve mish: her parça açılır, bütün özetler yeniden hesaplanır
k = D[-512:]; bak(k[:4] == b'koly', 'koly yok'); (sur, bas, bay, rdo, dof, dfl, rso, rsl, sn, sc) = struct.unpack('>IIIQQQQQII', k[4:64]); xo, xl = struct.unpack('>QQ', k[216:232]); bak(xo + xl == len(D) - 512 and dfl == xo, 'uzunluklar')
bak(zlib.crc32(D[:dfl]) == struct.unpack('>I', k[88:92])[0], 'veri özeti'); P = plistlib.loads(D[xo:xo + xl]); B = P['resource-fork']['blkx']; ham = bytearray(); ozetler = b''
for b in B:
    m = b['Data']; bak(m[:4] == b'mish', 'mish'); s0, sc2 = struct.unpack('>QQ', m[8:24]); n = struct.unpack('>I', m[200:204])[0]; bak(len(m) == 204 + 40 * n, 'mish boyu'); p = bytearray(); son = 0
    for i in range(n):
        t, _, ss, cnt, o, l = struct.unpack('>IIQQQQ', m[204 + 40 * i:244 + 40 * i])
        if t == 0xFFFFFFFF: bak(i == n - 1 and ss == sc2, 'bitiş'); break
        bak(ss == son, 'sıra'); son = ss + cnt; v = D[o:o + l]; v = {0x80000005: zlib.decompress, 0x80000006: bz2.decompress, 0x80000008: lzma.decompress, 1: bytes, 2: lambda _: bytes(cnt * 512)}[t](v); bak(len(v) == cnt * 512, 'parça boyu'); p += v
    c = zlib.crc32(p); bak(struct.unpack('>II', m[64:72]) == (2, 32) and c == struct.unpack('>I', m[72:76])[0], 'mish özeti'); ozetler += struct.pack('>I', c); ham += p
bak(zlib.crc32(ozetler) == struct.unpack('>I', k[360:364])[0], 'ana özet'); bak(struct.unpack('>Q', k[492:500])[0] * 512 == len(ham), 'sektör'); H = os.path.join(T, 'ham.img'); open(H, 'wb').write(ham); print('imaj: parçalar ve özetler tamam,', len(ham) >> 20, 'MB')
# 2) Apple'ın dosya sistemi denetçisi
r = subprocess.run(['fsck.hfsplus', '-n', '-f', H], capture_output=True, text=True); bak(r.returncode == 0 and 'appears to be OK' in r.stdout, 'fsck ' + r.stdout[-400:]); print('fsck:', r.stdout.strip().split('\n')[-1])
# 3) 7-Zip ile aç
A = os.path.join(T, 'ac'); r = subprocess.run(['7z', 'x', '-y', '-snld', '-o' + A, H], capture_output=True, text=True); e = [s for s in (r.stdout + r.stderr).split('\n') if 'ERROR' in s and 'Uygulamalar' not in s]; bak(not e, '7z ' + '; '.join(e[:4])); K = os.path.join(A, os.listdir(A)[0]) if len(os.listdir(A)) == 1 else A; U = os.path.join(K, 'Yedinci Koltuk.app'); C = os.path.join(U, 'Contents')
l = subprocess.run(['7z', 'l', '-slt', H, 'Yedinci Koltuk/Uygulamalar'], capture_output=True, text=True).stdout; bak('Symbolic Link = /Applications' in l or 'Size = 13' in l and 'lrwx' in l, 'Uygulamalar bağı ' + l[-300:])   # 7-Zip kök bağını bilerek çıkarmaz
# 4) kod imzaları: her Mach-O'nun sayfa özetleri; paketlerin mühür dosyası
def makho(y):
    with open(y, 'rb') as f: return f.read(4) in (b'\xcf\xfa\xed\xfe', b'\xca\xfe\xba\xbe')
def imza(y, bilgi=None, muhur=None):
    d = open(y, 'rb').read(); n = struct.unpack('<I', d[16:20])[0]; o, cs = 32, None
    for _ in range(n):
        c, l = struct.unpack('<II', d[o:o + 8])
        if c == 0x1D: cs = struct.unpack('<II', d[o + 8:o + 16])
        o += l
    if not cs: hata.append('imzasız ' + y); return
    s = d[cs[0]:cs[0] + cs[1]]; bak(s[:4] == bytes.fromhex('fade0cc0'), 'üst blok ' + y); sl = {}
    for i in range(struct.unpack('>I', s[8:12])[0]): t, of = struct.unpack('>II', s[12 + 8 * i:20 + 8 * i]); sl[t] = s[of:of + struct.unpack('>I', s[of + 4:of + 8])[0]]
    cd = sl[0]; ver, fl, ho, io, ns, nc, lim, hs, ht, pf, ps = struct.unpack('>IIIIIIIBBBB', cd[8:40]); bak(ht == 2 and hs == 32 and lim == cs[0], 'özet türü ' + y); sb = 1 << ps
    for i in range(nc): bak(hashlib.sha256(d[i * sb:min(lim, (i + 1) * sb)]).digest() == cd[ho + 32 * i:ho + 32 * i + 32], f'sayfa {i} {y}') if i % 1 == 0 else None
    oz = lambda q: cd[ho - 32 * q:ho - 32 * q + 32] if q <= ns else None
    if bilgi: bak(oz(1) == hashlib.sha256(open(bilgi, 'rb').read()).digest(), 'Info.plist mührü ' + y)
    if muhur: bak(oz(3) == hashlib.sha256(open(muhur, 'rb').read()).digest(), 'CodeResources mührü ' + y)
    for q, v in sl.items():
        if q in (2, 5, 7) : bak(oz(q) == hashlib.sha256(v).digest(), f'yuva {q} {y}')
    return {'kimlik': cd[io:cd.index(b'\0', io)].decode(), 'bayrak': hex(fl), 'cd': hashlib.sha256(cd).digest()[:20]}
def paket(kok, icerik, kaynak, exe, bilgi):
    m = os.path.join(icerik, '_CodeSignature/CodeResources'); q = imza(exe, bilgi, m); R = plistlib.load(open(m, 'rb'))['files2']; gor = set()
    for ad, v in R.items():
        y = os.path.join(icerik, ad); gor.add(ad); v = v if isinstance(v, dict) else {'hash2': v}
        if 'symlink' in v: bak(os.path.islink(y) and os.readlink(y) == v['symlink'], 'bağ mührü ' + y)
        elif 'cdhash' in v: bak(v.get('requirement', '').lower() == 'cdhash h"' + v['cdhash'].hex() + '"', 'gereklilik ' + ad); ic[y] = v['cdhash']
        elif 'hash2' in v: bak(os.path.isfile(y) and hashlib.sha256(open(y, 'rb').read()).digest() == v['hash2'], 'dosya mührü ' + y)
    for k2, ds, fs in os.walk(icerik):
        r2 = os.path.relpath(k2, icerik)
        if '_CodeSignature' in r2 or any(r2 == a or r2.startswith(a + '/') for a, v in R.items() if isinstance(v, dict) and 'cdhash' in v): continue
        for f in fs + [x for x in ds if os.path.islink(os.path.join(k2, x))]:
            a = os.path.normpath(os.path.join(r2, f)); y = os.path.join(k2, f)
            if a in gor or os.path.samefile(y, exe) or a in ('Info.plist', 'PkgInfo') or os.path.basename(a) == '.DS_Store' or 'locversion.plist' in a: continue
            hata.append('mühürsüz ' + os.path.relpath(y, U))
    return q, R
ic = {}; F = os.path.join(C, 'Frameworks'); cdh = {}
for d in sorted(os.listdir(F)):
    y = os.path.join(F, d)
    if d.endswith('.framework'):
        v = os.path.join(y, 'Versions/A'); bak(os.readlink(os.path.join(y, 'Versions/Current')) == 'A', 'Current'); q, _ = paket(y, v, None, os.path.join(v, d[:-10]), os.path.join(v, 'Resources/Info.plist')); cdh[d] = q
        for a, _, fs in os.walk(v):
            for f in fs:
                z = os.path.join(a, f)
                if not os.path.islink(z) and makho(z) and z != os.path.join(v, d[:-10]): imza(z)
    elif d.endswith('.app'): i = plistlib.load(open(os.path.join(y, 'Contents/Info.plist'), 'rb')); q, _ = paket(y, os.path.join(y, 'Contents'), None, os.path.join(y, 'Contents/MacOS', i['CFBundleExecutable']), os.path.join(y, 'Contents/Info.plist')); cdh[d] = q; bak(i['CFBundleIdentifier'] == q['kimlik'], 'kimlik ' + d)
I = plistlib.load(open(os.path.join(C, 'Info.plist'), 'rb')); X = os.path.join(C, 'MacOS', I['CFBundleExecutable']); q, R = paket(U, C, None, X, os.path.join(C, 'Info.plist')); bak(q['kimlik'] == I['CFBundleIdentifier'], 'ana kimlik')
for a, v in R.items():
    if 'cdhash' in v: d = os.path.basename(a); bak(v['cdhash'] == cdh[d]['cd'], 'iç paket mührü ' + a) if d in cdh else hata.append('tanınmayan iç paket ' + a)
bak(set(os.path.basename(a) for a, v in R.items() if 'cdhash' in v) == set(cdh), 'iç paket listesi'); print('imza:', q['kimlik'], q['bayrak'], '|', len(R), 'mühür,', len(cdh), 'iç paket')
for y, h in ic.items():
    if os.path.isfile(y): bak(imza(y)['cd'] == h, 'iç kod mührü ' + y)
# 5) çalıştırma izinleri, mimari, en düşük sürüm
for a, _, fs in os.walk(U):
    for f in fs:
        z = os.path.join(a, f)
        if not os.path.islink(z) and makho(z) and not z.endswith('.dylib') and '.framework/Versions/A/' + f not in z: bak(os.stat(z).st_mode & 0o111, 'izin ' + z)
print('mimari:', {0x0100000C: 'arm64', 0x01000007: 'x86_64'}[struct.unpack('<I', open(X, 'rb').read(8)[4:])[0]], '| en düşük macOS', I['LSMinimumSystemVersion'], '| sürüm', I['CFBundleShortVersionString'], '|', I['CFBundleName'], I['CFBundleLocalizations'])
# 6) pencere ayarı
from ds_store import DSStore
from mac_alias import Alias
with DSStore.open(os.path.join(K, '.DS_Store'), 'r') as d:
    w = d['.']['bwsp']['WindowBounds']; al = Alias.from_bytes(d['.']['icvp']['backgroundImageAlias']); y = {n: d[n]['Iloc'] for n in ('Yedinci Koltuk.app', 'Uygulamalar')}
bak(al.target.posix_path in ('/.arka.tiff', b'/.arka.tiff'), 'zemin yolu'); print('pencere:', w, y, al.volume.posix_path, al.target.posix_path, 'cnid', al.target.cnid)
print('BOY %.1f MB' % (len(D) / 1048576), 'SHA-256', hashlib.sha256(D).hexdigest()); print('HATA:\n' + '\n'.join(hata[:20]) if hata else 'TEMİZ'); sys.exit(bool(hata))
