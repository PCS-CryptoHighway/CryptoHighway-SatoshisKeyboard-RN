/**
 * TR SAYI EKİ TABLOSU — iOS `tools/i18n/tr_sayi_eki_probe.swift` (1c68141c, Blok 117; ilk hâli a97b2142, Blok 106) BİREBİR:
 * her satır canlı TR şablonu (ya da yapısı) + gerçek argüman → oyuncunun okuyacağı metin.
 * 85 + 1 (çoğul yolu) = 86 iddia (RN Blok 120: ondalık + -ki 22 satır, `fight.bout.answered` konumlu sıra 4 satır). Nöbet `tools/nobet/tr_sayi_eki.py` S1 bu dosyayı koşar ve sayar.
 * RN Blok 126 ← iOS Blok 122 (ac30b063): `CANLI` = probe'un "Canlı şablonlar (Blok 122)" bölümü BİREBİR (78 satır) + çoğul
 * yolu 3 satır → 163 + 3 = 166 iddia (iOS ile aynı). S6: RN TR tablolarındaki sayı+ekli HER şablon burada canlı dizesiyle
 * ≥ 3 iddia / ≥ 2 ek biçimiyle koşar; `daily.claimDay` 1–28. Nöbet iOS probe'unu makineyle karşılaştırır (RN ⊇ iOS).
 */
import * as fs from 'fs';
import * as path from 'path';
import { sayiEkiBicimle, ciktiyiDuzelt } from '../turkceSayiEki';

type Iddia = [string, Array<string | number>, string, ('tr' | 'en')?];

const TABLO: Iddia[] = [
  // Belirtme (-(y)I) — daily.claimDay "GÜN %d'İ AL" (büyük harf korunur)
  ["GÜN %d'İ AL", [1], "GÜN 1'İ AL"],
  ["GÜN %d'İ AL", [2], "GÜN 2'Yİ AL"],
  ["GÜN %d'İ AL", [3], "GÜN 3'Ü AL"],
  ["GÜN %d'İ AL", [4], "GÜN 4'Ü AL"],
  ["GÜN %d'İ AL", [5], "GÜN 5'İ AL"],
  ["GÜN %d'İ AL", [6], "GÜN 6'YI AL"],
  ["GÜN %d'İ AL", [7], "GÜN 7'Yİ AL"],
  ["GÜN %d'İ AL", [8], "GÜN 8'İ AL"],
  ["GÜN %d'İ AL", [9], "GÜN 9'U AL"],
  ["GÜN %d'İ AL", [10], "GÜN 10'U AL"],
  ["GÜN %d'İ AL", [20], "GÜN 20'Yİ AL"],
  ["GÜN %d'İ AL", [30], "GÜN 30'U AL"],
  ["GÜN %d'İ AL", [40], "GÜN 40'I AL"],
  ["GÜN %d'İ AL", [0], "GÜN 0'I AL"],
  // Yönelme (-(y)A) — pass.notif.tierUp · equip.toSlot · footing.locked.II
  ["Tier %d'ye Ulaşıldı", [2], "Tier 2'ye Ulaşıldı"],
  ["Tier %d'ye Ulaşıldı", [3], "Tier 3'e Ulaşıldı"],
  ["Tier %d'ye Ulaşıldı", [6], "Tier 6'ya Ulaşıldı"],
  ["Slot %d'e Kuşan", [2], "Slot 2'ye Kuşan"],
  ["Slot %d'e Kuşan", [1], "Slot 1'e Kuşan"],
  ["ilk %d'e girince", [100], "ilk 100'e girince"],
  ["ilk %d'e girince", [10], "ilk 10'a girince"],
  ["ilk %d'e girince", [25], "ilk 25'e girince"],
  ["ilk %d'e girince", [9], "ilk 9'a girince"],
  // Bulunma (-DA) — tally.locked · rift.nextKey · dojo.worn.locked (sertleşme)
  ["%1$d'DE", [3], "3'TE"],
  ["%1$d'DE", [5], "5'TE"],
  ["%1$d'DE", [6], "6'DA"],
  ["%1$d'DE", [10], "10'DA"],
  ["%1$d'DE", [1000], "1000'DE"],
  ["%1$d'DE", [1000000], "1000000'DA"],
  ["%1$d/%2$d RELIC · %3$d'TE AÇILIR", [1, 5, 2], "1/5 RELIC · 2'DE AÇILIR"],
  ["%1$d/%2$d RELIC · %3$d'TE AÇILIR", [1, 5, 4], "1/5 RELIC · 4'TE AÇILIR"],
  ["hat %1$d'de biter", [50], "hat 50'de biter"],
  ["hat %1$d'de biter", [40], "hat 40'ta biter"],
  // Ayrılma (-DAn) — daily.return.trackKept (ikinci argüman)
  ["Gün %d/%d'den devam", [3, 7], "Gün 3/7'den devam"],
  ["Gün %d/%d'den devam", [3, 30], "Gün 3/30'dan devam"],
  ["Gün %d/%d'den devam", [3, 4], "Gün 3/4'ten devam"],
  // Bulunma + 2. tekil (-DAsIn) ve yönelme — daily.nudge.momentum (konumlu)
  ["Tier %1$d'desin · Tier %3$d'ye %2$d HXP.", [3, 120, 4], "Tier 3'tesin · Tier 4'e 120 HXP."],
  ["Tier %1$d'desin · Tier %3$d'ye %2$d HXP.", [6, 120, 7], "Tier 6'dasın · Tier 7'ye 120 HXP."],
  ["Tier %d'desin — zirve.", [9], "Tier 9'dasın — zirve."],
  // İyelik (-(s)I) — "M X'in N'i" kesir yapısı (footing.result.partial · highway.earn.usedA11y)
  ["%2$d parçanın %1$d'i kuruldu.", [2, 5], "5 parçanın 2'si kuruldu."],
  ["%2$d parçanın %1$d'i kuruldu.", [3, 5], "5 parçanın 3'ü kuruldu."],
  ["%2$d parçanın %1$d'i kuruldu.", [6, 9], "9 parçanın 6'sı kuruldu."],
  ["%1$@: bugün %3$d hakkın %2$d'i", ["Arena", 2, 5], "Arena: bugün 5 hakkın 2'si"],
  // İyelik + yönelme (-(s)InA) — fight.bout.answered
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [2, 5], "5 vuruşun 2'sine karşılık verdin."],
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [3, 5], "5 vuruşun 3'üne karşılık verdin."],
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [6, 9], "9 vuruşun 6'sına karşılık verdin."],
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [9, 9], "9 vuruşun 9'una karşılık verdin."],
  // Metin argümanı — saat (streak.dayBoundary), ay + yıl (subs.tenure.dayOne), yüzde (sk.ajan.likMesafesi)
  ["Gün %@'te kapanır", ["03:00"], "Gün 03:00'te kapanır"],
  ["Gün %@'te kapanır", ["21:00"], "Gün 21:00'de kapanır"],
  ["Gün %@'te kapanır", ["22:30"], "Gün 22:30'da kapanır"],
  ["Gün %@'te kapanır", ["00:00"], "Gün 00:00'da kapanır"],
  ["%@ yerini %@'den beri tutuyor", ["Pro", "Mayıs 2026"], "Pro yerini Mayıs 2026'dan beri tutuyor"],
  ["%@ yerini %@'den beri tutuyor", ["Pro", "Ekim 2025"], "Pro yerini Ekim 2025'ten beri tutuyor"],
  ["%%1'lik hareket marjın %%%@'si.", ["2"], "%1'lik hareket marjın %2'si."],
  ["%%1'lik hareket marjın %%%@'si.", ["10"], "%1'lik hareket marjın %10'u."],
  ["%%1'lik hareket marjın %%%@'si.", ["2,5"], "%1'lik hareket marjın %2,5'i."],
  ["%%1'lik hareket marjın %%%@'si.", ["1.000"], "%1'lik hareket marjın %1.000'i."],
  // Ondalık (iOS Blok 117): virgülden sonrası KENDİ sayısı — "1,00" sıfır, "2,50" elli; nokta binlik.
  ["%@'den sonra", ["1,00"], "1,00'dan sonra"],
  ["%@'den sonra", ["2,00"], "2,00'dan sonra"],
  ["%@'den sonra", ["0,00"], "0,00'dan sonra"],
  ["%@'den sonra", ["2,50"], "2,50'den sonra"],
  ["%@'den sonra", ["1,05"], "1,05'ten sonra"],
  ["%@'den sonra", ["3,10"], "3,10'dan sonra"],
  ["%@'den sonra", ["12,5"], "12,5'ten sonra"],
  ["%@'den sonra", ["1.000,00"], "1.000,00'dan sonra"],
  ["%@'den sonra", ["1.000,40"], "1.000,40'tan sonra"],
  ["%%%@'si", ["2,00"], "%2,00'ı"],
  ["%%%@'si", ["0,25"], "%0,25'i"],
  // -ki ünlü uyumuna girmez (iOS Blok 117): bulunma + ki, ilgi + ki; arkasındaki ek ki'nin i'sine uyar.
  ["%d'deki", [0], "0'daki"],
  ["%d'deki", [6], "6'daki"],
  ["%d'deki", [10], "10'daki"],
  ["%d'deki", [3], "3'teki"],
  ["%d'deki", [1000], "1000'deki"],
  ["%d'DEKİ", [6], "6'DAKİ"],
  ["%d'dekiler", [6], "6'dakiler"],
  ["%d'inki", [5], "5'inki"],
  ["%d'inki", [2], "2'ninki"],
  ["%d'inki", [6], "6'nınki"],
  ["%d'inki", [3], "3'ünki"],
  // İşaret ve sözcük
  ["GÜN %d'İ AL", [-3], "GÜN -3'Ü AL"],
  ["%@'den beri", ["Ekim"], "Ekim'den beri"],
  ["%@'den beri", ["Mayıs"], "Mayıs'tan beri"],
  // EN ve tanınmayan ek dokunulmaz
  ["CLAIM DAY %d", [3], "CLAIM DAY 3", 'en'],
  ["%@'s day %d'e", ["Bob", 2], "Bob's day 2'e", 'en'],
  ["%d'xyz", [3], "3'xyz"],
];

// Canlı şablonlar (Blok 122): TR tablolarındaki sayı+ekli HER şablon BİREBİR (iOS probe aynası; nöbet S6).
const CANLI: Iddia[] = [
];

/** Çoğul (stringsdict) yolu: [biçimlenmiş metin, canlı şablon, argüman, beklenen] — iOS `bakCogul`. */
const COGUL: Array<[string, string, Array<string | number>, string]> = [
    ["Pro yerini 12 gün tutuyor — Mayıs 2026'den beri.", "%1$@ yerini %2$#@days@ tutuyor — %3$@'den beri.", ["Pro", 12, "Mayıs 2026"], "Pro yerini 12 gün tutuyor — Mayıs 2026'dan beri."],
];

/** RN ekleri (iOS tablosunun dışında; mutasyon E7 "yüzler bin okunur" iOS tablosunda yaşıyordu — yüzlük sayı yoktu). */
const RN_EK: Iddia[] = [
    ["GÜN %d'İ AL", [100], "GÜN 100'Ü AL"],
    ["GÜN %d'İ AL", [300], "GÜN 300'Ü AL"],
    ["Tier %d'ye Ulaşıldı", [2000], "Tier 2000'e Ulaşıldı"],
];

/** RN'nin canlı TR tabloları (`src/` altında `tr.json` · `*.tr.json`): sayı+ekli şablonlar [dosya, anahtar, değer] — nöbet S6 ile aynı süzgeç. */
const SRC = path.resolve(__dirname, '../../..');
const SAYI_EKI = /%(?:\d+\$)?[-+ 0#']*\d*(?:\.\d+)?(?:hh|h|ll|l|q|z|t|j)?[@dDiuUxXoOfFeEgGcCsSpaA]['’][A-Za-zÇĞİÖŞÜçğıöşü]/;
const EK_ISARETI = /['’]([A-Za-zÇĞİÖŞÜçğıöşü]+)/g;
const trTablolari = (dizin: string): string[] =>
  fs.readdirSync(dizin, { withFileTypes: true }).flatMap(g => {
    const yol = path.join(dizin, g.name);
    if (g.isDirectory()) return g.name === '__tests__' || g.name === 'node_modules' ? [] : trTablolari(yol);
    return g.name === 'tr.json' || g.name.endsWith('.tr.json') ? [yol] : [];
  });
const duzlestir = (o: unknown, on: string, cikti: Array<[string, string]>): void => {
  if (typeof o === 'string') cikti.push([on, o]);
  else if (Array.isArray(o)) o.forEach((v, i) => duzlestir(v, `${on}[${i}]`, cikti));
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => duzlestir(v, on ? `${on}.${k}` : k, cikti));
};
const CANLI_SABLONLAR: Array<[string, string, string]> = trTablolari(SRC).flatMap(dosya => {
  const satirlar: Array<[string, string]> = [];
  duzlestir(JSON.parse(fs.readFileSync(dosya, 'utf8')), '', satirlar);
  return satirlar.filter(([, v]) => SAYI_EKI.test(v)).map(([k, v]): [string, string, string] => [path.relative(SRC, dosya), k, v]);
});
const satirlari = (sablon: string): Array<[Array<string | number>, string]> => [
  ...[...TABLO, ...CANLI].filter(([s, , , dil = 'tr']) => s === sablon && dil === 'tr').map(([, a, b]): [Array<string | number>, string] => [a, b]),
  ...COGUL.filter(([, s]) => s === sablon).map(([, , a, b]): [Array<string | number>, string] => [a, b]),
];

describe('TR sayı eki — iOS tablosu', () => {
  it.each(TABLO)('%s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it.each(CANLI)('canlı: %s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it.each(RN_EK)('RN: %s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it.each(COGUL)('çoğul yolu: biçim nesnesi bozulmasın diye ek biçimlenmiş metinde düzeltilir — %s', (metin, sablon, args, beklenen) => {
    expect(ciktiyiDuzelt(metin, sablon, args, 'tr')).toBe(beklenen);
  });
  it('tablo boyu iOS ile aynı (163 + çoğul 3 = 166; iOS ac30b063 probe)', () => {
    expect(TABLO.length + CANLI.length).toBe(163);
    expect(COGUL.length).toBe(3);
  });
});

describe('TR sayı eki — S6 canlı şablon (RN Blok 126 ← iOS Blok 122)', () => {
  it('vakum: RN TR tablolarında ≥ 10 sayı+ekli şablon', () => {
    expect(CANLI_SABLONLAR.length).toBeGreaterThanOrEqual(10);
  });
  it.each(CANLI_SABLONLAR)('%s · %s: canlı dize tabloda birebir, ≥ 3 iddia, ≥ 2 ek biçimi', (_dosya, anahtar, canli) => {
    const satir = satirlari(canli);
    expect(satir.length).toBeGreaterThanOrEqual(anahtar === 'daily.claimDay' ? 28 : 3);
    expect(new Set(satir.map(([, b]) => [...b.matchAll(EK_ISARETI)].map(m => m[1]).join('|'))).size).toBeGreaterThanOrEqual(2);
    for (const [args, beklenen] of satir) expect(sayiEkiBicimle(canli, args, 'tr')).toBe(beklenen);
  });
  it('daily.claimDay: Daily Return döngüsünün 28 gününün hepsi canlı dizeyle', () => {
    const canli = CANLI_SABLONLAR.find(([, k]) => k === 'daily.claimDay')?.[2] ?? '';
    const gunler = new Set(satirlari(canli).map(([a]) => a[0]));
    expect(Array.from({ length: 28 }, (_, i) => i + 1).filter(g => !gunler.has(g))).toEqual([]);
  });
});
