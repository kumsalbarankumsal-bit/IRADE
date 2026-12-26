"""Electron zip'inden imzalı Mac uygulaması ve .dmg üretir (Linux'ta).
python3 -I paket.py --zip e.zip --proje . --rcodesign r --is /gecici/klasor --cikti Ad.dmg [--sikistir bz2]"""
import argparse, datetime, hashlib, io, json, os, plistlib, re, shutil, struct, subprocess, sys, tempfile, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hfs, udif

AD, KIMLIK, IKON = 'Yedinci Koltuk', 'app.yedincikoltuk', 'koltuk.icns'
DILLER = {'tr', 'en'}

def zipten(z, hedef):
    """Yalnız Electron.app; bağlar bağ, çalıştırılabilirler çalıştırılabilir kalır; dışarı taşan yol kabul edilmez"""
    with zipfile.ZipFile(z) as f:
        for b in f.infolist():
            ad = b.filename
            if not ad.startswith('Electron.app/'): continue
            assert '..' not in ad.split('/') and not ad.startswith('/'), ad
            yol = os.path.join(hedef, ad); mod = b.external_attr >> 16
            if ad.endswith('/'): os.makedirs(yol, exist_ok=True); continue
            os.makedirs(os.path.dirname(yol), exist_ok=True); v = f.read(b)
            if mod & 0o170000 == 0o120000:
                hd = v.decode(); assert not hd.startswith('/') and '..' not in hd.split('/'), hd; os.symlink(hd, yol); continue
            with open(yol, 'wb') as d: d.write(v)
            os.chmod(yol, 0o755 if mod & 0o111 else 0o644)

def plist(yol, f):
    with open(yol, 'rb') as d: p = plistlib.load(d)
    f(p)
    with open(yol, 'wb') as d: plistlib.dump(p, d, sort_keys=True)

def paketle(a, surum):
    kok = os.path.join(a.isler, 'uyg'); shutil.rmtree(kok, ignore_errors=True); os.makedirs(kok); zipten(a.zip, kok)
    U = os.path.join(kok, AD + '.app'); os.rename(os.path.join(kok, 'Electron.app'), U); C = os.path.join(U, 'Contents'); R = os.path.join(C, 'Resources'); F = os.path.join(C, 'Frameworks')
    # ana uygulama
    os.rename(os.path.join(C, 'MacOS', 'Electron'), os.path.join(C, 'MacOS', AD))
    for d in ('default_app.asar', 'electron.icns'):
        if os.path.exists(os.path.join(R, d)): os.remove(os.path.join(R, d))
    shutil.copy(os.path.join(a.proje, 'varlik/mac', IKON), os.path.join(R, IKON))
    for d in os.listdir(R):
        if d.endswith('.lproj') and d != 'tr.lproj': shutil.rmtree(os.path.join(R, d))
    os.makedirs(os.path.join(R, 'tr.lproj'), exist_ok=True)
    with open(os.path.join(R, 'tr.lproj', 'InfoPlist.strings'), 'wb') as d: d.write(f'CFBundleName = "{AD}";\nCFBundleDisplayName = "{AD}";\n'.encode())
    def ana(p):
        for k in [k for k in p if k.endswith('UsageDescription')] + ['ElectronAsarIntegrity', 'NSAppTransportSecurity']: p.pop(k, None)
        p.update(CFBundleDisplayName=AD, CFBundleName=AD, CFBundleExecutable=AD, CFBundleIdentifier=KIMLIK, CFBundleIconFile=IKON, CFBundleShortVersionString=surum, CFBundleVersion=surum, CFBundleDevelopmentRegion='tr', CFBundleLocalizations=['tr'],
                 LSApplicationCategoryType='public.app-category.education', NSHumanReadableCopyright='Kurgu bir masa, gerçek sorular.')
    plist(os.path.join(C, 'Info.plist'), ana)
    # yardımcı süreçler
    for d in sorted(os.listdir(F)):
        m = re.fullmatch(r'Electron Helper( \(\w+\))?\.app', d)
        if not m: continue
        ek = m[1] or ''; yeni = f'{AD} Helper{ek}'; H = os.path.join(F, yeni + '.app'); os.rename(os.path.join(F, d), H); os.rename(os.path.join(H, 'Contents/MacOS', f'Electron Helper{ek}'), os.path.join(H, 'Contents/MacOS', yeni))
        def yrd(p):
            for k in [k for k in p if k.endswith('UsageDescription')]: p.pop(k)
            p.update(CFBundleDisplayName=yeni, CFBundleName=yeni, CFBundleExecutable=yeni, CFBundleIdentifier=f'{KIMLIK}.helper' + (f'.{ek.strip(" ()")}' if ek else ''), CFBundleShortVersionString=surum, CFBundleVersion=surum)
        plist(os.path.join(H, 'Contents/Info.plist'), yrd)
    # çatının kullanılmayan dilleri
    FR = os.path.join(F, 'Electron Framework.framework/Versions/A/Resources')
    for d in os.listdir(FR):
        if d.endswith('.lproj') and d[:-6] not in DILLER: shutil.rmtree(os.path.join(FR, d))
    # bizim dosyalar
    uy = os.path.join(R, 'app'); os.makedirs(uy); shutil.copytree(os.path.join(a.proje, 'cikti/uygulama'), os.path.join(uy, 'uygulama')); shutil.copytree(os.path.join(a.proje, 'ana'), os.path.join(uy, 'ana'))
    assert not os.path.exists(os.path.join(uy, 'uygulama/dene.html')), 'geliştirme yapısı paketlenemez'
    with open(os.path.join(uy, 'package.json'), 'w') as d: json.dump({'name': 'yedinci-koltuk', 'productName': AD, 'version': surum, 'main': 'ana/main.cjs'}, d)
    for k, kl, ds in os.walk(U):
        for d in ds:
            y = os.path.join(k, d); assert d.isascii(), y
            if not os.path.islink(y): os.chmod(y, 0o755 if os.stat(y).st_mode & 0o111 else 0o644)
    r = subprocess.run([a.rcodesign, 'sign', U], capture_output=True, text=True)
    if r.returncode: sys.exit('imza: ' + (r.stdout + r.stderr)[-3000:])
    with open(os.path.join(a.isler, 'imza.log'), 'w') as d: d.write(r.stdout + r.stderr)
    return U

# Finder penceresi: konumlar arka.py ile aynı
KONUM = {AD + '.app': (218, 214), 'Uygulamalar': (582, 214)}
def pencere(kok, z, arka, gecici):
    from ds_store import DSStore
    from mac_alias import Alias
    from mac_alias.alias import VolumeInfo, TargetInfo, ALIAS_KIND_FILE, ALIAS_FIXED_DISK
    t = datetime.datetime.fromtimestamp(z, datetime.timezone.utc); v = f'/Volumes/{AD}'; ad = arka.ad
    al = Alias(); al.target = TargetInfo(ALIAS_KIND_FILE, ad.encode(), 2, arka.cnid, t, b'\0\0\0\0', b'\0\0\0\0'); al.volume = VolumeInfo(AD.encode(), t, b'H+', ALIAS_FIXED_DISK, 0, b'\0\0')
    al.target.folder_name = AD.encode(); al.volume.posix_path = v.encode(); al.target.posix_path = b'/' + ad.encode(); al.target.carbon_path = AD.encode() + b':' + ad.encode(); al.target.cnid_path = []
    y = os.path.join(gecici, 'ds'); 
    if os.path.exists(y): os.remove(y)
    with DSStore.open(y, 'w+') as d:
        d['.']['vSrn'] = ('long', 1)
        d['.']['bwsp'] = {'ShowStatusBar': False, 'WindowBounds': '{{240, 160}, {800, 528}}', 'ContainerShowSidebar': False, 'PreviewPaneVisibility': False, 'SidebarWidth': 180, 'ShowTabView': False, 'ShowToolbar': False, 'ShowPathbar': False, 'ShowSidebar': False}
        d['.']['icvp'] = {'viewOptionsVersion': 1, 'backgroundType': 2, 'backgroundColorRed': 1.0, 'backgroundColorGreen': 1.0, 'backgroundColorBlue': 1.0, 'gridOffsetX': 0.0, 'gridOffsetY': 0.0, 'gridSpacing': 100.0, 'arrangeBy': 'none', 'showIconPreview': True, 'showItemInfo': False, 'labelOnBottom': True, 'textSize': 13.0, 'iconSize': 128.0, 'scrollPositionX': 0.0, 'scrollPositionY': 0.0, 'backgroundImageAlias': al.to_bytes()}
        d['.']['icvl'] = (b'type', b'icnv')
        for k, p in KONUM.items(): d[k]['Iloc'] = p
        for i, k in enumerate(('.arka.tiff', '.VolumeIcon.icns', '.DS_Store', '.fseventsd', '.Trashes')): d[k]['Iloc'] = (150 + i * 130, 900)   # gizli dosyaları gösteren biri için pencerenin altı
    return open(y, 'rb').read()

def imaj(a, U):
    D = hfs.Dugum; kok = D('', 'klasor'); u = hfs.tara(U, AD + '.app'); bag = D('Uygulamalar', 'bag', veri=b'/Applications')
    oku = lambda f: open(os.path.join(a.proje, 'varlik/mac', f), 'rb').read(); arka = D('.arka.tiff', 'dosya', mod=0o644, veri=oku('arka.tiff')); ik = D('.VolumeIcon.icns', 'dosya', mod=0o644, veri=oku(IKON)); ds = D('.DS_Store', 'dosya', mod=0o644, veri=b'')
    for d in (arka, ik, ds): d.bayrak = 0x4000
    kok.bayrak = 0x0400; kok.cocuk = [u, bag, arka, ik, ds]
    def once(k, z): ds.veri = pencere(k, z, arka, a.isler); ds.boy = len(ds.veri)
    ham = os.path.join(a.isler, 'ham.img'); b = hfs.yaz(ham, kok, AD, once=once); r = udif.paketle(ham, a.cikti, a.sikistir, a.isci); print(os.path.basename(a.cikti), 'ham', b['boy'] // 1048576, 'MB, dmg', round(r['boy'] / 1048576, 1), 'MB,', b['dosya'], 'dosya,', b['klasor'], 'klasör')

if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + k, required=True) for k in ('zip', 'proje', 'rcodesign', 'isler', 'cikti')]; p.add_argument('--sikistir', default='bz2'); p.add_argument('--isci', type=int, default=4); a = p.parse_args(); os.makedirs(a.isler, exist_ok=True)
    surum = json.load(open(os.path.join(a.proje, 'package.json')))['version']; imaj(a, paketle(a, surum))
