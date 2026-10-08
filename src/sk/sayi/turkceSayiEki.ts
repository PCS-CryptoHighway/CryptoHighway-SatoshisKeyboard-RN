/**
 * TR SAYI EKİ — sayıdan sonraki ek sayının OKUNUŞUNA uyar (RN Blok 109;
 * iOS `CryptoHighway/Utils/TurkceSayiEki.swift` a97b2142 / Blok 106 birebir).
 *
 * TR şablonları eki sabit yazıyordu: "GÜN %d'İ AL" 3 için "3'İ" basıyordu
 * (doğrusu "3'Ü"), 2 için "2'İ" (doğrusu "2'Yİ"). Türkçede ek, sayının
 * okunuşunun SON SÖZCÜĞÜNE uyar: 3 → "üç" → 3'ü · 3'e · 3'te · 3'ten;
 * 6 → "altı" → 6'yı · 6'ya · 6'da · 6'dan; 40 → "kırk" → 40'ı · 40'ta.
 *
 * ŞABLON DEĞİŞMEZ: şablondaki yazılı ek yalnız EK TÜRÜNÜ söyler; biçim
 * argümana göre yeniden kurulur. Aileler: belirtme (y)I · iyelik (s)I ·
 * yönelme (y)A · bulunma DA · ayrılma DAn · ilgi (n)In; arkasındaki ek
 * (DA+sIn, (s)I+nA) ünlü uyumu ve sertleşmeyle yeniden yazılır. Ünlüyle
 * başlayan çıplak "i/ı/u/ü" iki aileye açıktır: "M X'in N'i" kesir yapısında
 * İYELİK ("5 parçanın 2'si"), değilse BELİRTME ("GÜN 2'Yİ AL"). Tanınmayan
 * ek DOKUNULMADAN kalır (nöbet `tr_sayi_eki` S3 onu yakar).
 *
 * METİN ARGÜMANI: saat "21:00" → saat okunur (yirmi bir → 'de), "22:30" →
 * dakika (otuz → 'da); "Mayıs 2026" → yıl (altı → 'dan); "1.000" → nokta binlik
 * ayırıcı (bin); ondalıkta virgülden sonrası KENDİ sayısı olarak okunur: "1,00"
 * bir virgül sıfır sıfır (sıfır → 'dan), "2,50" elli, "1,05" beş (RN Blok 120 ←
 * iOS Blok 117; eskiden virgül atılıp "1,00" yüz okunuyordu). Harfle biten metin
 * kendi son ünlüsüne uyar.
 *
 * -ki: ünlü uyumuna girmez — "6'daki", "3'ünki", "2'ninki" (Blok 120 ← iOS 117;
 * eskiden "6'dakı"). Arkasındaki ek ki'nin i'sine uyar ("6'dakiler").
 *
 * Arayüzsüz ve dil bağımsız: dil argümanla gelir (kapılar kabuğun `skDil()`ini verir).
 */

export type SayiEkiArg = string | number;

const turkce = (dil: string): boolean => dil.toLowerCase().startsWith('tr');

const HARF = 'A-Za-zÇĞİÖŞÜçğıöşü';
const BELIRTEC = new RegExp(
  `%%|%(?:(\\d+)\\$)?[-+ 0#']*\\d*(?:\\.\\d+)?(?:hh|h|ll|l|q|z|t|j)?[@dDiuUxXoOfFeEgGcCsSpaA](?:(['’])([${HARF}]+))?`,
  'g',
);
/** "M X'in N'i": ekin hemen önünde sayı belirteci + boşluk + ilgi ekli sözcük + boşluk. */
const KESIR_ONU = new RegExp(`%(?:\\d+\\$)?[-+ 0#']*\\d*(?:hh|h|ll|l|q|z|t|j)?[dDiuU@]\\s+([${HARF}]+)\\s+$`);

const UNLULER = new Set(['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü']);
const SERTLER = new Set(['ç', 'f', 'h', 'k', 'p', 's', 'ş', 't']);
const YUKSEK = new Set(['ı', 'i', 'u', 'ü']);
const DUSUK = new Set(['a', 'e']);
const BIRLER = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ONLAR = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const BUYUKLER = ['bin', 'milyon', 'milyar', 'trilyon', 'katrilyon', 'kentilyon'];

const kucuk = (s: string): string => s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();

// ── Şablon ──────────────────────────────────────────────────────────────

interface EkliBelirtec {
  arguman: number;
  kesme: string;
  ek: string;
  /** Ekin şablondaki [başlangıç, bitiş) aralığı. */
  bas: number;
  son: number;
  kesir: boolean;
}

const ekliBelirtecler = (sablon: string): EkliBelirtec[] => {
  let sira = 0;
  const sonuc: EkliBelirtec[] = [];
  for (const m of sablon.matchAll(BELIRTEC)) {
    if (m[0] === '%%') continue;
    const konum = m[1] ? Number(m[1]) || 0 : 0;
    let arguman: number;
    if (konum > 0) arguman = konum - 1;
    else arguman = sira++;
    if (m[3] === undefined) continue;
    const bas = (m.index ?? 0) + m[0].length - m[3].length;
    const once = sablon.slice(0, m.index ?? 0);
    let kesir = false;
    const k = KESIR_ONU.exec(once);
    if (k) {
      const h = Array.from(kucuk(k[1]));
      kesir = h.length >= 2 && h[h.length - 1] === 'n' && UNLULER.has(h[h.length - 2]);
    }
    sonuc.push({ arguman, kesme: m[2], ek: m[3], bas, son: bas + m[3].length, kesir });
  }
  return sonuc;
};

// ── Okunuş ──────────────────────────────────────────────────────────────

export interface Okunus {
  sonUnlu: string;
  unluyleBiter: boolean;
  sonHarf: string;
}

/** Sayının okunuşundaki SON sözcük (eki o belirler). */
export const sonSozcuk = (n: bigint): string => {
  if (n === 0n) return 'sıfır';
  if (n % 10n !== 0n) return BIRLER[Number(n % 10n)];
  if (n % 100n !== 0n) return ONLAR[Number((n % 100n) / 10n)];
  if (n % 1000n !== 0n) return 'yüz';
  let k = n / 1000n;
  for (const ad of BUYUKLER) {
    if (k % 1000n !== 0n) return ad;
    k /= 1000n;
  }
  return BUYUKLER[BUYUKLER.length - 1];
};

const sozcukOkunusu = (sozcuk: string): Okunus | undefined => {
  const h = Array.from(kucuk(sozcuk));
  const son = h[h.length - 1];
  const unlu = [...h].reverse().find(c => UNLULER.has(c));
  if (son === undefined || unlu === undefined) return undefined;
  return { sonUnlu: unlu, unluyleBiter: UNLULER.has(son), sonHarf: son };
};

const harfMi = (c: string): boolean => /\p{L}/u.test(c);
const rakamMi = (c: string): boolean => c >= '0' && c <= '9';
const sondanAl = (h: string[], kosul: (c: string) => boolean): string[] => {
  let i = h.length;
  while (i > 0 && kosul(h[i - 1])) i--;
  return h.slice(i);
};

/** Metin argümanı: sondaki sayı (saat · ayırıcılı · ondalık) ya da sözcük. */
export const metinOkunusu = (metin: string): Okunus | undefined => {
  const h = Array.from(metin.trim());
  const son = h[h.length - 1];
  if (son === undefined) return undefined;
  if (harfMi(son)) return sozcukOkunusu(sondanAl(h, harfMi).join(''));
  if (!rakamMi(son)) return undefined;
  let basamak = sondanAl(h, rakamMi);
  const bas = h.length - basamak.length;
  if (bas > 0 && h[bas - 1] === ':') {
    // Saat: "21:00" saat okunur, "22:30" dakika.
    if (basamak.every(c => c === '0')) basamak = sondanAl(h.slice(0, bas - 1), rakamMi);
  } else {
    // Ayırıcılı / ondalık: nokta binlik ("1.000" → bin); virgülden sonrası
    // kendi sayısı ("1,00" → sıfır · "2,50" → elli · "1.000,40" → kırk).
    const govde = sondanAl(h, c => rakamMi(c) || c === '.' || c === ',');
    const v = govde.lastIndexOf(',');
    basamak = v >= 0 && v + 1 < govde.length
      ? govde.slice(v + 1).filter(c => c !== '.')
      : govde.filter(c => c !== '.' && c !== ',');
  }
  if (basamak.length === 0) return undefined;
  const n = BigInt(basamak.slice(-18).join(''));
  if (n === 0n && basamak.some(c => c !== '0')) return sozcukOkunusu(BUYUKLER[BUYUKLER.length - 1]);
  return sozcukOkunusu(sonSozcuk(n));
};

export const okunus = (a: SayiEkiArg): Okunus | undefined => {
  if (typeof a === 'number') {
    if (!Number.isFinite(a)) return undefined;
    if (Number.isInteger(a)) return sozcukOkunusu(sonSozcuk(BigInt(Math.abs(a))));
    return metinOkunusu(String(a));
  }
  return metinOkunusu(a);
};

// ── Ek ──────────────────────────────────────────────────────────────────

type Tur = 'belirtme' | 'iyelik' | 'ilgi' | 'yonelme' | 'bulunma' | 'ayrilma';

/** Yazılı eki türüne ayırır: [tür, arkasındaki ek]. Tanınmayan → undefined. */
const coz = (e: string[], kesir: boolean): [Tur, string[]] | undefined => {
  const ilk = e[0];
  if (ilk === undefined) return undefined;
  const ikinci = e[1];
  const ikinciYuksek = ikinci !== undefined && YUKSEK.has(ikinci);
  const ikinciDusuk = ikinci !== undefined && DUSUK.has(ikinci);
  if (ilk === 'y' && ikinciYuksek) return ['belirtme', e.slice(2)];
  if (ilk === 's' && ikinciYuksek) return ['iyelik', e.slice(2)];
  if (ilk === 'n' && ikinciYuksek) return ['ilgi', e.slice(2)];
  if (ilk === 'y' && ikinciDusuk) return ['yonelme', e.slice(2)];
  if ((ilk === 'd' || ilk === 't') && ikinciDusuk) {
    if (e.length === 3 && e[2] === 'n') return ['ayrilma', []];
    return ['bulunma', e.slice(2)];
  }
  if (DUSUK.has(ilk)) return ['yonelme', e.slice(1)];
  if (YUKSEK.has(ilk)) {
    const kalan = e.slice(1);
    if ((kalan.length === 1 && kalan[0] === 'n') || (kalan[0] === 'n' && kalan[1] === 'k')) return ['ilgi', kalan];
    if (kalan[0] === 'n') return ['iyelik', kalan];
    return [kesir ? 'iyelik' : 'belirtme', kalan];
  }
  return undefined;
};

const dar = (v: string): string => {
  switch (v) {
    case 'a':
    case 'ı':
      return 'ı';
    case 'e':
    case 'i':
      return 'i';
    case 'o':
    case 'u':
      return 'u';
    default:
      return 'ü';
  }
};

const genis = (v: string): string => (['a', 'ı', 'o', 'u'].includes(v) ? 'a' : 'e');

/** TR büyütme harf tablosu (yerelsiz `toUpperCase` i → I yapar). */
const BUYUK_HARF: Record<string, string> = {
  a: 'A', e: 'E', ı: 'I', i: 'İ', o: 'O', ö: 'Ö', u: 'U', ü: 'Ü', ç: 'Ç', ğ: 'Ğ', ş: 'Ş',
};
const buyuk = (s: string): string =>
  Array.from(s)
    .map(c => BUYUK_HARF[c] ?? (c >= 'a' && c <= 'z' ? String.fromCharCode(c.charCodeAt(0) - 32) : c))
    .join('');
const buyukHarfli = (s: string): boolean => /\p{L}/u.test(s) && !/\p{Ll}/u.test(s);

/** Yazılı eki (`İ`, `ye`, `DE`, `desin`, `ine`…) okunuşa göre yeniden kurar. */
export const ekYaz = (yazili: string, o: Okunus | undefined, kesir: boolean): string | undefined => {
  if (!o) return undefined;
  const c = coz(Array.from(kucuk(yazili)), kesir);
  if (!c) return undefined;
  const [tur, kalan] = c;
  const v = o.sonUnlu;
  const d = SERTLER.has(o.sonHarf) ? 't' : 'd';
  let cikti: string[];
  switch (tur) {
    case 'belirtme':
      cikti = [...(o.unluyleBiter ? ['y'] : []), dar(v)];
      break;
    case 'iyelik':
      cikti = [...(o.unluyleBiter ? ['s'] : []), dar(v)];
      break;
    case 'ilgi':
      cikti = [...(o.unluyleBiter ? ['n'] : []), dar(v)];
      break;
    case 'yonelme':
      cikti = [...(o.unluyleBiter ? ['y'] : []), genis(v)];
      break;
    case 'bulunma':
      cikti = [d, genis(v)];
      break;
    case 'ayrilma':
      cikti = [d, genis(v), 'n'];
      break;
  }
  let kiYeri = false;
  for (const h of kalan) {
    const onceki = [...cikti].reverse().find(x => UNLULER.has(x)) ?? v;
    // -ki uyuma girmez: "k"dan sonraki dar ünlü hep "i".
    if (kiYeri && (h === 'i' || h === 'ı')) {
      cikti.push('i');
      kiYeri = false;
      continue;
    }
    kiYeri = h === 'k';
    if (YUKSEK.has(h)) cikti.push(dar(onceki));
    else if (DUSUK.has(h)) cikti.push(genis(onceki));
    else if (h === 'd' || h === 't') cikti.push(SERTLER.has(cikti[cikti.length - 1] ?? o.sonHarf) ? 't' : 'd');
    else cikti.push(h);
  }
  const sonuc = cikti.join('');
  return buyukHarfli(yazili) ? buyuk(sonuc) : sonuc;
};

// ── Kapılar ─────────────────────────────────────────────────────────────

/**
 * Şablondaki `%d'ek` / `%n$@'ek` eklerini argümanın okunuşuna göre yeniden yazar
 * (iOS `TurkceSayiEki.duzelt`). TR dışı dilde ya da kesmesiz şablonda aynen döner.
 * Her biçim kapısı (`.replace(/%…/…)`) şablonu önce buradan geçirir — nöbet S2.
 */
export const sayiEkiDuzelt = (sablon: string, args: ReadonlyArray<SayiEkiArg>, dil: string): string => {
  if (!turkce(dil) || !(sablon.includes("'") || sablon.includes('’'))) return sablon;
  let sonuc = '';
  let imlec = 0;
  for (const e of ekliBelirtecler(sablon)) {
    if (e.arguman >= args.length) continue;
    const yeni = ekYaz(e.ek, okunus(args[e.arguman]), e.kesir);
    if (yeni === undefined) continue;
    sonuc += sablon.slice(imlec, e.bas) + yeni;
    imlec = e.son;
  }
  return sonuc + sablon.slice(imlec);
};

/** iOS `String(format:)` karşılığı (`%d` · `%@` · `%n$d` · `%%`); TR'de sayı+ek önce argümana göre düzeltilir. */
export const sayiEkiBicimle = (sablon: string, args: ReadonlyArray<SayiEkiArg>, dil: string): string => {
  let sira = 0;
  return sayiEkiDuzelt(sablon, args, dil).replace(/%(?:(\d+)\$)?(l{0,2}d|@|%)/g, (_, konum: string | undefined, tur: string) => {
    if (tur === '%') return '%';
    const v = args[konum ? Number(konum) - 1 : sira++];
    if (v === undefined) return '';
    return tur === '@' ? String(v) : String(Math.trunc(Number(v)));
  });
};

/**
 * Çoğul yolu (iOS `ciktiyiDuzelt`): biçim nesnesi bozulmasın diye şablon değil
 * biçimlenmiş METİN düzeltilir — `<argüman><kesme><eski ek>` ilk geçişi.
 */
export const ciktiyiDuzelt = (metin: string, sablon: string, args: ReadonlyArray<SayiEkiArg>, dil: string): string => {
  if (!turkce(dil)) return metin;
  let sonuc = metin;
  for (const e of ekliBelirtecler(sablon)) {
    if (e.arguman >= args.length) continue;
    const yazi = String(args[e.arguman]);
    const yeni = ekYaz(e.ek, okunus(args[e.arguman]), e.kesir);
    if (yeni === undefined || yeni === e.ek) continue;
    const eski = yazi + e.kesme + e.ek;
    const i = sonuc.indexOf(eski);
    if (i >= 0) sonuc = sonuc.slice(0, i) + yazi + e.kesme + yeni + sonuc.slice(i + eski.length);
  }
  return sonuc;
};
