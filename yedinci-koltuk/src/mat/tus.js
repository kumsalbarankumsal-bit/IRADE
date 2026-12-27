// Akıllı imleç: üsten, alt simgeden, paydadan ve kökten ne zaman çıkılacağını yazılan tuştan anlar.
// "u_10=9+…", "10^14·1,67", "10/2(9+36)" klavyede nasıl yazılıyorsa öyle okunur.
const SAYI = /^-?(?:[\d.,{}\s]+|\\pi|\\infty)$/, HARF = /^-?(?:[a-zA-Z]|\\(?:theta|alpha|beta|mu|sigma|lambda))$/, ISLEM = '+-*·×/(', ILISKI = '=<>~≈≤≥;|';
const sade = t => t.replace(/\\left|\\right|\\mleft|\\mright/g, '').trim();
/**
 * İmleç şu an `dal` dalının sonunda. `k` yazılınca önce dışarı çıkılsın mı?
 * o: {dal, tur, taban, ic, grup, sablon, pay, nokta}; ic dalın içeriği (LaTeX), grup: içerik tek bir kapalı parantez mi, pay: kesrin payı, nokta: cevap bir nokta (virgül ayraçtır)
 */
export function cikilsin({dal, tur, taban = '', ic, grup, sablon, pay = '', nokta = false}, k) {
  ic = sade(ic); if (!ic || /[+\-]$|\\(?:cdot|times|ln|log)$/.test(ic)) return ILISKI.includes(k) && !!ic;
  if (ILISKI.includes(k) || k === ')' || k === ']') return true;
  const islem = ISLEM.includes(k), harf = /^[a-zA-Z]$/.test(k), rakam = /^[\d.,]$/.test(k);
  if (grup) return k !== '^' && k !== '!' && (islem || harf || rakam || (nokta && k === ','));
  // derece ve türev işareti tek başına bir üs: ardından ne gelirse gelsin dışarı
  if (dal === 'superscript' && /^(?:\\circ|\\degree|\\prime|\\doubleprime|\s)+$/.test(ic)) return k !== "'";
  if ((dal === 'superscript' || dal === 'subscript') && /int$|\]$/.test(taban)) { if (k === '_' || k === '^') return true; return SAYI.test(ic) || HARF.test(ic) ? !rakam && !/\\pi$/.test(ic) || harf || k === '(' : false; }
  if (dal === 'superscript') {
    if (SAYI.test(ic)) return islem || (harf && !/^(?:.*[\d)]|e|\\exponentialE)$/.test(taban));
    if (HARF.test(ic)) return '*·×(/'.includes(k);
    return '*·×('.includes(k);
  }
  if (dal === 'subscript') {
    if (/log/.test(taban)) return SAYI.test(ic) ? !rakam : HARF.test(ic);
    if (SAYI.test(ic)) return !rakam; if (HARF.test(ic)) return k !== '+' && k !== '-' && !rakam;
    return !rakam;
  }
  if (dal === 'below' && tur === 'genfrac') {
    if (sablon) return false; if (k === ',' && (/\\pi/.test(pay) || (nokta && /^-?[\d{}\s]+$/.test(ic)) || (nokta && grup))) return true;
    // 1/2x: hesap makinesi gibi oku, x paydaya girmez; paydada istersen 1/(2x) yazılır
    if (harf && SAYI.test(ic) && SAYI.test(sade(pay))) return true; if (SAYI.test(ic)) return islem;
    return '+-*·×/'.includes(k);
  }
  if (tur === 'surd') return SAYI.test(ic) && islem;
  return false;
}
/** Tuş basılmadan hemen önce çağrılır. true dönerse tuş burada işlendi */
export function akilliImlec(m, k, sablon = false) {
  const md = m._mathfield?.model; if (!md || k.length !== 1 || !m.selectionIsCollapsed) return false;
  // e^2x+C: integral sabiti üssün parçası olamaz, artısıyla birlikte aşağı iner
  if (k === 'C') { const a = md.at(md.position); if (a?.parent && a.parentBranch === 'superscript' && a.isLastSibling && a.value === '+' && a.leftSibling && a.leftSibling.type !== 'first') { m.executeCommand('deleteBackward'); m.executeCommand('moveAfterParent'); m.insert('+'); return false; } }
  for (let n = 0; n < 8; n++) {
    const a = md.at(md.position), u = a?.parent; if (!u || !u.parent || u.type === 'leftright' || !a.isLastSibling) break;
    const dal = a.parentBranch, dizi = u.branch(dal); if (!Array.isArray(dizi)) break; const ic = m.getValue(md.offsetOf(dizi[0]), md.position, 'latex');
    // taban: üs/alt simge kendi atomundaysa onun, ayrı bir 'subsup' ise soldakinin yazılışı
    let taban = u.command || u.value || ''; if (u.type === 'subsup' && u.leftSibling) { const s = u.leftSibling; taban = s.type === 'leftright' ? ')' : s.command || s.value || ''; } else if (u.type === 'leftright') taban = ')';
    const pay = u.type === 'genfrac' && dal === 'below' && Array.isArray(u.branch('above')) && u.branch('above').length ? (q => m.getValue(md.offsetOf(q[0]), md.offsetOf(q.at(-1)), 'latex'))(u.branch('above')) : '';
    const grup = dizi.length === 2 && dizi[1].type === 'leftright' && dizi[1].rightDelim !== '?';
    if (!cikilsin({dal, tur: u.type, taban, ic, grup, sablon, pay, nokta: !!m._nokta}, k)) break; if (!m.executeCommand('moveAfterParent')) break;
  }
  // ln5/ln2: pay yalnız 5 değil, ln5. 5sin60°/7: pay çarpımın tamamı, hesap makinesindeki gibi
  if (k === '/') {
    let i = md.position, a = md.at(i), n = 0; const kisa = x => /^[\da-zA-Z.,]$/.test(x.value || '') || /^\\(?:theta|pi)$/.test(x.command || '') || (x.type === 'subsup' && (x.branch('superscript') || []).some(q => /circ|degree/.test(q.command || ''))) || (x.type === 'group' && x.body?.length === 2 && x.body[1].value === ','); while (a && a.type !== 'first' && n++ < 9 && kisa(a)) a = a.leftSibling;
    const fn = x => /^\\(?:ln|log|sin|cos|tan)$/.test(x.command || '');
    // sinπ/2 ve cos2π/3: kesir açının kendisi, çarpımın tamamı değil
    if (a && n > 0 && /^\\(?:sin|cos|tan)$/.test(a.command || '')) { let q = md.at(i), pi = false; while (q && q !== a) { if (q.command === '\\pi') pi = true; q = q.leftSibling; } if (pi) { m.selection = {ranges: [[md.offsetOf(a), i]]}; m.insert('\\frac{#@}{#?}', {selectionMode: 'placeholder', focus: true}); return true; } }
    if (a && n > 0 && fn(a)) { let b = a; while (b.leftSibling && b.leftSibling.type !== 'first' && (kisa(b.leftSibling) || fn(b.leftSibling) || ['surd', 'genfrac', 'leftright', 'subsup'].includes(b.leftSibling.type))) b = b.leftSibling; const s = md.offsetOf(b.leftSibling); m.selection = {ranges: [[s, i]]}; m.insert('\\frac{#@}{#?}', {selectionMode: 'placeholder', focus: true}); return true; }
  }
  return false;
}
/** Türkçe Q'da ^ ölü tuştur, "^(" tek parça gelir. İkiye böl: önce üs, sonra kalan. Geri dönüş: dinlemeyi bırak */
export function oluTus(m, sablon) {
  const b = () => akilliImlec(m, '^', sablon()), s = e => { const d = e.data || ''; if (d.length < 2 || d[0] !== '^') return; e.stopImmediatePropagation(); e.composedPath()[0].dispatchEvent(new CompositionEvent('compositionend', {data: '^', bubbles: true, composed: true})); for (const c of d.slice(1)) m.executeCommand(['typedText', c, {simulateKeystroke: true}]); };
  m.addEventListener('compositionstart', b, true); m.addEventListener('compositionend', s, true); return () => { m.removeEventListener('compositionstart', b, true); m.removeEventListener('compositionend', s, true); };
}
/** Satır okunmadan önce: elle yazılan kısaltmalar kitaptaki yazılışa çevrilir */
export const onar = t => t.replace(/\\mathrm\{([a-zA-Z]+)\}/g, '$1').replace(/([uS])(\d+)/g, '$1_{$2}').replace(/([uS])_(\d)(\d+)/g, '$1_{$2$3}').replace(/\\equiv/g, '=')
  .replace(/(\d)\s*[xX]\s*10(?=\s*\^)/g, '$1\\times10').replace(/\^(\d)(\d+)/g, '^{$1$2}')
  .replace(/(\d+|[a-z])\s*\\binom\{([^{}]+)\}\{(?:\\placeholder\{[^{}]*\})?\}/g, '\\binom{$1}{$2}').replace(/(\d+)\s*C\s*_?\{?(\d+)\}?/g, '\\binom{$1}{$2}');
/** Yanlış ya da okunmaz çıkan satır, imleç üste takılı kaldığı için öyle mi? Başka bir okuma öner: [[tex, not], …] */
export function ustenCikar(t) { const O = [], not = 'Üssün dışında sayıldı. Üsten çıkmak için sağ ok tuşu.'; const C = t.replace(/\^\{([^{}]*?)([+\-])C\}/g, '^{$1}$2C'); if (C !== t) O.push([C, not]); const y = t.replace(/\^\{((?:-?\d*[a-zA-Z]|\d+))([+\-][^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, '^{$1}$2'); if (y !== t && y !== C) O.push([y, not]); return O; }
