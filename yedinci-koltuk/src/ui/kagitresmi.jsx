// Kullanıcının PDF'inden bir sorunun resmi: yalnız o sorunun şeridi çizilir, sayfanın beyazı kâğıdımıza karışır.
import {useEffect, useRef, useState} from 'react';
import {belge, seritCiz} from '../kagitpdf.js';

/** kutu: [[sayfa, üst, alt]] ya da null (bütün sayfalar). x: yazının sayfadaki eni, oran olarak */
export function KagitResmi({id, kutu, x = [0, 1], sinif = ''}) {
  const kap = useRef(), [d, setD] = useState('bekle');
  useEffect(() => { let iptal = false; const el = kap.current; el.replaceChildren(); setD('bekle');
    (async () => { try { const B = await belge(id), en = Math.max(280, el.clientWidth), dpr = Math.min(2.5, Math.max(1.5, devicePixelRatio || 1)), L = kutu || Array.from({length: Math.min(B.numPages, 40)}, (_, i) => [i, 0, 1e9]);
      for (const k of L) { if (iptal) return; const c = await seritCiz(B, k, x, en, dpr); if (iptal) return; if (c) { c.className = 'bs'; el.append(c); setD('ok'); } } if (!el.children.length) setD('hata'); } catch (e) { if (!iptal) setD(e.message === 'yok' ? 'yok' : 'hata'); } })();
    return () => { iptal = true; }; }, [id, JSON.stringify(kutu)]);
  return <div className={'kgr ' + sinif}><div ref={kap} role="img" aria-label="Kâğıttaki soru" />{d === 'bekle' && <i className="kgb" aria-hidden="true" />}{d === 'yok' && <p>Bu kâğıdın PDF’i bu bilgisayarda yok. Aynı dosyayı “Kendi kâğıdın” masasına yeniden bırakırsan kaldığın yerden sürer.</p>}{d === 'hata' && <p>Bu parça çizilemedi. Soruyu PDF’in kendisinden açıp devam edebilirsin.</p>}</div>;
}
