/**
 * BÜYÜK HARF — tek yardımcı (RN-tr-bicim, 2026-10-08).
 *
 * iOS `Utils/BuyukHarf.swift` (kip her çağrıda yazılır: `.dil` · `.kod`) ve web
 * `src/i18n/caps.ts` (w-lang 789c13c) aynası. Sorun iki yönlü:
 *   - Android `textTransform: 'uppercase'` CİHAZIN yerelini kullanır
 *     (`ReactAndroid/.../TextTransform.kt`: `uppercase(Locale.getDefault())`):
 *     TR telefonda İngilizce "Daily" → "DAİLY", EN telefonda Türkçe "seviye" → "SEVIYE".
 *   - Yerelsiz `toUpperCase()` Türkçe metinde İ'yi düşürür ("iç" → "IÇ").
 * Kural: oyuncunun okuduğu metin KENDİ diliyle büyür (`'dil'`); sembol, kod,
 * sunucudan gelen İngilizce ad yerelsiz büyür (`'kod'`).
 *
 * Metnin dili (web `textLang`): uygulama EN ise EN. TR'de bir katalog metni,
 * TR girdisi EN ile AYNIYSA ya da yoksa (bilerek İngilizce kalan satır —
 * "Daily Streak", KARAR 60 b — ya da bekleyen anahtar) İngilizcedir; başka her
 * metin Türkçedir. Kataloglar: CH i18next (`localization/locales`) + SK'nin
 * bütün `dil/{en,tr}.json` tabloları (`tools/nobet/tr_bicim.py` hepsinin burada
 * olduğunu sayar).
 *
 * Türkçe büyütme motor yereline bırakılmaz (Hermes `toLocaleUpperCase('tr')`
 * Intl'e bağlı): i → İ, ı → I elle, kalan harfler `toUpperCase()`.
 *
 * KARAR 110 (e) eki (RN Blok 324): Türkçe metnin İÇİNDE İngilizce kalan söz
 * (eşya/özellik adı — KARAR 57 "İngilizce kalanlar" + KARAR 105 Server katalog
 * adları) KELİME düzeyinde yerelsiz büyür: «Fire yığını» → «FIRE YIĞINI»
 * ("FİRE" değil). Liste tek kaynak `./ingilizce-sozler.json` (`katalog` = Server
 * eşya adlarının sözleri · `karar` = KARAR'lı İngilizce kalanlar); iOS Blok 323
 * `BuyukHarf.swift › IngilizceSozler` ile bayt bayt aynı, `tools/nobet/ingilizce_soz.py
 * --yaz` üretir, elle yazılmaz. Söz = harf/rakam dizisi; eşleşme büyük-küçük harf
 * duyarsız, tam söz ya da İngilizce çoğulu (söz + s: «Coins»; iOS `iceriyor`).
 * Kesmeyle gelen Türkçe ek ayrı söz, Türkçe büyür («Master'ın» → «MASTER'IN»).
 */
import { skDil } from '../kabuk/dil';
import chEn from '../../localization/locales/en.json';
import chTr from '../../localization/locales/tr.json';
import cuzdanEn from '../cuzdan/dil/en.json';
import cuzdanTr from '../cuzdan/dil/tr.json';
import ekranEn from '../ekran/dil/en.json';
import ekranTr from '../ekran/dil/tr.json';
import ayarlarEn from '../ekranlar/ayarlar/dil/en.json';
import ayarlarTr from '../ekranlar/ayarlar/dil/tr.json';
import gunlukDonusEn from '../ekranlar/gunlukDonus/dil/en.json';
import gunlukDonusTr from '../ekranlar/gunlukDonus/dil/tr.json';
import defterlerEn from '../ekranlar/defterler/dil/en.json';
import defterlerTr from '../ekranlar/defterler/dil/tr.json';
import ilerlemeEn from '../ekranlar/ilerleme/dil/en.json';
import ilerlemeTr from '../ekranlar/ilerleme/dil/tr.json';
import loncaEn from '../ekranlar/lonca/dil/en.json';
import loncaTr from '../ekranlar/lonca/dil/tr.json';
import magazaEn from '../ekranlar/magaza/dil/en.json';
import magazaTr from '../ekranlar/magaza/dil/tr.json';
import rehberEn from '../ekranlar/rehber/dil/en.json';
import rehberTr from '../ekranlar/rehber/dil/tr.json';
import salonEn from '../ekranlar/salon/dil/en.json';
import salonTr from '../ekranlar/salon/dil/tr.json';
import seferEn from '../ekranlar/sefer/dil/en.json';
import seferTr from '../ekranlar/sefer/dil/tr.json';
import trainEn from '../ekranlar/train/dil/en.json';
import trainTr from '../ekranlar/train/dil/tr.json';
import sezonEn from '../ekranlar/sezon/dil/en.json';
import sezonTr from '../ekranlar/sezon/dil/tr.json';
import sosyalEn from '../ekranlar/sosyal/dil/en.json';
import sosyalTr from '../ekranlar/sosyal/dil/tr.json';
import kabukEn from '../kabuk/dil/en.json';
import kabukTr from '../kabuk/dil/tr.json';
import paketEn from '../paket/dil/en.json';
import paketTr from '../paket/dil/tr.json';
import piyasaEn from '../piyasa/dil/en.json';
import piyasaTr from '../piyasa/dil/tr.json';
import lfaOyunEn from '../lfa/oyun/dil/en.json';
import lfaOyunTr from '../lfa/oyun/dil/tr.json';
import tahtaEn from '../tahta/dil/en.json';
import tahtaTr from '../tahta/dil/tr.json';
import terminalEn from '../terminal/dil/en.json';
import terminalTr from '../terminal/dil/tr.json';
import uyanisEn from '../uyanis/dil/en.json';
import uyanisTr from '../uyanis/dil/tr.json';
import ingilizceSozler from './ingilizce-sozler.json';
import denemeEn from '../deneme/dil/en.json';
import denemeTr from '../deneme/dil/tr.json';

export type HarfDili = 'en' | 'tr';
/** `'dil'`: oyuncunun okuduğu çevrilmiş metin · `'kod'`: sembol, sunucu kodu, İngilizce veri adı. */
export type HarfKipi = 'dil' | 'kod';

type Katalog = { readonly [k: string]: unknown };
const CIFTLER: ReadonlyArray<readonly [Katalog, Katalog]> = [
  [chEn, chTr], [ekranEn, ekranTr], [ayarlarEn, ayarlarTr], [defterlerEn, defterlerTr],
  [ilerlemeEn, ilerlemeTr], [loncaEn, loncaTr], [magazaEn, magazaTr], [rehberEn, rehberTr],
  [salonEn, salonTr], [seferEn, seferTr], [sezonEn, sezonTr], [sosyalEn, sosyalTr],
  [kabukEn, kabukTr], [paketEn, paketTr], [piyasaEn, piyasaTr], [terminalEn, terminalTr],
  [uyanisEn, uyanisTr], [gunlukDonusEn, gunlukDonusTr], [tahtaEn, tahtaTr], [cuzdanEn, cuzdanTr],
  [denemeEn, denemeTr], [trainEn, trainTr], [lfaOyunEn, lfaOyunTr],
];

/** İç içe katalogu `a.b.c` → metin düz haritasına indirir. */
const duzle = (o: unknown, on: string, cikti: Map<string, string>): Map<string, string> => {
  if (typeof o === 'string') cikti.set(on, o);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) duzle(v, on ? `${on}.${k}` : k, cikti);
  return cikti;
};

type Kumeler = { ayni: Set<string>; en: Set<string>; tr: Set<string> };
let kumeler: Kumeler | null = null;
const kur = (): Kumeler => {
  const k: Kumeler = { ayni: new Set(), en: new Set(), tr: new Set() };
  for (const [en, tr] of CIFTLER) {
    const t = duzle(tr, '', new Map());
    for (const [a, deger] of duzle(en, '', new Map())) {
      k.en.add(deger);
      const kendi = t.get(a);
      if (kendi == null || kendi === deger) k.ayni.add(deger);
      else k.tr.add(kendi);
    }
  }
  return k;
};

/** Uygulamanın seçili dili (`skDil`, i18next) — cihaz değil. */
export const uygulamaDili = (): HarfDili => (skDil() === 'tr' ? 'tr' : 'en');

/**
 * `metin` hangi dilde yazılmış (uygulama `dil` iken). TR'de bilerek İngilizce
 * kalan katalog metni EN'dir — Türkçe bir satır aynı sözcükleri taşısa bile.
 */
export const metinDili = (metin: string, dil: HarfDili = uygulamaDili()): HarfDili => {
  if (dil === 'en') return 'en';
  if (!kumeler) kumeler = kur();
  const k = kumeler;
  return k.ayni.has(metin) || (k.en.has(metin) && !k.tr.has(metin)) ? 'en' : 'tr';
};

/**
 * Büyütülmüş metinde çarpan parçası (iOS `RDLKasa.carpanParcasi`, KARAR 62 b):
 * rakamla başlayıp rakamla biten sayı (ayraçlı) + `X`, öncesinde ve ardında harf
 * ya da rakam YOK (`0X1F` değil, `4X4` değil, `MAX` değil). Yakalanan `X` küçülür.
 */
const CARPAN_PARCASI = /(?<![\p{L}\p{N}])(\d(?:[\d.,]*\d)?)X(?![\p{L}\p{N}])/gu;

/** TR metinde yerelsiz büyüyen İngilizce sözler (küçük harf; tek kaynak, KARAR 110 e eki). */
const INGILIZCE_SOZ: ReadonlySet<string> = new Set<string>(
  [...ingilizceSozler.katalog, ...ingilizceSozler.karar].map(s => s.toLowerCase()),
);
/** Söz = harf/rakam dizisi (iOS `isLetter || isNumber`). */
const SOZ = /[\p{L}\p{N}]+/gu;

/** iOS `IngilizceSozler.iceriyor`: tam söz ya da İngilizce çoğulu (söz + s). */
const ingilizceMi = (soz: string): boolean => {
  const k = soz.toLowerCase();
  return INGILIZCE_SOZ.has(k) || (k.length > 2 && k.endsWith('s') && INGILIZCE_SOZ.has(k.slice(0, -1)));
};

/** Türkçe söz: i → İ, ı → I; İngilizce kalan söz olduğu gibi (yerelsiz büyüyecek). */
const trSoz = (soz: string): string => (ingilizceMi(soz) ? soz : soz.replace(/i/g, 'İ').replace(/ı/g, 'I'));

/**
 * `metin`i verilen dilde büyütür: TR i → İ, ı → I (İngilizce kalan söz hariç,
 * kelime düzeyinde); EN yerelsiz. Kaldıraç ve çarpan sonda KÜÇÜK ASCII x kalır
 * (`1,0x` · `12.5x` · `250x`; iOS `RDLKasa.buyut`).
 */
export const buyukHarfDilde = (metin: string, dil: HarfDili): string =>
  (dil === 'tr' ? metin.replace(SOZ, trSoz) : metin).toUpperCase().replace(CARPAN_PARCASI, '$1x');

/** TEK büyük harf yardımcısı (iOS `buyukHarf(_ kip:)`). `'dil'` → metnin kendi dili · `'kod'` → yerelsiz. */
export const buyukHarf = (metin: string, kip: HarfKipi): string =>
  buyukHarfDilde(metin, kip === 'kod' ? 'en' : metinDili(metin));
